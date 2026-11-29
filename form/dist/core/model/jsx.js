import { clean } from "./builders.js";
//#region src/core/model/jsx.ts
/** Keys holding display text, never rewritten as paths. */
const TEXT_KEYS = /* @__PURE__ */ new Set([
	"label",
	"description",
	"placeholder",
	"title",
	"message",
	"requiredMessage",
	"body",
	"href"
]);
function escapeRe(s) {
	return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
/**
* Rewrite concrete scoped paths into relative ones. For scopes `[outer, …, inner]`
* a string inside `inner` (`inner.<n>.rest` for a row scope, `inner.rest` for a
* named scope) becomes `.rest`, inside `outer` `..rest` (one more dot per level
* out). Strings already relative are left alone.
*/
function relativize(value, scopes) {
	if (scopes.length === 0) return value;
	const rules = scopes.map((sc, i) => ({
		re: new RegExp(sc.row ? `^${escapeRe(sc.path)}\\.\\d+(?:\\.(.*))?$` : `^${escapeRe(sc.path)}(?:\\.(.*))?$`),
		dots: ".".repeat(scopes.length - i)
	})).toReversed();
	const rewrite = (s) => {
		if (s.startsWith(".")) return s;
		for (const { re, dots } of rules) {
			const m = re.exec(s);
			if (m) return `${dots}${m[1] ?? ""}`;
		}
		return s;
	};
	const walk = (v, key) => {
		if (typeof v === "string") return key !== null && TEXT_KEYS.has(key) ? v : rewrite(v);
		if (Array.isArray(v)) return v.map((x) => walk(x, null));
		if (typeof v !== "object" || v === null) return v;
		if (typeof v.call === "function") return v;
		const out = {};
		for (const [k, x] of Object.entries(v)) out[k] = typeof x === "function" ? x : walk(x, k);
		return out;
	};
	return walk(value, null);
}
/** Stable key for an assembled node: its JSON (functions dropped). Used to collapse identical rows. */
function keyOf(n) {
	return JSON.stringify(n);
}
/**
* Build the node tree from live registrations. Children follow registration
* order; identical siblings (the same template rendered for several rows)
* collapse into one. A `use` registration contributes a `use` node in place
* and its children become the template body; the first instance that rendered
* any children defines it (a recursion-stopped instance renders none).
*/
function assembleNodes(regs) {
	const byParent = /* @__PURE__ */ new Map();
	for (const r of regs) {
		const list = byParent.get(r.parentId);
		if (list) list.push(r);
		else byParent.set(r.parentId, [r]);
	}
	for (const list of byParent.values()) list.sort((a, b) => a.seq - b.seq);
	const childrenOf = (id) => {
		const out = [];
		const seen = /* @__PURE__ */ new Set();
		for (const r of byParent.get(id) ?? []) {
			if (r.entry.kind === "case") continue;
			const n = build(r);
			const k = keyOf(n);
			if (seen.has(k)) continue;
			seen.add(k);
			out.push(n);
		}
		return out;
	};
	const templates = {};
	const build = (r) => {
		const own = "children" in r.entry && r.entry.children.length > 0 ? {
			...r.entry,
			children: []
		} : r.entry;
		const entry = own === r.entry ? relativize(r.entry, r.scopes) : {
			...relativize(own, r.scopes),
			children: r.entry.children
		};
		if (entry.kind === "case") throw new Error("form-model: a variant case outside a variant");
		switch (entry.kind) {
			case "group":
			case "array":
			case "scope":
			case "step":
			case "section": return {
				...entry,
				children: entry.children.length ? [...entry.children, ...childrenOf(r.id)] : childrenOf(r.id)
			};
			case "variant": {
				const cases = [];
				let fallback;
				let fallbackDefaults;
				for (const c of byParent.get(r.id) ?? []) {
					if (c.entry.kind !== "case") continue;
					if (c.entry.isDefault) {
						fallback = childrenOf(c.id);
						fallbackDefaults = c.entry.defaults;
					} else cases.push(c.entry.defaults ? {
						is: c.entry.is,
						children: childrenOf(c.id),
						defaults: c.entry.defaults
					} : {
						is: c.entry.is,
						children: childrenOf(c.id)
					});
				}
				const withDefaults = fallbackDefaults ? {
					...entry,
					defaultDefaults: fallbackDefaults
				} : entry;
				return fallback ? {
					...withDefaults,
					cases,
					default: fallback
				} : {
					...withDefaults,
					cases
				};
			}
			case "use": {
				const body = (byParent.get(r.id) ?? []).length > 0 ? childrenOf(r.id) : null;
				if (body !== null && (templates[entry.template] ?? []).length === 0) templates[entry.template] = body;
				else if (!(entry.template in templates)) templates[entry.template] = [];
				return entry;
			}
			default: return entry;
		}
	};
	return {
		fields: childrenOf(null),
		templates
	};
}
/** Build the node a JSX field registers. Undefined props are omitted, so it deep-equals the builder's node. */
function fieldNodeFrom(name, spec) {
	const props = spec.props && Object.keys(spec.props).length ? spec.props : void 0;
	if (spec.display) return clean({
		kind: "display",
		name,
		label: spec.label,
		visibleIf: spec.visibleIf,
		rules: spec.rules,
		warn: spec.warn,
		props
	});
	const message = typeof spec.required === "string" ? spec.required : void 0;
	const required = typeof spec.required === "string" ? true : spec.required === false ? void 0 : spec.required;
	return clean({
		kind: "field",
		name,
		type: spec.type,
		label: spec.label,
		description: spec.description,
		help: spec.help,
		placeholder: spec.placeholder,
		default: spec.default,
		required,
		requiredMessage: spec.requiredMessage ?? message,
		rules: spec.rules,
		warn: spec.warn,
		validateOn: spec.validateOn,
		visibleIf: spec.visibleIf,
		disabledIf: spec.disabledIf,
		readOnlyIf: spec.readOnlyIf,
		whenHidden: spec.whenHidden,
		derive: spec.derive,
		options: spec.options,
		inherit: spec.inherit,
		dependsOn: spec.dependsOn,
		onStale: spec.onStale,
		local: spec.local,
		whenDisabled: spec.whenDisabled,
		sensitive: spec.sensitive,
		emptyPolicy: spec.emptyPolicy,
		codec: spec.codec,
		props,
		layout: spec.span === void 0 ? void 0 : { span: spec.span }
	});
}
//#endregion
export { assembleNodes, fieldNodeFrom, relativize };
