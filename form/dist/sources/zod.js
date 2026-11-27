import { UNSUPPORTED_WIDGET, childContext, enumWidget, makeArray, makeDef, makeField, nameFor, optionsOf, pathFor, toJson } from "./types.js";
//#region src/sources/zod.ts
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/** Structural Zod v4 check (`_zod.def.type`), so `fromZod` works without importing zod at runtime. */
function isZodLike(x) {
	if (!isRecord(x)) return false;
	const z = x._zod;
	return isRecord(z) && isRecord(z.def) && typeof z.def.type === "string";
}
/** The `_zod.def` of a schema as a plain record (its fields depend on `type`). */
function defOf(s) {
	return s._zod.def;
}
/** `.meta()` / `.describe()` metadata, narrowed to the strings the model uses. */
function metaOf(s) {
	let m;
	try {
		m = typeof s.meta === "function" ? s.meta() : void 0;
	} catch {
		m = void 0;
	}
	if (!isRecord(m)) return {};
	const str = (k) => typeof m[k] === "string" ? m[k] : void 0;
	return {
		label: str("label") ?? str("title"),
		description: str("description"),
		placeholder: str("placeholder"),
		widget: str("widget")
	};
}
/** Every check object of a schema (`def.checks[i]._zod.def`), plus the def itself when it is a check (`z.email()`). */
function checksOf(d) {
	const out = [];
	if (typeof d.check === "string") out.push(d);
	if (Array.isArray(d.checks)) {
		for (const c of d.checks) if (isRecord(c) && isRecord(c._zod) && isRecord(c._zod.def)) out.push(c._zod.def);
	}
	return out;
}
/** Zod's integer formats (`.int()`, `z.int32()`, …): an `integer` rule. */
const INT_FORMATS = /* @__PURE__ */ new Set([
	"safeint",
	"int32",
	"uint32",
	"int64",
	"uint64"
]);
/** Peel optional / nullable / default / readonly wrappers; metadata on any layer counts. */
function unwrap(s) {
	let cur = s;
	let optional = false;
	let dflt;
	let meta = metaOf(s);
	for (;;) {
		const d = defOf(cur);
		if ((d.type === "optional" || d.type === "nullable" || d.type === "default" || d.type === "prefault" || d.type === "readonly") && isZodLike(d.innerType)) {
			if (d.type !== "readonly") optional = true;
			if (d.type === "default" && dflt === void 0) dflt = toJson(typeof d.defaultValue === "function" ? void 0 : d.defaultValue);
			cur = d.innerType;
			meta = {
				...metaOf(cur),
				...meta
			};
			continue;
		}
		return {
			inner: cur,
			optional,
			default: dflt,
			meta
		};
	}
}
/** Literal values of an enum / literal / union-of-literals schema; undefined when it is not one. */
function literalValues(s) {
	const d = defOf(s);
	if (d.type === "enum" && isRecord(d.entries)) return Object.values(d.entries).map(toJson).filter((v) => v !== void 0);
	if (d.type === "literal" && Array.isArray(d.values)) return d.values.map(toJson).filter((v) => v !== void 0);
	if (d.type === "union" && Array.isArray(d.options)) {
		const all = [];
		for (const o of d.options) {
			const vals = isZodLike(o) ? literalValues(unwrap(o).inner) : void 0;
			if (!vals) return void 0;
			all.push(...vals);
		}
		return all;
	}
}
/** String checks → widget type + rules. */
function stringSpec(d, ctx, path) {
	let type = "text";
	const rules = [];
	for (const c of checksOf(d)) if (c.check === "string_format") {
		if (c.format === "email") {
			type = "email";
			rules.push({ rule: "email" });
		} else if (c.format === "url") {
			type = "url";
			rules.push({ rule: "url" });
		} else if (c.format === "regex" && c.pattern instanceof RegExp) {
			const r = c.pattern.flags ? {
				rule: "pattern",
				value: c.pattern.source,
				flags: c.pattern.flags
			} : {
				rule: "pattern",
				value: c.pattern.source
			};
			rules.push(r);
		}
	} else if (c.check === "min_length" && typeof c.minimum === "number") rules.push({
		rule: "minLength",
		value: c.minimum
	});
	else if (c.check === "max_length" && typeof c.maximum === "number") rules.push({
		rule: "maxLength",
		value: c.maximum
	});
	else if (c.check === "custom") ctx.unsupported.push({
		path,
		kind: "refinement",
		reason: "refinement validated by the schema, not shown as a field rule"
	});
	return {
		type,
		rules
	};
}
/** Number checks → rules; an exclusive bound has no model rule (reported). */
function numberRules(d, ctx, path) {
	const rules = [];
	for (const c of checksOf(d)) if (c.check === "number_format" && typeof c.format === "string" && INT_FORMATS.has(c.format)) rules.push({ rule: "integer" });
	else if ((c.check === "greater_than" || c.check === "less_than") && typeof c.value === "number") {
		if (c.inclusive !== true) {
			ctx.unsupported.push({
				path,
				kind: "exclusive-bound",
				reason: "exclusive bound validated by the schema only"
			});
			continue;
		}
		rules.push({
			rule: c.check === "greater_than" ? "min" : "max",
			value: c.value
		});
	} else if (c.check === "custom") ctx.unsupported.push({
		path,
		kind: "refinement",
		reason: "refinement validated by the schema, not shown as a field rule"
	});
	return rules;
}
/** Array length checks → `{ min, max }`. */
function lengthBounds(d) {
	const out = {};
	for (const c of checksOf(d)) {
		if (c.check === "min_length" && typeof c.minimum === "number") out.min = c.minimum;
		if (c.check === "max_length" && typeof c.maximum === "number") out.max = c.maximum;
	}
	return out;
}
/** The properties of an object schema, as nodes in `ctx`. */
function objectChildren(shape, ctx) {
	if (!isRecord(shape)) return [];
	const out = [];
	for (const [key, value] of Object.entries(shape)) if (isZodLike(value)) out.push(...nodeFor(key, value, ctx));
	return out;
}
/** A discriminated union → the discriminant field + one variant case per option. */
function variantNodes(disc, options, ctx) {
	const values = [];
	const cases = [];
	for (const o of options) {
		if (!isZodLike(o)) continue;
		const d = defOf(unwrap(o).inner);
		if (d.type !== "object" || !isRecord(d.shape)) continue;
		const tag = d.shape[disc];
		const is = isZodLike(tag) ? literalValues(unwrap(tag).inner) : void 0;
		if (!is) continue;
		values.push(...is);
		const rest = {};
		for (const [k, v] of Object.entries(d.shape)) if (k !== disc) rest[k] = v;
		cases.push({
			is,
			children: objectChildren(rest, ctx)
		});
	}
	const options_ = optionsOf(values);
	return [makeField(disc, ctx, {
		type: enumWidget(values.length),
		required: true,
		options: options_
	}), {
		kind: "variant",
		on: { var: nameFor(disc, ctx) },
		cases
	}];
}
/** The node(s) one property maps to. */
function nodeFor(key, schema, ctx) {
	const path = pathFor(key, ctx);
	const u = unwrap(schema);
	const d = defOf(u.inner);
	const required = !u.optional;
	const base = {
		label: u.meta.label,
		description: u.meta.description,
		placeholder: u.meta.placeholder,
		default: u.default
	};
	const lits = literalValues(u.inner);
	if (lits) return [makeField(key, ctx, {
		...base,
		type: u.meta.widget ?? enumWidget(lits.length),
		required,
		options: optionsOf(lits)
	})];
	switch (d.type) {
		case "string": {
			const { type, rules } = stringSpec(d, ctx, path);
			return [makeField(key, ctx, {
				...base,
				type: u.meta.widget ?? type,
				required,
				rules
			})];
		}
		case "number":
		case "bigint": return [makeField(key, ctx, {
			...base,
			type: u.meta.widget ?? "number",
			required,
			rules: numberRules(d, ctx, path)
		})];
		case "boolean": return [makeField(key, ctx, {
			...base,
			type: u.meta.widget ?? "checkbox"
		})];
		case "date": return [makeField(key, ctx, {
			...base,
			type: u.meta.widget ?? "date",
			required
		})];
		case "object": return [{
			kind: "group",
			name: nameFor(key, ctx),
			...u.meta.label ? { label: u.meta.label } : {},
			children: objectChildren(d.shape, childContext(ctx, path))
		}];
		case "array": {
			const el = isZodLike(d.element) ? unwrap(d.element).inner : void 0;
			const bounds = lengthBounds(d);
			if (el && defOf(el).type === "object") return [makeArray(key, ctx, objectChildren(defOf(el).shape, childContext(ctx, path)), {
				...bounds,
				label: u.meta.label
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
			return [makeField(key, ctx, {
				...base,
				type: u.meta.widget ?? "tags",
				rules
			})];
		}
		case "union":
			if (typeof d.discriminator === "string" && Array.isArray(d.options)) return [{
				kind: "group",
				name: nameFor(key, ctx),
				children: variantNodes(d.discriminator, d.options, childContext(ctx, path))
			}];
			ctx.unsupported.push({
				path,
				kind: "union",
				reason: "a union without a discriminator has no single form shape"
			});
			return [makeField(key, ctx, {
				...base,
				type: UNSUPPORTED_WIDGET
			})];
		default:
			ctx.unsupported.push({
				path,
				kind: d.type === "pipe" ? "pipe" : "type",
				reason: `zod "${d.type}" cannot be introspected; validated by the schema only`
			});
			return [makeField(key, ctx, {
				...base,
				type: UNSUPPORTED_WIDGET
			})];
	}
}
/** Is the input also a Standard Schema (every Zod 4 schema is)? */
function isStandard(s) {
	const std = s["~standard"];
	return std !== void 0 && typeof std.validate === "function";
}
function standardOf(s) {
	return isStandard(s) ? s : void 0;
}
/** A validator that accepts everything, for a structural schema with no `~standard` (the model's rules still apply). */
const ACCEPT_ALL = { "~standard": {
	version: 1,
	vendor: "form-sources",
	validate: (value) => ({ value })
} };
/**
* Map a Zod 4 object schema to a model definition. The returned `schema` is the
* Zod schema itself (attach it as the store's `schema`), so refinements and
* transforms still validate.
*/
function fromZod(schema, opts = {}) {
	const ctx = {
		path: "",
		root: true,
		unsupported: [],
		overrides: opts.overrides ?? {}
	};
	const d = defOf(unwrap(schema).inner);
	let fields;
	if (d.type === "object") fields = objectChildren(d.shape, ctx);
	else if (d.type === "union" && typeof d.discriminator === "string" && Array.isArray(d.options)) fields = variantNodes(d.discriminator, d.options, ctx);
	else {
		ctx.unsupported.push({
			path: "",
			kind: "type",
			reason: `the root of a form must be an object, got zod "${d.type}"`
		});
		fields = [];
	}
	const std = standardOf(schema);
	return {
		def: makeDef(fields, {}),
		schema: std ?? ACCEPT_ALL,
		unsupported: ctx.unsupported
	};
}
/** The Zod source under the one {@link SchemaSource} contract. */
const zodSource = {
	name: "zod",
	toModel: (schema, opts) => fromZod(schema, opts),
	toStandardSchema: (schema) => standardOf(schema) ?? ACCEPT_ALL
};
//#endregion
export { fromZod, isZodLike, zodSource };
