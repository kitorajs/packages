import { getIn } from "../path.js";
import "./types.js";
import { toJSON } from "./json.js";
//#region src/core/model/builders.ts
/**
* Runtime mark for builder-made expressions. A value position (`c.eq(path, X)`)
* must tell an expression from a literal object; a non-enumerable symbol does
* that without appearing in JSON or in deep equality.
*/
const BUILT = /* @__PURE__ */ Symbol("kitora.form.expr");
function mark(e) {
	Object.defineProperty(e, BUILT, {
		value: true,
		enumerable: false
	});
	return e;
}
/** Was `v` produced by a builder (so it is an expression, not a literal)? */
function isBuiltExpr(v) {
	return typeof v === "object" && v !== null && v[BUILT] === true;
}
/** Literal → itself (objects/arrays wrapped in `lit`); builder expression → as is. */
function toArg(v) {
	if (isBuiltExpr(v)) return v;
	if (v === void 0 || v === null) return null;
	if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") return v;
	if (Array.isArray(v) && v.every((x) => x === null || [
		"string",
		"number",
		"boolean"
	].includes(typeof x))) return v;
	return mark({ lit: v });
}
/** Prefix of a root-absolute ref (mirrors `ROOT_PREFIX` in expr.ts). */
const ROOT_REF = "/";
const isRel = (p) => p.startsWith(".") || p.startsWith(ROOT_REF);
/** A `count` rule's `where`: a string is a row path read as a condition. */
function countWhere(where) {
	return typeof where === "string" ? { var: where } : where;
}
/** Build a `count` validator (shared by `count` / `exactlyOne` / `atMost` / `atLeast`). */
function countRule(where, min, max, opts = {}) {
	return clean({
		rule: "count",
		where: countWhere(where),
		min,
		max,
		rowPath: opts.rowPath,
		message: opts.message,
		rowMessage: opts.rowMessage
	});
}
/** Control type of a composite built without one. */
const DEFAULT_COMPOSITE_TYPE = "switch";
/**
* Rules and codec a catalog type always carries, so `f.cardNumber("cc")`
* builds the same node as `<CardNumberField name="cc" />` (which adds them
* itself): card number → `luhn` + codec `cardNumber`; expiry → `notExpired` +
* codec `cardExpiry`; matrix with `rows` + `requiredRows` → `matrixRows`;
* weekly availability → `availability`; colour → `color`; location → `latLng`.
* The names resolve in the default `catalogRegistry()`.
*/
/** Gap H: an `inherit` chain (several expressions) rather than one expression (a typed expression is never an array). */
function isExprChain(x) {
	return Array.isArray(x);
}
function impliedByType(type, opts) {
	if (type === "cardNumber") return {
		rules: [{ rule: "luhn" }],
		codec: "cardNumber"
	};
	if (type === "cardExpiry") return {
		rules: [{ rule: "notExpired" }],
		codec: "cardExpiry"
	};
	if (type === "weeklyAvailability") return { rules: [{ rule: "availability" }] };
	if (type === "color") return { rules: [{ rule: "color" }] };
	if (type === "location") return { rules: [{ rule: "latLng" }] };
	if (type === "matrix" && Array.isArray(opts.rows) && (opts.requiredRows === "all" || typeof opts.requiredRows === "number")) return { rules: [{
		rule: "matrixRows",
		args: {
			rows: opts.rows.flatMap((r) => typeof r === "string" ? [r] : typeof r === "object" && r !== null && !Array.isArray(r) && typeof r.value === "string" ? [r.value] : []),
			required: opts.requiredRows
		}
	}] };
	return { rules: [] };
}
/** `rules` plus the implied ones the author did not already list (same rule name); `undefined` when both are empty. */
function withImplied(rules, implied) {
	const extra = implied.filter((i) => !(rules ?? []).some((r) => r.rule === i.rule));
	if (extra.length === 0) return rules;
	return [...rules ?? [], ...extra];
}
/** Field-type helpers shipped by name. Every one is `field(type, name, opts)`; third-party types use `field` directly. */
const FIELD_TYPES = [
	"text",
	"email",
	"password",
	"secret",
	"number",
	"textarea",
	"select",
	"radio",
	"checkbox",
	"switch",
	"date",
	"dateRange",
	"tags",
	"file",
	"money",
	"phone",
	"address",
	"segmented",
	"matrix",
	"cardExpiry",
	"combobox",
	"slider",
	"otp",
	"measure",
	"multiSelect",
	"checkboxGroup",
	"radioCards",
	"checkboxCards",
	"time",
	"datetime",
	"timezone",
	"stepper",
	"asyncMultiSelect",
	"permissionMatrix",
	"cardNumber",
	"recurrence",
	"richText",
	"location",
	"color",
	"captcha",
	"weeklyAvailability",
	"signature"
];
/** Drop `undefined` members so equal definitions are deep-equal whichever front-end built them. */
function clean(o) {
	const out = {};
	for (const [k, v] of Object.entries(o)) if (v !== void 0) out[k] = v;
	return out;
}
const FIELD_EXTRA_KEYS = [
	"autoComplete",
	"format",
	"live",
	"rows",
	"columns",
	"requiredRows",
	"step",
	"multiple",
	"accept",
	"goTo",
	"pipe"
];
const ARRAY_EXTRA_KEYS = [
	"layout",
	"addMenu",
	"virtualize"
];
/** Move the listed extra keys of `opts` into a `props` object (merged with an explicit `props`). */
function gatherProps(opts, keys, explicit) {
	const out = { ...explicit };
	const rec = opts;
	for (const k of keys) if (rec[k] !== void 0) out[k] = rec[k];
	return Object.keys(out).length ? out : void 0;
}
/** `derive` input → canonical {@link DeriveSpec}. */
function toDeriveSpec(d) {
	if (isBuiltExpr(d)) return { expr: d };
	if (typeof d === "object" && d !== null && !Array.isArray(d) && "expr" in d) return clean(d);
	return { expr: d };
}
/**
* Build the kits for one scope.
* - `nameOf` maps a builder name to the stored node name (identity at top level, `.x` in a row).
* - `refOf` maps a typed path to a `var` (identity at top level, `.x` in a row, plain in an element).
*/
function makeKits(nameOf, refOf) {
	const refExpr = (p) => mark({ var: isRel(p) ? p : refOf(p) });
	const left = (x) => typeof x === "string" ? refExpr(x) : x;
	const escape = (call, deps) => mark({ $fn: {
		call: (values) => call(values),
		deps: deps.map((d) => isRel(d) ? d : refOf(d))
	} });
	function ref(path) {
		return mark({ var: isRel(path) ? path : refOf(path) });
	}
	function sum(path, each) {
		return mark({ sum: each ? [refExpr(path), toArg(each(elemKit()))] : [refExpr(path)] });
	}
	function count(path, where) {
		return mark({ count: where ? [refExpr(path), where(elemKit())] : [refExpr(path)] });
	}
	const sourceExpr = (src) => typeof src === "string" ? refExpr(src) : src;
	function map(source, each) {
		return mark({ map: [sourceExpr(source), toArg(each(elemKit()))] });
	}
	function filter(source, where) {
		return mark({ filter: [sourceExpr(source), where(elemKit())] });
	}
	function fnExpr(call, opts) {
		return escape(call, opts.deps);
	}
	const e = {
		ref,
		root: (p) => mark({ var: p.startsWith(ROOT_REF) ? p : `${ROOT_REF}${p}` }),
		lit: (value) => mark({ lit: value }),
		sum,
		count,
		map,
		filter,
		min: (...args) => mark({ min: args.map(toArg) }),
		max: (...args) => mark({ max: args.map(toArg) }),
		add: (...args) => mark({ "+": args.map(toArg) }),
		sub: (a, b) => mark({ "-": b === void 0 ? [toArg(a)] : [toArg(a), toArg(b)] }),
		mul: (...args) => mark({ "*": args.map(toArg) }),
		div: (a, b) => mark({ "/": [toArg(a), toArg(b)] }),
		if: (...args) => mark({ if: args.map(toArg) }),
		cat: (...args) => mark({ cat: args.map(toArg) }),
		lookup: (table, key) => mark({ lookup: key === void 0 ? [table] : [table, toArg(key)] }),
		ctx: (key, fallback) => mark({ ctx: fallback === void 0 ? [key] : [key, fallback] }),
		arg: (key, fallback) => mark({ arg: fallback === void 0 ? [key] : [key, fallback] }),
		op: (name, ...args) => mark({ [name]: args.map(toArg) }),
		fn: fnExpr
	};
	const cmp = (op) => (l, right) => mark({ [op]: [left(l), toArg(right)] });
	const member = (negate) => (l, values) => {
		const test = mark({ in: [left(l), toArg(values)] });
		return negate ? mark({ "!": [test] }) : test;
	};
	const quant = (op) => (path, each) => mark({ [op]: [refExpr(path), each(elemKit())] });
	const c = {
		eq: cmp("=="),
		ne: cmp("!="),
		lt: cmp("<"),
		lte: cmp("<="),
		gt: cmp(">"),
		gte: cmp(">="),
		in: member(false),
		notIn: member(true),
		and: (...conds) => mark({ and: conds }),
		or: (...conds) => mark({ or: conds }),
		not: (cond) => mark({ "!": [cond] }),
		empty: (p) => mark({ empty: [left(p)] }),
		filled: (p) => mark({ filled: [left(p)] }),
		active: (p) => mark({ active: isRel(p) ? p : refOf(p) }),
		ctx: (key) => mark({ "!!": [{ ctx: [key] }] }),
		all: quant("all"),
		some: quant("some"),
		none: quant("none"),
		true: () => true,
		false: () => false,
		op: (name, ...args) => mark({ [name]: args.map(toArg) }),
		fn: (call, opts) => escape(call, opts.deps)
	};
	const relOrRef = (r) => isRel(r) ? r : refOf(r);
	const v = {
		min: (value, message) => clean({
			rule: "min",
			value,
			message
		}),
		max: (value, message) => clean({
			rule: "max",
			value,
			message
		}),
		minLength: (value, message) => clean({
			rule: "minLength",
			value,
			message
		}),
		maxLength: (value, message) => clean({
			rule: "maxLength",
			value,
			message
		}),
		pattern: (re, message) => clean({
			rule: "pattern",
			value: typeof re === "string" ? re : re.source,
			flags: typeof re === "string" || !re.flags ? void 0 : re.flags,
			message
		}),
		email: (message) => clean({
			rule: "email",
			message
		}),
		url: (message) => clean({
			rule: "url",
			message
		}),
		integer: (message) => clean({
			rule: "integer",
			message
		}),
		oneOf: (values, message) => clean({
			rule: "oneOf",
			value: toArg(values),
			message
		}),
		matches: (r, message) => clean({
			rule: "matches",
			ref: relOrRef(r),
			message
		}),
		unique: (by, message, opts) => clean({
			rule: "unique",
			by,
			message,
			rowMessage: opts?.rowMessage
		}),
		minItems: (value, message) => clean({
			rule: "minItems",
			value,
			message
		}),
		maxItems: (value, message) => clean({
			rule: "maxItems",
			value,
			message
		}),
		count: (where, bounds, opts) => countRule(where, bounds.min, bounds.max, opts),
		exactlyOne: (where, opts) => countRule(where, 1, 1, opts),
		atMost: (n, where, opts) => countRule(where, void 0, n, opts),
		atLeast: (n, where, opts) => countRule(where, n, void 0, opts),
		assert: (test, message, opts) => clean({
			rule: "assert",
			test,
			message,
			path: opts?.path === void 0 ? void 0 : relOrRef(opts.path)
		}),
		op: (name, args, opts) => clean({
			rule: name,
			args,
			message: opts?.message,
			async: opts?.async
		}),
		fn: (fn, opts) => clean({
			rule: "fn",
			fn: (value, values) => fn(value, values),
			deps: opts.deps.map(relOrRef),
			message: opts.message
		})
	};
	const field = (type, name, opts = {}) => {
		const implied = impliedByType(type, opts);
		return clean({
			kind: "field",
			name: nameOf(name),
			type,
			label: opts.label,
			description: opts.description,
			help: opts.help,
			placeholder: opts.placeholder,
			default: opts.default,
			required: opts.required,
			requiredMessage: opts.requiredMessage,
			rules: withImplied(opts.rules, implied.rules),
			warn: opts.warn,
			validateOn: opts.validateOn,
			visibleIf: opts.visibleIf,
			disabledIf: opts.disabledIf,
			readOnlyIf: opts.readOnlyIf,
			whenHidden: opts.whenHidden,
			derive: opts.derive === void 0 ? void 0 : toDeriveSpec(opts.derive),
			options: opts.options,
			inherit: opts.inherit === void 0 ? void 0 : isExprChain(opts.inherit) ? [...opts.inherit] : [opts.inherit],
			dependsOn: opts.dependsOn?.map(relOrRef),
			onStale: opts.onStale,
			local: opts.local,
			whenDisabled: opts.whenDisabled,
			sensitive: opts.sensitive,
			emptyPolicy: opts.emptyPolicy,
			codec: opts.codec ?? implied.codec,
			props: gatherProps(opts, FIELD_EXTRA_KEYS, opts.props),
			layout: opts.span === void 0 ? void 0 : { span: opts.span }
		});
	};
	const typed = (type) => (name, opts) => field(type, name, opts);
	const helpers = {
		text: typed("text"),
		email: typed("email"),
		password: typed("password"),
		secret: typed("secret"),
		number: typed("number"),
		textarea: typed("textarea"),
		select: typed("select"),
		radio: typed("radio"),
		checkbox: typed("checkbox"),
		switch: typed("switch"),
		date: typed("date"),
		dateRange: typed("dateRange"),
		tags: typed("tags"),
		file: typed("file"),
		money: typed("money"),
		phone: typed("phone"),
		address: typed("address"),
		segmented: typed("segmented"),
		matrix: typed("matrix"),
		cardExpiry: typed("cardExpiry"),
		combobox: typed("combobox"),
		slider: typed("slider"),
		otp: typed("otp"),
		measure: typed("measure"),
		multiSelect: typed("multiSelect"),
		checkboxGroup: typed("checkboxGroup"),
		radioCards: typed("radioCards"),
		checkboxCards: typed("checkboxCards"),
		time: typed("time"),
		datetime: typed("datetime"),
		timezone: typed("timezone"),
		stepper: typed("stepper"),
		asyncMultiSelect: typed("asyncMultiSelect"),
		permissionMatrix: typed("permissionMatrix"),
		cardNumber: typed("cardNumber"),
		recurrence: typed("recurrence"),
		richText: typed("richText"),
		location: typed("location"),
		color: typed("color"),
		captcha: typed("captcha"),
		weeklyAvailability: typed("weeklyAvailability"),
		signature: typed("signature")
	};
	const toChildren = (children) => typeof children === "function" ? children(rowKit()) : Array.isArray(children) ? children : [children];
	const isGroupOpts = (x) => typeof x === "object" && x !== null && !Array.isArray(x) && !("kind" in x);
	function group(name, a, b) {
		const opts = isGroupOpts(a) ? a : {};
		const children = toChildren(isGroupOpts(a) ? b ?? [] : a);
		return clean({
			kind: "group",
			name: nameOf(name),
			label: opts.label,
			derive: opts.derive === void 0 ? void 0 : toDeriveSpec(opts.derive),
			visibleIf: opts.visibleIf,
			disabledIf: opts.disabledIf,
			readOnlyIf: opts.readOnlyIf,
			whenHidden: opts.whenHidden,
			children
		});
	}
	function array(name, opts, rows) {
		return clean({
			kind: "array",
			name: nameOf(name),
			label: opts.label,
			newRow: opts.newRow,
			min: opts.min,
			max: opts.max,
			rules: opts.rules,
			visibleIf: opts.visibleIf,
			disabledIf: opts.disabledIf,
			readOnlyIf: opts.readOnlyIf,
			whenHidden: opts.whenHidden,
			props: gatherProps(opts, ARRAY_EXTRA_KEYS, opts.props),
			rowActions: opts.rowActions,
			addLabel: opts.addLabel,
			emptyText: opts.emptyText,
			rowTitle: opts.rowTitle,
			minMessage: opts.minMessage,
			maxMessage: opts.maxMessage,
			children: rows(rowKit())
		});
	}
	function template(build) {
		return build(rowKit());
	}
	return {
		f: {
			...helpers,
			field,
			display: (name, opts = {}) => clean({
				kind: "display",
				name: nameOf(name),
				label: opts.label,
				visibleIf: opts.visibleIf,
				rules: opts.rules,
				warn: opts.warn,
				value: opts.value,
				props: gatherProps(opts, ["format", "live"], opts.props)
			}),
			composite: (id, opts) => clean({
				kind: "composite",
				id,
				type: opts.type ?? DEFAULT_COMPOSITE_TYPE,
				label: opts.label,
				description: opts.description,
				read: opts.read,
				write: opts.write.map((w) => ({
					set: nameOf(w.set),
					to: w.to
				})),
				visibleIf: opts.visibleIf,
				disabledIf: opts.disabledIf,
				readOnlyIf: opts.readOnlyIf,
				props: opts.props
			}),
			group,
			array,
			variant: (on, cases, opts = {}) => {
				const onExpr = typeof on === "string" ? refExpr(on) : on;
				if (Array.isArray(cases)) return clean({
					kind: "variant",
					on: onExpr,
					cases,
					whenHidden: opts.whenHidden
				});
				const list = [];
				let fallback;
				for (const [key, children] of Object.entries(cases)) if (key === "$default") fallback = children;
				else list.push(clean({
					is: key.split("|"),
					children,
					defaults: opts.defaults?.[key]
				}));
				return clean({
					kind: "variant",
					on: onExpr,
					cases: list,
					default: fallback,
					defaultDefaults: opts.defaults?.[DEFAULT_CASE],
					whenHidden: opts.whenHidden
				});
			},
			when: (cond, children) => ({
				kind: "scope",
				visibleIf: cond,
				children
			}),
			section: (opts, children) => clean({
				kind: "section",
				title: opts.title,
				description: opts.description,
				cols: opts.cols,
				visibleIf: opts.visibleIf,
				children
			}),
			step: (id, opts, children) => clean({
				kind: "step",
				id,
				label: opts.label,
				scope: opts.scope,
				visibleIf: opts.visibleIf,
				children
			}),
			use: (name) => ({
				kind: "use",
				template: name
			}),
			template
		},
		c,
		e,
		v
	};
}
/** Element kit for map/sum/… callbacks: plain refs read the element. */
function elemKit() {
	const k = makeKits((p) => p, (p) => p);
	return Object.assign(k.e, { c: k.c });
}
/** Kit for a row/group scope: names and refs relative to it (`.x`). */
function rowKit() {
	const k = makeKits((p) => `.${p}`, (p) => `.${p}`);
	return Object.assign(k.f, {
		c: k.c,
		e: k.e,
		v: k.v
	});
}
/** Case key for the fallback branch of a builder variant. */
const DEFAULT_CASE = "$default";
/** Separator for a builder case key matching several values (`"sql|sql_batch"`). */
const CASE_SEPARATOR = "|";
/** The typed kits for `T` at the form root (absolute names and refs). Also handy for JSX props: `const { c, v } = kit<Checkout>()`. */
function kit() {
	return makeKits((p) => p, (p) => p);
}
/**
* Define a form against its value type: `defineForm<Checkout>()(({ f, c, e, v }) => ({ fields: […] }))`.
* Curried so `T` is given explicitly while the callback stays inferred.
* `D` declares computed keys OUTSIDE `T`: `defineForm<Invoice, { total: number }>()`
* lets `derived: { total: … }` and refs to `total` type-check, keeps `total` out of
* `FieldPath<Invoice>` (so `setValue("total")` does not compile), and types
* `readComputed(form, def, "total")` as `number`.
*
* Invariant: the result is plain data (plus marked escapes). A definition with
* `strict: true` throws here if it contains any escape hatch.
*/
function defineForm() {
	return (build) => {
		const input = build(kit());
		const templates = input.templates ? Object.fromEntries(Object.entries(input.templates).map(([name, t]) => [name, typeof t === "function" ? t(rowKit()) : t])) : void 0;
		const derivedEntries = Object.entries(input.derived ?? {});
		const def = clean({
			version: 1,
			fields: input.fields,
			derived: input.derived ? Object.fromEntries(derivedEntries.map(([k, d]) => [k, toDeriveSpec(d)])) : void 0,
			validate: input.validate,
			effects: input.effects,
			actions: input.actions,
			data: input.data,
			templates,
			whenHidden: input.whenHidden,
			strict: input.strict
		});
		if (def.strict) toJSON(def, { strict: true });
		return def;
	};
}
/**
* Read a computed key declared outside `T` (`defineForm<T, D>()`), typed by
* the definition. Read-only by construction: `D`'s paths are not `FieldPath<T>`,
* so no typed setter accepts them, and the store throws on a computed path.
*/
function readComputed(store, _def, path) {
	return getIn(store.getValues(), path);
}
//#endregion
export { CASE_SEPARATOR, DEFAULT_CASE, FIELD_TYPES, clean, defineForm, isBuiltExpr, kit, readComputed, toDeriveSpec };
