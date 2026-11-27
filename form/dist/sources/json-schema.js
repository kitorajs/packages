import { childContext, enumWidget, makeArray, makeDef, makeField, nameFor, optionsOf, pathFor, toJson } from "./types.js";
import { applyUi, orderKeys, uiChild, uiSettings } from "./ui-schema.js";
import { Validator } from "@cfworker/json-schema";
//#region src/sources/json-schema.ts
/** JSON Schema instance types. Canonical list. */
const JSON_SCHEMA_TYPES = [
	"array",
	"boolean",
	"integer",
	"null",
	"number",
	"object",
	"string"
];
/** The JSON Schema draft the validator applies. */
const JSON_SCHEMA_DRAFT = "2020-12";
/** Vendor name of the Standard Schema wrapper (`~standard.vendor`). */
const JSON_SCHEMA_VENDOR = "json-schema";
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
const asSchema = (x) => isRecord(x) ? x : void 0;
const sub = (ctx, path) => ({
	...ctx,
	...childContext(ctx, path)
});
/** Unescape one JSON Pointer token (`~1` → `/`, `~0` → `~`). */
function unescapeToken(t) {
	return t.replace(/~1/g, "/").replace(/~0/g, "~");
}
/** The tokens of a JSON Pointer or URI fragment (`#/a/0`, `/a/0`). */
function pointerTokens(pointer) {
	const p = pointer.startsWith("#") ? pointer.slice(1) : pointer;
	return p === "" ? [] : p.split("/").slice(1).map(unescapeToken);
}
/** Follow a local `$ref` (`#/$defs/x`, `#/components/schemas/X`) inside the document. */
function deref(s, ctx) {
	if (typeof s.$ref !== "string" || !s.$ref.startsWith("#")) return { schema: s };
	let cur = ctx.doc;
	const tokens = pointerTokens(s.$ref);
	for (const t of tokens) cur = isRecord(cur) ? cur[t] : void 0;
	const target = asSchema(cur);
	if (!target) {
		ctx.unsupported.push({
			path: ctx.path,
			kind: "ref",
			reason: `unresolvable $ref "${s.$ref}"`
		});
		return { schema: {} };
	}
	return {
		schema: target,
		ref: tokens[tokens.length - 1]
	};
}
/** The first non-null `type`. */
function typeOf(s) {
	if (typeof s.type === "string") return s.type;
	if (Array.isArray(s.type)) return s.type.find((t) => t !== "null");
	if (s.properties) return "object";
}
const isObjectSchema = (s) => typeOf(s) === "object";
/** Rules from string keywords: the format rule first, then lengths, then pattern. */
function stringRules(s) {
	let type = "text";
	const rules = [];
	if (s.format === "email") {
		type = "email";
		rules.push({ rule: "email" });
	} else if (s.format === "uri" || s.format === "url") {
		type = "url";
		rules.push({ rule: "url" });
	} else if (s.format === "date") type = "date";
	if (typeof s.minLength === "number") rules.push({
		rule: "minLength",
		value: s.minLength
	});
	if (typeof s.maxLength === "number") rules.push({
		rule: "maxLength",
		value: s.maxLength
	});
	if (typeof s.pattern === "string") rules.push({
		rule: "pattern",
		value: s.pattern
	});
	return {
		type,
		rules
	};
}
/** Rules from numeric keywords; an exclusive bound has no model rule (reported). */
function numberRules(s, integer, ctx, path) {
	const rules = [];
	if (integer) rules.push({ rule: "integer" });
	if (typeof s.minimum === "number") rules.push({
		rule: "min",
		value: s.minimum
	});
	if (typeof s.maximum === "number") rules.push({
		rule: "max",
		value: s.maximum
	});
	if (s.exclusiveMinimum !== void 0 || s.exclusiveMaximum !== void 0) ctx.unsupported.push({
		path,
		kind: "exclusive-bound",
		reason: "exclusive bound validated by the schema only"
	});
	return rules;
}
/** The content of an object schema (or a `$ref` to one): its property nodes, or a `use` node when the target is recursive. */
function objectContent(raw, ctx, ui) {
	const { schema, ref } = deref(raw, ctx);
	if (ref === void 0) return objectChildren(schema, ctx, ui);
	if (ctx.stack.includes(ref)) {
		ctx.recursive.add(ref);
		return [{
			kind: "use",
			template: ref
		}];
	}
	const children = objectChildren(schema, {
		...ctx,
		root: false,
		stack: [...ctx.stack, ref]
	}, ui);
	if (!ctx.recursive.has(ref)) return children;
	ctx.templates[ref] = children;
	return [{
		kind: "use",
		template: ref
	}];
}
/** `const`/`enum` tests of an `if` → a condition; undefined when the `if` tests anything else. */
function conditionOf(ifSchema, ctx) {
	if (Object.keys(ifSchema).some((k) => k !== "properties" && k !== "required") || !ifSchema.properties) return void 0;
	const tests = [];
	for (const [k, p] of Object.entries(ifSchema.properties)) {
		const ps = asSchema(p);
		if (!ps) return void 0;
		const ref = { var: nameFor(k, ctx) };
		const c = toJson(ps.const);
		if (ps.const !== void 0 && c !== void 0) tests.push({ "==": [ref, c] });
		else if (Array.isArray(ps.enum)) tests.push({ in: [ref, { lit: ps.enum.map(toJson).filter((v) => v !== void 0) }] });
		else return void 0;
	}
	if (tests.length === 0) return void 0;
	return tests.length === 1 ? tests[0] : { and: tests };
}
/** Apply `then`/`else` of an `if` to the nodes of this object (in place) and return the new conditional fields. */
function conditionalNodes(s, nodes, ctx, ui) {
	const ifSchema = asSchema(s.if);
	if (!ifSchema) return [];
	const cond = conditionOf(ifSchema, ctx);
	if (cond === void 0) {
		ctx.unsupported.push({
			path: ctx.path,
			kind: "if",
			reason: "only `if` tests of properties with const/enum map to rules; this one is validated by the schema only"
		});
		return [];
	}
	const added = [];
	const branch = (raw, when) => {
		const b = asSchema(raw);
		if (!b) return;
		const req = new Set(b.required ?? []);
		for (const k of req) {
			const existing = nodes.find((n) => n.kind === "field" && n.name === nameFor(k, ctx));
			if (existing && existing.required !== true) existing.required = when;
		}
		for (const [k, p] of Object.entries(b.properties ?? {})) {
			const ps = asSchema(p);
			if (!ps || nodes.some((n) => "name" in n && n.name === nameFor(k, ctx))) continue;
			for (const n of propertyNodes(k, ps, req.has(k), ctx, uiChild(ui, k))) {
				if (n.kind === "field" || n.kind === "group" || n.kind === "array") n.visibleIf = when;
				added.push(n);
			}
		}
	};
	branch(s.then, cond);
	branch(s.else, { "!": [cond] });
	return added;
}
/** The property nodes of an object schema (in `ui:order`), plus its if/then/else fields. */
function objectChildren(s, ctx, ui) {
	const props = s.properties ?? {};
	const required = new Set(s.required ?? []);
	const nodes = [];
	for (const key of orderKeys(Object.keys(props), uiSettings(ui).order)) {
		const ps = asSchema(props[key]);
		if (ps) nodes.push(...propertyNodes(key, ps, required.has(key), ctx, uiChild(ui, key)));
	}
	nodes.push(...conditionalNodes(s, nodes, ctx, ui));
	return nodes;
}
/** The discriminant of a `oneOf`/`anyOf`: the OpenAPI discriminator, or a property that is `const` in every branch. */
function discriminantOf(s, branches) {
	if (typeof s.discriminator?.propertyName === "string") return s.discriminator.propertyName;
	const first = branches[0]?.properties;
	if (!first) return void 0;
	return Object.keys(first).find((k) => branches.every((b) => asSchema(b.properties?.[k])?.const !== void 0));
}
/** `oneOf`/`anyOf` → discriminant field + variant; undefined when there is no discriminant. */
function variantNodes(s, options, ctx, ui) {
	const branches = options.map(asSchema).filter((b) => b !== void 0).map((b) => deref(b, ctx).schema);
	const disc = discriminantOf(s, branches);
	if (disc === void 0) return void 0;
	const values = [];
	const cases = [];
	for (const b of branches) {
		const tag = asSchema(b.properties?.[disc]);
		const v = toJson(tag?.const);
		const is = v !== void 0 ? [v] : (tag?.enum ?? []).map(toJson).filter((x) => x !== void 0);
		if (is.length === 0) continue;
		values.push(...is);
		const rest = {
			...b,
			properties: Object.fromEntries(Object.entries(b.properties ?? {}).filter(([k]) => k !== disc))
		};
		cases.push({
			is,
			children: objectChildren(rest, ctx, ui)
		});
	}
	return [makeField(disc, ctx, {
		type: enumWidget(values.length),
		required: true,
		options: optionsOf(values)
	}), {
		kind: "variant",
		on: { var: nameFor(disc, ctx) },
		cases
	}];
}
/** The node(s) one property maps to. */
function propertyNodes(key, raw, required, ctx, ui) {
	const path = pathFor(key, ctx);
	const settings = uiSettings(ui);
	const { schema: s } = deref(raw, ctx);
	const label = settings.label ?? (typeof s.title === "string" ? s.title : void 0);
	const description = typeof s.description === "string" ? s.description : void 0;
	const base = {
		label: typeof s.title === "string" ? s.title : void 0,
		description,
		default: toJson(s.default),
		readOnly: s.readOnly === true
	};
	const field = (spec) => [applyUi(makeField(key, ctx, spec), settings)];
	const alternatives = s.oneOf ?? s.anyOf;
	if (alternatives) {
		const v = variantNodes(s, alternatives, sub(ctx, path), ui);
		if (v) return [{
			kind: "group",
			name: nameFor(key, ctx),
			children: v
		}];
		ctx.unsupported.push({
			path,
			kind: "union",
			reason: "oneOf/anyOf without a discriminator has no single form shape"
		});
		return field({
			...base,
			type: "unsupported"
		});
	}
	if (Array.isArray(s.enum) || s.const !== void 0) {
		const values = (Array.isArray(s.enum) ? s.enum : [s.const]).map(toJson).filter((v) => v !== void 0);
		return field({
			...base,
			type: enumWidget(values.length),
			required,
			options: optionsOf(values)
		});
	}
	switch (typeOf(s)) {
		case "string": {
			const { type, rules } = stringRules(s);
			return field({
				...base,
				type,
				required,
				rules
			});
		}
		case "integer":
		case "number": return field({
			...base,
			type: "number",
			required,
			rules: numberRules(s, typeOf(s) === "integer", ctx, path)
		});
		case "boolean": return field({
			...base,
			type: "checkbox"
		});
		case "object": return [{
			kind: "group",
			name: nameFor(key, ctx),
			...label ? { label } : {},
			children: objectContent(raw, sub(ctx, path), ui)
		}];
		case "array": {
			const items = asSchema(s.items);
			const bounds = {
				min: s.minItems,
				max: s.maxItems
			};
			if (items && isObjectSchema(deref(items, ctx).schema)) return [makeArray(key, ctx, objectContent(items, sub(ctx, path), uiChild(ui, "items")), {
				...bounds,
				label
			})];
			const rules = [];
			if (bounds.min !== void 0) rules.push({
				rule: "minItems",
				value: bounds.min
			});
			if (bounds.max !== void 0) rules.push({
				rule: "maxItems",
				value: bounds.max
			});
			return field({
				...base,
				type: "tags",
				rules
			});
		}
		default:
			ctx.unsupported.push({
				path,
				kind: "type",
				reason: `JSON Schema type "${String(s.type)}" has no widget`
			});
			return field({
				...base,
				type: "unsupported"
			});
	}
}
/** Root names are absolute: strip the leading dot of top-level nodes (a `$ref` root was built relative, like a template). */
function absolutize(nodes) {
	return nodes.map((n) => {
		if (n.kind === "field" || n.kind === "group" || n.kind === "array" || n.kind === "display") return {
			...n,
			name: n.name.replace(/^\./, "")
		};
		if (n.kind === "variant") return {
			...n,
			cases: n.cases.map((c) => ({
				...c,
				children: absolutize(c.children)
			})),
			...n.default ? { default: absolutize(n.default) } : {}
		};
		return n;
	});
}
/**
* Read a JSON Schema from JSON text (how schemas usually arrive: a file, a
* response). Throws when the text is not JSON or not a schema object; every
* keyword is narrowed again where the mapper reads it.
*/
function parseJSONSchema(text) {
	const parsed = JSON.parse(text);
	const schema = asSchema(parsed);
	if (!schema) throw new Error("form-sources: JSON Schema text must hold a schema object");
	return schema;
}
/** Output units that only summarize nested failures (their children carry the real message). */
const AGGREGATE_KEYWORDS = /* @__PURE__ */ new Set([
	"properties",
	"items",
	"prefixItems",
	"$ref",
	"$dynamicRef",
	"allOf",
	"anyOf",
	"oneOf",
	"if",
	"then",
	"else",
	"contains",
	"dependentSchemas",
	"unevaluatedProperties",
	"unevaluatedItems"
]);
/** The property named by a `required` failure. */
const REQUIRED_PROPERTY = /required property "(.+)"/;
/**
* A Standard Schema over a JSON Schema, validated by `@cfworker/json-schema`.
* Issue paths are the instance locations; a missing required property is
* reported ON that property (`email`), not on its parent object.
*/
/**
* The value as a JSON instance: a form holds `undefined` for an empty number or
* an unset key, which JSON does not have and the validator rejects with a throw
* ("Instances of undefined type are not supported"). JSON semantics: an
* `undefined` property is absent, an `undefined` array slot is `null`. Copies
* only the containers that hold an `undefined`, so a clean value is returned as is.
*/
function asJsonInstance(value) {
	if (Array.isArray(value)) {
		let out;
		value.forEach((v, i) => {
			const next = v === void 0 ? null : asJsonInstance(v);
			if (next !== v) (out ??= value.slice())[i] = next;
		});
		return out ?? value;
	}
	if (typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype) {
		let out;
		for (const [k, v] of Object.entries(value)) {
			if (v === void 0) {
				out ??= { ...value };
				delete out[k];
				continue;
			}
			const next = asJsonInstance(v);
			if (next !== v) (out ??= { ...value })[k] = next;
		}
		return out ?? value;
	}
	return value;
}
/** Wrap a JSON Schema (draft 2020-12) as a Standard Schema validator, for a store's `schema` or any Standard Schema consumer. */
function jsonSchemaStandard(schema, opts = {}) {
	const validator = new Validator(schema, JSON_SCHEMA_DRAFT, opts.shortCircuit ?? false);
	return { "~standard": {
		version: 1,
		vendor: JSON_SCHEMA_VENDOR,
		validate(value) {
			const res = validator.validate(asJsonInstance(value));
			if (res.valid) return { value };
			const issues = [];
			for (const e of res.errors) {
				if (AGGREGATE_KEYWORDS.has(e.keyword)) continue;
				const path = pointerTokens(e.instanceLocation).map((t) => /^\d+$/.test(t) ? Number(t) : t);
				const missing = e.keyword === "required" ? REQUIRED_PROPERTY.exec(e.error)?.[1] : void 0;
				if (missing !== void 0) path.push(missing);
				issues.push({
					message: e.error,
					path
				});
			}
			return { issues };
		}
	} };
}
/**
* Map a JSON Schema (+ uiSchema) to a model definition. `schema` in the result is
* the whole-value validator to attach as the store's `schema`.
*/
function fromJSONSchema(schema, opts = {}) {
	const ctx = {
		path: "",
		root: true,
		unsupported: [],
		overrides: opts.overrides ?? {},
		doc: schema,
		stack: [],
		recursive: /* @__PURE__ */ new Set(),
		templates: {}
	};
	const resolved = deref(schema, ctx).schema;
	let fields;
	if (!isObjectSchema(resolved)) {
		ctx.unsupported.push({
			path: "",
			kind: "type",
			reason: "the root of a form must be an object schema"
		});
		fields = [];
	} else if (schema.$ref !== void 0) fields = absolutize(objectContent(schema, {
		...ctx,
		root: false
	}, opts.ui));
	else fields = objectChildren(resolved, ctx, opts.ui);
	return {
		def: makeDef(fields, ctx.templates),
		schema: jsonSchemaStandard(schema),
		unsupported: ctx.unsupported
	};
}
/** The JSON Schema source under the one {@link SchemaSource} contract. */
const jsonSchemaSource = {
	name: "json-schema",
	toModel: (schema, opts) => fromJSONSchema(schema, opts),
	toStandardSchema: (schema) => jsonSchemaStandard(schema)
};
//#endregion
export { JSON_SCHEMA_DRAFT, JSON_SCHEMA_TYPES, JSON_SCHEMA_VENDOR, asJsonInstance, fromJSONSchema, jsonSchemaSource, jsonSchemaStandard, parseJSONSchema, pointerTokens };
