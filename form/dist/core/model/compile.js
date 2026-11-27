import { FormModelError, isRule } from "./types.js";
import { collectDeps, resolveRef } from "./expr.js";
//#region src/core/model/compile.ts
/** Wildcard segment matching one row index in a pattern. */
const WILDCARD = "*";
/** Split a canonical path/pattern into segments ("" → none). */
function segments(p) {
	return p === "" ? [] : p.split(".");
}
/**
* Do two paths/patterns overlap — equal, or one an ancestor of the other —
* with `*` matching any single segment? This is THE dependency rule: a change
* at `items.3.qty` affects anything depending on `items` (ancestor),
* `items.*.qty` (match) or `items.3` (descendant change).
*/
function overlaps(a, b) {
	if (a === "" || b === "") return true;
	const x = segments(a);
	const y = segments(b);
	const n = Math.min(x.length, y.length);
	for (let i = 0; i < n; i++) if (x[i] !== y[i] && x[i] !== "*" && y[i] !== "*") return false;
	return true;
}
/**
* Is `changed` the pattern's instance itself or one of its ancestors (so the
* value at the pattern was replaced wholesale)? Edits BELOW the pattern do not count.
*/
function replaces(changed, pattern) {
	const x = segments(changed);
	const y = segments(pattern);
	if (x.length > y.length) return false;
	for (let i = 0; i < x.length; i++) if (x[i] !== y[i] && y[i] !== "*") return false;
	return true;
}
/** Resolve a node name against scope patterns: relative (`.x`, `..x`) or absolute. */
function resolveName(name, scopes) {
	return resolveRef(name, scopes);
}
/** Absolute dependency patterns of `expr` evaluated in `scopes`. */
function depsIn(expr, scopes) {
	if (expr === void 0) return [];
	return collectDeps(expr).map((d) => resolveRef(d, scopes));
}
/** Every expression that can change the node walk's outcome, with its scope. */
function ruleExprsOf(node) {
	const out = [];
	if (node.kind !== "use") out.push(node.visibleIf, node.disabledIf, node.readOnlyIf);
	if (node.kind === "field") {
		if (node.required !== void 0 && typeof node.required !== "boolean") out.push(node.required);
		if (node.options !== void 0 && !Array.isArray(node.options) && !isResourceRef(node.options)) out.push(node.options);
		if (node.derive?.when !== void 0) out.push(node.derive.when);
		for (const link of node.inherit ?? []) out.push(link);
		if (isResourceRef(node.options)) for (const d of node.options.deps ?? []) out.push({ var: d });
		for (const d of node.dependsOn ?? []) out.push({ var: d });
	}
	if (node.kind === "group" && node.derive?.when !== void 0) out.push(node.derive.when);
	if (node.kind === "variant") out.push(node.on);
	return out;
}
/** Is an options source a named resource reference? */
function isResourceRef(o) {
	return typeof o === "object" && o !== null && !Array.isArray(o) && typeof o.resource === "string";
}
/** Children of a container node, or none. */
function childrenOf(node) {
	switch (node.kind) {
		case "group":
		case "array":
		case "scope":
		case "step":
		case "section": return node.children;
		case "variant": return [...node.cases.flatMap((c) => c.children), ...node.default ?? []];
		default: return [];
	}
}
/** Kahn's algorithm over derived entries; a cycle throws naming its paths. */
function topoSort(entries) {
	const n = entries.length;
	const edges = entries.map(() => []);
	const indeg = Array.from({ length: n }, () => 0);
	for (let b = 0; b < n; b++) {
		for (let a = 0; a < n; a++) {
			if (a === b) continue;
			if (entries[b].deps.some((d) => overlaps(d, entries[a].target))) {
				edges[a].push(b);
				indeg[b]++;
			}
		}
		if (entries[b].deps.some((d) => samePattern(d, entries[b].target))) throw new FormModelError("derived cycle", `"${entries[b].target}" depends on itself`, [entries[b].target, entries[b].target]);
	}
	const queue = [];
	indeg.forEach((d, i) => d === 0 && queue.push(i));
	const order = [];
	for (let head = 0; head < queue.length; head++) {
		const i = queue[head];
		order.push(i);
		for (const j of edges[i]) if (--indeg[j] === 0) queue.push(j);
	}
	if (order.length < n) throw new FormModelError("derived cycle", "derived values depend on each other", findCycle(edges, indeg, entries));
	return order.map((i) => entries[i]);
}
function samePattern(a, b) {
	return segments(a).length === segments(b).length && overlaps(a, b);
}
function findCycle(edges, indeg, entries) {
	const left = new Set(indeg.map((d, i) => d > 0 ? i : -1).filter((i) => i >= 0));
	const [start] = left;
	if (start === void 0) return [];
	const seen = /* @__PURE__ */ new Map();
	const path = [];
	let cur = start;
	while (!seen.has(cur)) {
		seen.set(cur, path.length);
		path.push(cur);
		cur = edges[cur].find((j) => left.has(j)) ?? start;
	}
	return [...path.slice(seen.get(cur)), cur].map((i) => entries[i].target);
}
function stepTarget(step) {
	if ("set" in step) return step.set;
	if ("reset" in step) return step.reset;
	if ("clear" in step) return step.clear;
	return null;
}
/** Reject an effect cycle unless every effect in it carries a `when` guard. */
function checkEffectCycles(effects) {
	const n = effects.length;
	const next = effects.map((a) => effects.filter((b) => a.writes.some((w) => b.on.some((o) => overlaps(w, o)))).map((b) => b.index));
	const NEW = 0;
	const ON_STACK = 1;
	const DONE = 2;
	const state = Array.from({ length: n }, () => NEW);
	const stack = [];
	const visit = (i) => {
		state[i] = ON_STACK;
		stack.push(i);
		for (const j of next[i]) if (state[j] === ON_STACK) {
			const cycle = stack.slice(stack.indexOf(j));
			if (cycle.some((k) => effects[k].effect.when === void 0)) throw new FormModelError("effect cycle", "effects trigger each other without a `when` guard", [...cycle, j].map((k) => effects[k].on.join("|")));
		} else if (state[j] === NEW) visit(j);
		stack.pop();
		state[i] = DONE;
	};
	for (let i = 0; i < n; i++) if (state[i] === NEW) visit(i);
}
/** Imperative derived registration → a compiled entry. */
function imperativeDerived(target, fn, deps, send) {
	return {
		target,
		spec: {
			expr: null,
			send
		},
		scopes: [],
		deps: [...deps],
		fn
	};
}
/** Gap M: does an expression read a named action's `arg` anywhere inside it? */
function readsArg(e) {
	if (Array.isArray(e)) return e.some(readsArg);
	if (typeof e !== "object" || e === null) return false;
	return Object.entries(e).some(([k, v]) => k === "arg" || readsArg(v));
}
/** Gap M: reject an `arg` read outside a named action — nothing would ever pass it arguments. */
function assertNoArg(e, where) {
	if (readsArg(e)) throw new FormModelError("invalid definition", `\`arg\` is readable only inside a named action's steps (found in ${where})`);
}
/**
* Compile a definition. `extraDerived` are imperative registrations that join
* the same graph. Throws {@link FormModelError} on any structural error.
*/
function compile(def, extraDerived = []) {
	const derived = [...extraDerived];
	const ruleDeps = [];
	const structDeps = [];
	const hasTemplates = Object.keys(def.templates ?? {}).length > 0;
	const visit = (nodes, scopes) => {
		for (const node of nodes) {
			for (const e of ruleExprsOf(node)) {
				assertNoArg(e, "a rule");
				ruleDeps.push(...depsIn(e, scopes));
			}
			if (node.kind === "field" || node.kind === "group") assertNoArg(node.derive, `the derived value "${node.name}"`);
			if (node.kind === "use") continue;
			if (node.kind === "field" || node.kind === "group") {
				const target = resolveName(node.name, scopes);
				if (node.derive) derived.push({
					target,
					spec: node.derive,
					scopes,
					deps: [...depsIn(node.derive.expr, scopes), ...depsIn(node.derive.when, scopes)]
				});
				if (node.kind === "group") visit(node.children, [...scopes, target]);
				continue;
			}
			if (node.kind === "array") {
				const target = resolveName(node.name, scopes);
				structDeps.push(target);
				visit(node.children, [...scopes, `${target}.*`]);
				continue;
			}
			if (node.kind === "variant") {
				for (const c of node.cases) visit(c.children, scopes);
				if (node.default) visit(node.default, scopes);
				continue;
			}
			if (node.kind === "display") continue;
			if (node.kind === "composite") {
				assertNoArg(node.read, `the composite "${node.id}"'s read`);
				continue;
			}
			if (node.kind === "step" && node.scope !== void 0) {
				visit(node.children, [...scopes, resolveName(node.scope, scopes)]);
				continue;
			}
			visit(node.children, scopes);
		}
	};
	visit(def.fields, []);
	if (hasTemplates) for (const nodes of Object.values(def.templates ?? {})) {
		const probe = [];
		const collect = (list) => {
			for (const nd of list) {
				if ((nd.kind === "field" || nd.kind === "group") && nd.derive) probe.push(nd);
				collect(childrenOf(nd));
			}
		};
		collect(nodes);
		if (probe.length) throw new FormModelError("invalid definition", "`derive` inside a template is not supported yet; declare it in `derived` instead");
	}
	for (const [target, spec] of Object.entries(def.derived ?? {})) {
		assertNoArg(spec, `the derived value "${target}"`);
		derived.push({
			target,
			spec,
			scopes: [],
			deps: [...depsIn(spec.expr, []), ...depsIn(spec.when, [])]
		});
	}
	const ordered = topoSort(derived);
	const derivedTargets = ordered.map((d) => d.target);
	const effects = (def.effects ?? []).map((effect, index) => {
		assertNoArg([effect.when, ...effect.do.map((s) => "set" in s ? s.to : null)], `the effect on ${effect.on.join(", ")}`);
		const writes = [];
		for (const step of effect.do) {
			const t = stepTarget(step);
			if (t === null) continue;
			const abs = resolveRef(t, effect.on.length ? [scopeOfTrigger(effect.on[0])] : []);
			writes.push(abs);
			const hit = derivedTargets.find((d) => samePattern(d, abs));
			if (hit && !ordered.find((d) => d.target === hit)?.spec.when) throw new FormModelError("derived write", `an effect step writes the derived value "${hit}"`, [effect.on.join("|"), hit]);
		}
		return {
			index,
			effect,
			on: effect.on.map((o) => resolveRef(o, [])),
			writes
		};
	});
	checkEffectCycles(effects);
	for (const steps of Object.values(def.actions ?? {})) for (const step of steps) {
		const t = stepTarget(step);
		const hit = t === null ? void 0 : derivedTargets.find((d) => samePattern(d, t));
		if (hit && !ordered.find((d) => d.target === hit)?.spec.when) throw new FormModelError("derived write", `an action step writes the derived value "${hit}"`, [hit]);
	}
	for (const v of def.validate ?? []) ruleDeps.push(...validatorDeps(v, []));
	return {
		def,
		derived: ordered,
		effects,
		ruleDeps: hasTemplates ? null : Array.from(new Set(ruleDeps)),
		structDeps: Array.from(new Set(structDeps))
	};
}
/**
* Row scope of an effect trigger pattern: `items.*.sku` → `items.*` (relative
* step targets like `.unitPrice` then resolve inside the triggering row).
*/
function scopeOfTrigger(on) {
	const segs = segments(on);
	const last = segs.lastIndexOf("*");
	return last === -1 ? "" : segs.slice(0, last + 1).join(".");
}
/** Absolute paths a validator reads besides its own field (graph edges for incremental validation). */
function validatorDeps(v, scopes) {
	if (isRule(v, "matches")) return [resolveRef(v.ref, scopes)];
	if (isRule(v, "assert")) return [...depsIn(v.test, scopes), ...v.path === void 0 ? [] : [resolveRef(v.path, scopes)]];
	if (isRule(v, "fn")) return v.deps.map((d) => resolveRef(d, scopes));
	if (isRule(v, "min", "max", "minLength", "maxLength") && typeof v.value !== "number") return depsIn(v.value, scopes);
	if (isRule(v, "oneOf")) return depsIn(v.value, scopes);
	if (isRule(v, "count")) return depsIn(v.where, scopes);
	return [];
}
//#endregion
export { WILDCARD, childrenOf, compile, depsIn, imperativeDerived, isResourceRef, overlaps, replaces, resolveName, scopeOfTrigger, segments, validatorDeps };
