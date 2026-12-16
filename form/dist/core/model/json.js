import { BUILTIN_RULES, FormModelError, HELP_DISPLAYS, NODE_KINDS, isRule } from "./types.js";
import { collectDeps, collectOperators, isOp, opName } from "./expr.js";
import { isResourceRef } from "./compile.js";
//#region src/core/model/json.ts
const FN_MARKER = "$fn";
/** Path segment for an array element: a node's name (without leading dots), its id, else its index. */
function segmentOf(el, i) {
	if (typeof el === "object" && el !== null) {
		const rec = el;
		if (typeof rec.name === "string") return rec.name.replace(/^\.+/, "");
		if (typeof rec.id === "string") return rec.id;
	}
	return String(i);
}
function depsOf(v) {
	const deps = v.deps;
	return Array.isArray(deps) ? deps.filter((d) => typeof d === "string") : [];
}
/** A model text written as `{ t, default }`: an object whose only keys are a string `t` and an optional string `default`. */
function isKeyedText(rec) {
	if (typeof rec.t !== "string") return false;
	for (const [k, x] of Object.entries(rec)) if (!(k === "t" || k === "default" && (x === void 0 || typeof x === "string"))) return false;
	return true;
}
/**
* Serialize a definition. Undefined members are dropped, so two definitions
* that differ only by absent-vs-undefined keys serialize identically.
* Throws {@link FormModelError} `not serializable` when `strict` and any escape exists.
*/
function toJSON(def, opts) {
	const found = [];
	const translate = opts?.translate;
	const locale = opts?.locale ?? "en";
	const walk = (v, at) => {
		if (typeof v === "function") {
			found.push({
				at,
				deps: []
			});
			return null;
		}
		if (Array.isArray(v)) return v.map((el, i) => walk(el, at ? `${at}.${segmentOf(el, i)}` : segmentOf(el, i)));
		if (typeof v !== "object" || v === null) return v;
		const rec = v;
		if ("$$typeof" in rec) {
			found.push({
				at,
				deps: []
			});
			return null;
		}
		if (translate !== void 0 && isKeyedText(rec)) {
			const fallback = rec.default ?? rec.t;
			const out = translate(rec.t, fallback, locale);
			return typeof out === "string" ? {
				t: rec.t,
				default: out
			} : rec.default === void 0 ? { t: rec.t } : {
				t: rec.t,
				default: rec.default
			};
		}
		if (isOp(rec) && opName(rec) === FN_MARKER) {
			const deps = depsOf(rec[FN_MARKER]);
			found.push({
				at,
				deps
			});
			return { [FN_MARKER]: { deps: [...deps] } };
		}
		if (typeof rec.fn === "function") {
			const deps = depsOf(rec);
			found.push({
				at,
				deps
			});
			const out = {};
			for (const [k, x] of Object.entries(rec)) {
				if (k === "fn") continue;
				if (x !== void 0) out[k] = walk(x, `${at}.${k}`);
			}
			if (rec.rule === void 0) return { fn: { deps: [...deps] } };
			return out;
		}
		const out = {};
		for (const [k, x] of Object.entries(rec)) if (x !== void 0) out[k] = walk(x, at ? `${at}.${k}` : k);
		return out;
	};
	const json = walk(def, "");
	if (opts?.strict && found.length) throw new FormModelError("not serializable", `escape hatches at ${found.map((f) => f.at).join(", ")}`);
	return {
		def: json,
		nonSerializable: found
	};
}
const BUILTIN_RULE_SET = /* @__PURE__ */ new Set(BUILTIN_RULES);
const NODE_KIND_SET = /* @__PURE__ */ new Set(NODE_KINDS);
const invalid = (detail) => new FormModelError("invalid definition", detail);
function isRecord(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
/** Every expression held by a validator. */
function validatorExprs(v) {
	if (isRule(v, "assert")) return [v.test];
	if (isRule(v, "min", "max", "minLength", "maxLength", "oneOf")) return [v.value];
	if (isRule(v, "count")) return [v.where];
	return [];
}
/** Whether a help link's address is safe to render as a link: http(s), mailto, or relative (no `javascript:` or other scheme). */
function isSafeHelpHref(href) {
	const scheme = /^\s*([a-z][a-z0-9+.-]*):/i.exec(href);
	return scheme === null || [
		"http",
		"https",
		"mailto"
	].includes(scheme[1].toLowerCase());
}
/** Is `v` a {@link Text}: a string, or `{ t, default? }` with string members? */
function isText(v) {
	return typeof v === "string" || isRecord(v) && typeof v.t === "string" && (v.default === void 0 || typeof v.default === "string");
}
/** A field's `help` (see `FieldHelp`): a title, optional body, sections of `{ title, body }`, links of `{ label, href }`. */
function checkHelp(h, at) {
	if (!isRecord(h) || !isText(h.title)) throw invalid(`${at}: help needs a \`title\` text`);
	if (h.body !== void 0 && !isText(h.body)) throw invalid(`${at}.body must be a text`);
	if (h.label !== void 0 && !isText(h.label)) throw invalid(`${at}.label must be a text`);
	if (h.display !== void 0 && !HELP_DISPLAYS.includes(h.display)) throw invalid(`${at}.display must be one of ${HELP_DISPLAYS.join(", ")}`);
	for (const k of ["width", "maxHeight"]) if (h[k] !== void 0 && typeof h[k] !== "number" && typeof h[k] !== "string") throw invalid(`${at}.${k} must be a number or a CSS length`);
	for (const k of [
		"arrow",
		"closeButton",
		"openOnHover"
	]) if (h[k] !== void 0 && typeof h[k] !== "boolean") throw invalid(`${at}.${k} must be a boolean`);
	if (h.sections !== void 0) {
		if (!Array.isArray(h.sections)) throw invalid(`${at}.sections must be an array`);
		h.sections.forEach((s, i) => {
			if (!isRecord(s) || !isText(s.title) || !isText(s.body)) throw invalid(`${at}.sections.${i}: a section needs a \`title\` and a \`body\` text`);
		});
	}
	if (h.links !== void 0) {
		if (!Array.isArray(h.links)) throw invalid(`${at}.links must be an array`);
		h.links.forEach((l, i) => {
			if (!isRecord(l) || !isText(l.label) || typeof l.href !== "string") throw invalid(`${at}.links.${i}: a link needs a \`label\` text and a string \`href\``);
			if (l.external !== void 0 && typeof l.external !== "boolean") throw invalid(`${at}.links.${i}.external must be a boolean`);
			if (!isSafeHelpHref(l.href)) throw invalid(`${at}.links.${i}.href: only http(s), mailto and relative addresses are allowed`);
		});
	}
}
/**
* Validate untrusted JSON and return it as a {@link FormDef}. Throws
* {@link FormModelError} naming the first problem found.
*/
function fromJSON(json, opts) {
	if (!isRecord(json)) throw invalid("not an object");
	if (json.version !== 1) throw invalid(`version must be 1, got ${String(json.version)}`);
	if (!Array.isArray(json.fields)) throw invalid("`fields` must be an array");
	const templates = isRecord(json.templates) ? json.templates : {};
	const data = isRecord(json.data) ? json.data : {};
	const loaders = opts.loaders ? new Set(opts.loaders) : null;
	const widgets = opts.widgetTypes ? new Set(opts.widgetTypes) : null;
	const exprs = [];
	const roots = /* @__PURE__ */ new Set();
	const addRoot = (name) => {
		if (!name.startsWith(".")) roots.add(name.split(".")[0]);
	};
	const checkValidator = (v, at) => {
		if (!isRecord(v) || typeof v.rule !== "string") throw invalid(`${at}: a validator needs a string \`rule\``);
		if (v.rule === "fn") throw new FormModelError("not serializable", `${at}: an \`fn\` validator cannot be loaded from JSON; register a named validator`);
		if (!BUILTIN_RULE_SET.has(v.rule) && !opts.registry.getValidator(v.rule)) throw new FormModelError("unknown validator", `${at}: "${v.rule}" is not built in and not registered`);
		for (const e of validatorExprs(v)) exprs.push({
			expr: e,
			at
		});
	};
	const checkRules = (list, at) => {
		if (list === void 0) return;
		if (!Array.isArray(list)) throw invalid(`${at} must be an array`);
		list.forEach((v, i) => checkValidator(v, `${at}.${i}`));
	};
	const pushExpr = (e, at) => {
		if (e !== void 0 && typeof e !== "boolean") exprs.push({
			expr: e,
			at
		});
	};
	const checkNodes = (nodes, at, topLevel) => {
		if (!Array.isArray(nodes)) throw invalid(`${at} must be an array of nodes`);
		nodes.forEach((n, i) => {
			const here = `${at}.${segmentOf(n, i)}`;
			if (!isRecord(n) || typeof n.kind !== "string" || !NODE_KIND_SET.has(n.kind)) throw invalid(`${here}: unknown node kind ${isRecord(n) ? String(n.kind) : ""}`);
			for (const k of [
				"visibleIf",
				"disabledIf",
				"readOnlyIf"
			]) pushExpr(n[k], `${here}.${k}`);
			const named = typeof n.name === "string" ? n.name : null;
			if ([
				"field",
				"group",
				"array",
				"display"
			].includes(n.kind) && named === null) throw invalid(`${here}: a ${n.kind} node needs a string \`name\``);
			if (named !== null && topLevel) addRoot(named);
			switch (n.kind) {
				case "field":
					if (typeof n.type !== "string") throw invalid(`${here}: a field needs a string \`type\``);
					if (widgets && !widgets.has(n.type)) throw new FormModelError("unknown widget", `${here}: no widget registered for type "${n.type}"`);
					pushExpr(n.required, `${here}.required`);
					checkRules(n.rules, `${here}.rules`);
					checkRules(n.warn, `${here}.warn`);
					if (isRecord(n.derive)) {
						pushExpr(n.derive.expr, `${here}.derive.expr`);
						pushExpr(n.derive.when, `${here}.derive.when`);
					}
					if (isRecord(n.options) && typeof n.options.resource === "string") {
						if (loaders && !loaders.has(n.options.resource)) throw new FormModelError("unknown resource", `${here}: no loader named "${n.options.resource}"`);
					} else if (n.options !== void 0 && !Array.isArray(n.options)) pushExpr(n.options, `${here}.options`);
					else if (Array.isArray(n.options)) n.options.forEach((o, k) => isRecord(o) && o.help !== void 0 && checkHelp(o.help, `${here}.options.${k}.help`));
					if (n.help !== void 0) checkHelp(n.help, `${here}.help`);
					break;
				case "group":
					if (isRecord(n.derive)) {
						pushExpr(n.derive.expr, `${here}.derive.expr`);
						pushExpr(n.derive.when, `${here}.derive.when`);
					}
					checkNodes(n.children, `${here}.children`, false);
					break;
				case "array":
					checkRules(n.rules, `${here}.rules`);
					checkNodes(n.children, `${here}.children`, false);
					break;
				case "display":
					checkRules(n.rules, `${here}.rules`);
					checkRules(n.warn, `${here}.warn`);
					if (n.value !== void 0 && !isResourceRef(n.value)) throw invalid(`${here}.value: a display \`value\` must be a resource reference (\`{ resource, deps }\`)`);
					if (n.value !== void 0 && loaders && !loaders.has(n.value.resource)) throw new FormModelError("unknown resource", `${here}.value: no loader named "${n.value.resource}"`);
					break;
				case "composite":
					if (typeof n.id !== "string" || n.id === "") throw invalid(`${here}: a composite needs a string \`id\``);
					if (typeof n.type !== "string") throw invalid(`${here}: a composite needs a string \`type\``);
					if (n.read === void 0) throw invalid(`${here}: a composite needs a \`read\` expression`);
					pushExpr(n.read, `${here}.read`);
					if (!Array.isArray(n.write)) throw invalid(`${here}: a composite needs a \`write\` list of { set, to } steps`);
					n.write.forEach((w, wi) => {
						if (!isRecord(w) || typeof w.set !== "string" || w.to === void 0) throw invalid(`${here}.write.${wi}: a write step needs a string \`set\` and a \`to\` expression`);
						if (topLevel) addRoot(w.set);
						pushExpr(w.to, `${here}.write.${wi}.to`);
					});
					break;
				case "variant":
					pushExpr(n.on, `${here}.on`);
					if (!Array.isArray(n.cases)) throw invalid(`${here}: a variant needs \`cases\``);
					n.cases.forEach((c, ci) => {
						if (!isRecord(c) || !Array.isArray(c.is)) throw invalid(`${here}.cases.${ci}: a case needs an \`is\` list`);
						if (c.defaults !== void 0 && !isRecord(c.defaults)) throw invalid(`${here}.cases.${ci}: \`defaults\` must be an object of field name → value`);
						checkNodes(c.children, `${here}.cases.${ci}.children`, topLevel);
					});
					if (n.default !== void 0) checkNodes(n.default, `${here}.default`, topLevel);
					break;
				case "scope":
				case "step":
				case "section":
					checkNodes(n.children, `${here}.children`, topLevel);
					break;
				case "use": if (typeof n.template !== "string" || !(n.template in templates)) throw new FormModelError("unknown template", `${here}: no template named "${String(n.template)}"`);
			}
		});
	};
	checkNodes(json.fields, "fields", true);
	for (const [name, nodes] of Object.entries(templates)) checkNodes(nodes, `templates.${name}`, false);
	if (isRecord(json.derived)) for (const [p, d] of Object.entries(json.derived)) {
		addRoot(p);
		if (!isRecord(d)) throw invalid(`derived.${p} must be { expr, … }`);
		pushExpr(d.expr, `derived.${p}.expr`);
		pushExpr(d.when, `derived.${p}.when`);
	}
	checkRules(json.validate, "validate");
	const checkSteps = (steps, at) => {
		if (!Array.isArray(steps)) throw invalid(`${at} must be an array of steps`);
		steps.forEach((s, i) => {
			if (!isRecord(s)) throw invalid(`${at}.${i}: a step must be an object`);
			if ("fn" in s) throw new FormModelError("not serializable", `${at}.${i}: an \`fn\` step cannot be loaded from JSON; register a named effect`);
			if (typeof s.op === "string" && !opts.registry.getEffect(s.op)) throw new FormModelError("unknown effect", `${at}.${i}: "${s.op}" is not registered`);
			if ("to" in s) pushExpr(s.to, `${at}.${i}.to`);
		});
	};
	if (json.effects !== void 0) {
		if (!Array.isArray(json.effects)) throw invalid("`effects` must be an array");
		json.effects.forEach((eff, i) => {
			if (!isRecord(eff) || !Array.isArray(eff.on)) throw invalid(`effects.${i}: needs an \`on\` list`);
			pushExpr(eff.when, `effects.${i}.when`);
			checkSteps(eff.do, `effects.${i}.do`);
		});
	}
	if (isRecord(json.actions)) for (const [name, steps] of Object.entries(json.actions)) checkSteps(steps, `actions.${name}`);
	for (const { expr, at } of exprs) {
		for (const op of collectOperators(expr)) {
			if (op === FN_MARKER) continue;
			if (!opts.registry.getOperator(op)) throw new FormModelError("unknown operator", `${at}: "${op}" is not a core operator and is not registered`);
		}
		if (JSON.stringify(expr).includes(`"${FN_MARKER}"`)) throw new FormModelError("not serializable", `${at}: a \`$fn\` expression cannot be loaded from JSON; register a named operator`);
		for (const dep of collectDeps(expr)) {
			if (dep.startsWith(".") || dep.split(".")[0] === "$ctx") continue;
			const head = dep.split(".")[0];
			if (!roots.has(head) && !(head in data)) throw new FormModelError("unknown ref", `${at}: "${dep}" names no declared field`);
		}
	}
	if (!isCheckedDef(json)) throw invalid("not a form definition");
	return json;
}
/**
* Narrowing point for {@link fromJSON}: called only after every node, validator,
* step and expression has been checked above, so the discriminating members are
* all that is left to confirm.
*/
function isCheckedDef(v) {
	return v.version === 1 && Array.isArray(v.fields);
}
/** Every node list in a definition (fields + templates), for walkers that must see all of them. */
function allNodeLists(def) {
	return [def.fields, ...Object.values(def.templates ?? {})];
}
//#endregion
export { allNodeLists, fromJSON, isSafeHelpHref, toJSON };
