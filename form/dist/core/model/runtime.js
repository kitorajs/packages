import { EN_MESSAGES, EN_TRANSLATOR } from "../messages.js";
import { deepEqual, getIn } from "../path.js";
import { inScope } from "../validate.js";
import { BUILTIN_RULES, COMPOSITE_VALUE_ARG, FormModelError, SECRET_FIELD_TYPES, isRule } from "./types.js";
import { contextKeyOf, evaluate, isEmptyValue, resolveRef, truthy } from "./expr.js";
import { compile, depsIn, imperativeDerived, isResourceRef, overlaps, replaces, resolveName, scopeOfTrigger, segments, validatorDeps } from "./compile.js";
import { compositeKey } from "./composite.js";
//#region src/core/model/runtime.ts
/** A dependency that holds nothing to load from (a display `value` resource skips its loader then). */
const isEmptyDep = (v) => v === void 0 || v === null || v === "";
/** Effects triggered by effect writes stop after this many levels. */
const MAX_EFFECT_DEPTH = 8;
/** Walk ↔ derived settle rounds per flush before giving up (a definition this deep is a modelling error). */
const MAX_SETTLE_ROUNDS = 8;
/** Activity fixpoint rounds inside one walk (a visibleIf reading another field's activity). */
const MAX_ACTIVITY_ROUNDS = 4;
/** English message for a value no longer among its field's options (prefill keeps it, validation flags it); the catalog key is `staleOption`. */
const STALE_OPTION_MESSAGE = EN_MESSAGES.staleOption;
/**
* Whether a value is one of the offered option values. A LIST value (a
* multi-select, checkbox group) is offered when every element is: the options
* describe the elements, not the list.
*/
function isOffered(offered, value) {
	const one = (x) => offered.some((v) => deepEqual(v, x));
	return Array.isArray(value) ? value.every(one) : one(value);
}
/**
* Catalog key of each built-in rule's default message (`{n}` = the rule's
* value). A rule's own `message` overrides it; `assert` always carries one and
* `count` picks its key by which bound failed (see {@link CountRule}).
*/
const RULE_MESSAGE_KEYS = {
	minLength: "rule.minLength",
	maxLength: "rule.maxLength",
	min: "rule.min",
	max: "rule.max",
	pattern: "rule.pattern",
	email: "rule.email",
	url: "rule.url",
	integer: "rule.integer",
	oneOf: "rule.oneOf",
	matches: "rule.matches",
	unique: "rule.unique",
	minItems: "rule.minItems",
	maxItems: "rule.maxItems",
	fn: "rule.fn"
};
/** Catalog key of each array limit's default text. Count-neutral on purpose: see {@link ArrayNode.minMessage}. */
const ARRAY_LIMIT_KEYS = {
	min: "array.min",
	max: "array.max"
};
/**
* The display text for an array's `bound` limit: the node's own message or the
* catalog default (`array.min` is phrased as a reason, "required", because it
* also explains a disabled Remove), with `{n}` filled. Shared by validation and
* every gated control so the reason a button is disabled always matches the
* issue a submit reports — pass the form's translator so both speak its locale.
*/
function arrayLimitMessage(node, bound, messages = EN_TRANSLATOR) {
	const own = bound === "min" ? node.minMessage : node.maxMessage;
	const n = node[bound] ?? 0;
	return own === void 0 ? messages.t(ARRAY_LIMIT_KEYS[bound], { n }) : fillMessage(textOf(own, "", messages), n);
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** http(s) URLs only: the `url` rule guards endpoints a server will call. */
const URL_RE = /^https?:\/\/[^\s]+$/;
const DEFAULT_STATE = {
	active: true,
	required: false,
	disabled: false,
	readOnly: false
};
/**
* Resolve a {@link Text} to a display string: the one place every model text (labels, descriptions, placeholders, option
* labels, rule messages, help, array and step labels) becomes words. A plain string is the author's own; `{ t, default }`
* asks `messages.translate` (the app's function) for key `t` in `messages.locale`, and falls back to `default`, then to
* the key, when there is no function or it has no entry.
*/
function textOf(t, fallback = "", messages) {
	if (t === void 0) return fallback;
	if (typeof t === "string") return t;
	const def = t.default ?? t.t;
	const translate = messages?.translate;
	if (translate === void 0) return def;
	const out = translate(t.t, def, messages.locale);
	return typeof out === "string" ? out : def;
}
function fillMessage(template, n) {
	return template.replace("{n}", String(n));
}
/** Every prefix of a canonical path, root-most first, including the path itself. */
function prefixes(path) {
	const segs = segments(path);
	const out = [];
	for (let i = 1; i <= segs.length; i++) out.push(segs.slice(0, i).join("."));
	return out;
}
/** Replace the k-th `*` of `pattern` with `bindings[k]`. */
function instantiate(pattern, bindings) {
	let k = 0;
	return segments(pattern).map((s) => s === "*" && k < bindings.length ? String(bindings[k++]) : s).join(".");
}
/** All concrete instances of a pattern in `values`, with their wildcard bindings. */
function expandPattern(pattern, values) {
	const out = [];
	const segs = segments(pattern);
	const rec = (i, prefix, bindings) => {
		if (i === segs.length) {
			out.push({
				path: prefix.join("."),
				bindings
			});
			return;
		}
		if (segs[i] !== "*") {
			rec(i + 1, [...prefix, segs[i]], bindings);
			return;
		}
		const arr = getIn(values, prefix.join("."));
		if (!Array.isArray(arr)) return;
		for (let k = 0; k < arr.length; k++) rec(i + 1, [...prefix, String(k)], [...bindings, k]);
	};
	rec(0, [], []);
	return out;
}
/** Bindings of `path` against `pattern` when `path` is the pattern's instance or below it; null otherwise. */
function matchTrigger(pattern, path) {
	const p = segments(pattern);
	const x = segments(path);
	if (x.length < p.length) return p.includes("*") || !replaces(path, pattern) ? null : [];
	const bindings = [];
	for (let i = 0; i < p.length; i++) if (p[i] === "*") {
		if (!/^\d+$/.test(x[i])) return null;
		bindings.push(Number(x[i]));
	} else if (p[i] !== x[i]) return null;
	return bindings;
}
/** A static option list (every item has a `value`) — as opposed to an expression that computes one. */
function isOptionList(o) {
	return Array.isArray(o) && o.every((x) => typeof x === "object" && x !== null && !Array.isArray(x) && "value" in x);
}
function optionValues(options) {
	return options.map((o) => o.value);
}
/** Coerce an evaluated `options` expression into option items (bare values become `{value, label}`). */
function toOptionItems(v) {
	if (!Array.isArray(v)) return [];
	return v.map((o) => typeof o === "object" && o !== null && "value" in o ? o : {
		value: o,
		label: String(o)
	});
}
/**
* Create the runtime for a store. `def` may be empty (JSX forms fill it by
* registration). Throws {@link FormModelError} on a structural error.
*/
function createModelRuntime(initial, host, registry, loaders) {
	let def = initial;
	const extraDerived = [];
	let compiled = compile(def);
	let structureDirty = true;
	let info = /* @__PURE__ */ new Map();
	let inactive = /* @__PURE__ */ new Set();
	let branchDefaults = /* @__PURE__ */ new Map();
	let compositeDraft = /* @__PURE__ */ new Map();
	let composites = /* @__PURE__ */ new Map();
	const ruleTrace = /* @__PURE__ */ new Map();
	const deferredClears = /* @__PURE__ */ new Set();
	let known = /* @__PURE__ */ new Set();
	let computed = /* @__PURE__ */ new Map();
	let lastOptions = /* @__PURE__ */ new Map();
	let modelIssues = /* @__PURE__ */ new Map();
	/**
	* Row issues of `count` rules, keyed by the ARRAY path that produced them
	* (CountRule). Kept apart from `modelIssues` because they are re-derived
	* whenever their array is re-validated, never "kept" per row: a row's stale
	* entry must disappear as soon as the array count is fine again.
	*/
	let countIssues = /* @__PURE__ */ new Map();
	let resourcePaths = /* @__PURE__ */ new Set();
	const stateChanges = /* @__PURE__ */ new Set();
	const validationTokens = /* @__PURE__ */ new Map();
	/** Paths whose current model issue an async rule produced: `relabel` leaves their text alone. */
	const asyncIssues = /* @__PURE__ */ new Set();
	const isActive = (path) => {
		if (inactive.size === 0 || path === "") return true;
		for (const p of prefixes(path)) if (inactive.has(p)) return false;
		return true;
	};
	/**
	* Rule state of a path with no node of its own — a composite's sub-key
	* (`billing.line1` under the `billing` address node). It inherits `disabled`
	* and `readOnly` from its nearest ancestor node (and a mirror's read-only
	* computed value), so a mirrored or read-only composite renders its inputs
	* read-only; `required` stays the sub-input's own registration rule.
	*/
	const inheritedState = (path) => {
		const active = isActive(path);
		for (let at = path.lastIndexOf("."); at > 0; at = path.lastIndexOf(".", at - 1)) {
			const anc = path.slice(0, at);
			const st = info.get(anc)?.state;
			const mirrored = computed.get(anc)?.readOnly === true;
			if (st || mirrored) {
				const disabled = st?.disabled ?? false;
				const readOnly = (st?.readOnly ?? false) || mirrored;
				return {
					...DEFAULT_STATE,
					active,
					disabled,
					readOnly
				};
			}
		}
		return active ? DEFAULT_STATE : {
			...DEFAULT_STATE,
			active: false
		};
	};
	const ctxFor = (scopes, index, args) => ({
		values: host.values(),
		scopes,
		index,
		data: def.data ?? {},
		context: host.context?.() ?? {},
		registry,
		isActive,
		args
	});
	const evalIn = (expr, scopes, index) => evaluate(expr, ctxFor(scopes, index));
	const condIn = (cond, scopes, index) => cond === void 0 ? true : truthy(evalIn(cond, scopes, index));
	function walkOnce() {
		const out = /* @__PURE__ */ new Map();
		branchDefaults = /* @__PURE__ */ new Map();
		compositeDraft = /* @__PURE__ */ new Map();
		const values = host.values();
		const add = (path, inst) => {
			const cur = out.get(path);
			if (cur) cur.insts.push(inst);
			else out.set(path, {
				insts: [inst],
				state: DEFAULT_STATE,
				requiredMessage: "",
				whenHidden: def.whenHidden ?? "clear",
				local: false,
				checked: false,
				checkDeps: []
			});
		};
		const seedBranch = (defaults, scopes) => {
			if (!defaults) return;
			for (const [name, value] of Object.entries(defaults)) {
				const path = resolveName(name, scopes);
				if (!branchDefaults.has(path)) branchDefaults.set(path, value);
			}
		};
		const visit = (nodes, scopes, index, parent, expanding) => {
			for (const node of nodes) {
				if (node.kind === "use") {
					const key = `${node.template}@${scopes[scopes.length - 1] ?? ""}`;
					if (expanding.includes(key)) throw new FormModelError("invalid definition", `template "${node.template}" expands into itself without an array in between`, [...expanding, key]);
					const tpl = def.templates?.[node.template];
					if (!tpl) throw new FormModelError("unknown template", `no template named "${node.template}"`);
					visit(tpl, scopes, index, parent, [...expanding, key]);
					continue;
				}
				const own = parent.active && condIn(node.visibleIf, scopes, index);
				const here = {
					active: own,
					disabled: parent.disabled || node.disabledIf !== void 0 && own && condIn(node.disabledIf, scopes, index),
					readOnly: parent.readOnly || node.readOnlyIf !== void 0 && own && condIn(node.readOnlyIf, scopes, index),
					whenHidden: parent.active ? node.whenHidden ?? parent.whenHidden : parent.whenHidden
				};
				const inst = () => ({
					node,
					scopes,
					index,
					...here
				});
				switch (node.kind) {
					case "field":
					case "display":
						add(resolveName(node.name, scopes), inst());
						break;
					case "composite": {
						const key = compositeKey(scopes, node.id);
						if (!compositeDraft.has(key)) compositeDraft.set(key, {
							node,
							scopes,
							index,
							state: {
								...DEFAULT_STATE,
								active: here.active,
								disabled: here.disabled,
								readOnly: here.readOnly
							}
						});
						break;
					}
					case "group": {
						const path = resolveName(node.name, scopes);
						add(path, inst());
						visit(node.children, [...scopes, path], index, here, []);
						break;
					}
					case "array": {
						const path = resolveName(node.name, scopes);
						add(path, inst());
						const rows = getIn(values, path);
						const n = Array.isArray(rows) ? rows.length : 0;
						for (let i = 0; i < n; i++) visit(node.children, [...scopes, `${path}.${i}`], i, here, []);
						break;
					}
					case "variant": {
						const d = own ? evalIn(node.on, scopes, index) : void 0;
						let matched = false;
						for (const c of node.cases) {
							const hit = own && c.is.some((v) => deepEqual(v, d));
							matched ||= hit;
							if (hit) seedBranch(c.defaults, scopes);
							visit(c.children, scopes, index, {
								...here,
								active: hit
							}, expanding);
						}
						if (own && !matched) seedBranch(node.defaultDefaults, scopes);
						if (node.default) visit(node.default, scopes, index, {
							...here,
							active: own && !matched
						}, expanding);
						break;
					}
					case "step": {
						if (node.scope === void 0) {
							visit(node.children, scopes, index, here, expanding);
							break;
						}
						const path = resolveName(node.scope, scopes);
						add(path, inst());
						visit(node.children, [...scopes, path], index, here, expanding);
						break;
					}
					default: visit(node.children, scopes, index, here, expanding);
				}
			}
		};
		visit(def.fields, [], void 0, {
			active: true,
			disabled: false,
			readOnly: false
		}, []);
		return out;
	}
	function finishInfo(map) {
		for (const [path, pi] of map) {
			const live = pi.insts.filter((i) => i.active);
			const lead = live[0] ?? pi.insts[0];
			const node = lead.node;
			let required = false;
			const defaultRequired = host.messages().t("required");
			let requiredMessage = defaultRequired;
			for (const i of live) {
				if (i.node.kind !== "field" || i.node.required === void 0 || i.node.required === false) continue;
				if (i.node.required === true || condIn(i.node.required, i.scopes, i.index)) {
					required = true;
					requiredMessage = textOf(i.node.requiredMessage, defaultRequired, host.messages());
					break;
				}
			}
			let options;
			const field = node.kind === "field" ? node : void 0;
			const source = field?.options;
			if (source !== void 0 && !isResourceRef(source)) options = isOptionList(source) ? source : toOptionItems(evalIn(source, lead.scopes, lead.index));
			let inherited;
			for (const link of field?.inherit ?? []) {
				const v = evalIn(link, lead.scopes, lead.index);
				if (!isEmptyValue(v)) {
					inherited = v;
					break;
				}
			}
			pi.state = {
				active: !inactive.has(path),
				required,
				disabled: live.length > 0 && live.every((i) => i.disabled),
				readOnly: live.some((i) => i.readOnly),
				options,
				...inherited === void 0 ? {} : { inherited }
			};
			pi.requiredMessage = requiredMessage;
			pi.whenHidden = pi.insts.map((i) => (i.node.kind === "field" || i.node.kind === "display" ? i.node.whenHidden : void 0) ?? i.whenHidden).find((w) => w !== void 0) ?? def.whenHidden ?? "clear";
			pi.default = pi.insts.map((i) => i.node.kind === "field" ? i.node.default : void 0).find((d) => d !== void 0) ?? branchDefaults.get(path);
			pi.local = pi.insts.some((i) => i.node.kind === "field" && i.node.local === true);
			pi.sendDisabled = pi.insts.some((i) => i.node.kind === "field" && i.node.whenDisabled === "send");
			pi.checked = pi.insts.some((i) => {
				const r = rulesOf(i);
				return r.rules.length > 0 || r.warn.length > 0 || i.node.kind === "field" && (i.node.required !== void 0 || i.node.options !== void 0);
			});
			pi.checkDeps = pi.checked ? depsOfPath(pi) : [];
			const sensitive = field?.sensitive ?? (field !== void 0 && SECRET_FIELD_TYPES.includes(field.type) ? true : void 0);
			if (sensitive) host.setSensitive(path, sensitive);
			if (field?.emptyPolicy) host.setEmptyPolicy(path, field.emptyPolicy);
		}
	}
	/** Walk to an activity fixpoint, apply transitions/stale rules; returns paths written or whose activity flipped. */
	function walk(origin, opts) {
		const touched = /* @__PURE__ */ new Set();
		const prevInactive = inactive;
		let next = walkOnce();
		for (let round = 0; round < MAX_ACTIVITY_ROUNDS; round++) {
			const nextInactive = inactivePaths(next);
			const stable = nextInactive.size === inactive.size && [...nextInactive].every((p) => inactive.has(p));
			inactive = nextInactive;
			if (stable) break;
			next = walkOnce();
		}
		finishInfo(next);
		const prevInfo = info;
		info = next;
		composites = compositeDraft;
		for (const p of inactive) if (!prevInactive.has(p) && known.has(p)) touched.add(p);
		for (const p of prevInactive) if (!inactive.has(p) && info.has(p)) touched.add(p);
		for (const [p, pi] of info) {
			const before = prevInfo.get(p)?.state;
			if (!before || !sameState(before, pi.state)) stateChanges.add(p);
		}
		for (const p of prevInfo.keys()) if (!info.has(p)) stateChanges.add(p);
		const values = host.values();
		for (const [p, pi] of info) {
			const value = getIn(values, p);
			const wasInactive = prevInactive.has(p) || !known.has(p);
			const nowInactive = inactive.has(p);
			if (!nowInactive) deferredClears.delete(p);
			const policyNowClears = prevInactive.has(p) && prevInfo.get(p)?.whenHidden !== "clear";
			if (opts.transitions && known.has(p) && nowInactive && (!prevInactive.has(p) || policyNowClears) && pi.whenHidden === "clear" && value !== void 0) {
				if (host.isExitHeld?.(p)) deferredClears.add(p);
				else {
					host.write(p, void 0);
					touched.add(p);
				}
			} else if (!nowInactive && value === void 0 && pi.default !== void 0 && (opts.transitions && wasInactive || opts.seed)) {
				host.write(p, pi.default);
				touched.add(p);
			}
			const opt = pi.state.options;
			if (opt) {
				const before = lastOptions.get(p);
				lastOptions.set(p, opt);
				const field = pi.insts[0].node;
				const cur = getIn(host.values(), p);
				if (origin === "user" && opts.transitions && before && !deepEqual(before, opt) && !isEmptyValue(cur) && !isOffered(optionValues(opt), cur)) {
					const policy = field.kind === "field" ? field.onStale ?? "clear" : "clear";
					if (policy === "clear") {
						host.write(p, void 0);
						touched.add(p);
					} else if (policy === "first") {
						host.write(p, opt.length ? opt[0].value : void 0);
						touched.add(p);
					}
				}
			}
		}
		known = new Set(info.keys());
		syncResources();
		structureDirty = false;
		return touched;
	}
	function syncResources() {
		const wanted = /* @__PURE__ */ new Set();
		for (const [p, pi] of info) {
			const res = resourceOf(pi.insts);
			if (!res) continue;
			if (inactive.has(p)) continue;
			const { ref, inst, display } = res;
			const loader = loaders[ref.resource];
			if (!loader) throw new FormModelError("unknown resource", `${p}: no loader named "${ref.resource}"`);
			wanted.add(p);
			if (resourcePaths.has(p)) continue;
			const deps = [...ref.deps ?? [], ...inst.node.kind === "field" ? inst.node.dependsOn ?? [] : []].map((d) => resolveRef(d, inst.scopes));
			host.ensureResource(p, deps, (_parent, ctx) => {
				const depValues = deps.map((d) => getIn(host.values(), d));
				if (display && depValues.some(isEmptyDep)) return Promise.resolve({ value: void 0 });
				return loader({
					deps: depValues,
					query: ctx.query,
					signal: ctx.signal,
					path: p
				});
			}, display ? { stateOnly: true } : void 0);
		}
		for (const p of resourcePaths) if (!wanted.has(p)) host.dropResource(p);
		resourcePaths = wanted;
	}
	/**
	* The resource a path's node loads, if any: a field's `options: { resource }`, or
	* (N11) a display node's `value: { resource }`, whose result stays in state only.
	*/
	function resourceOf(insts) {
		for (const inst of insts) {
			const n = inst.node;
			if (n.kind === "field" && isResourceRef(n.options)) return {
				ref: n.options,
				inst,
				display: false
			};
			if (n.kind === "display" && n.value !== void 0) return {
				ref: n.value,
				inst,
				display: true
			};
		}
	}
	function recomputeDerived(pending, all) {
		const wrote = /* @__PURE__ */ new Set();
		for (const d of compiled.derived) {
			if (!all && !d.deps.some((dep) => [...pending].some((c) => overlaps(c, dep)))) continue;
			for (const { path, bindings } of expandPattern(d.target, host.values())) {
				const scopes = d.scopes.map((s) => instantiate(s, bindings));
				const index = bindings.length ? bindings[bindings.length - 1] : void 0;
				if (d.spec.when !== void 0 && !condIn(d.spec.when, scopes, index)) {
					if (computed.delete(path)) stateChanges.add(path);
					continue;
				}
				const had = computed.get(path);
				const entry = {
					send: d.spec.send ?? true,
					readOnly: d.spec.when !== void 0 && d.spec.readOnly === true
				};
				if (!had || had.readOnly !== entry.readOnly) stateChanges.add(path);
				computed.set(path, entry);
				const next = d.fn ? d.fn(host.values()) : evalIn(d.spec.expr, scopes, index);
				if (!deepEqual(getIn(host.values(), path), next)) {
					host.write(path, next);
					wrote.add(path);
					pending.add(path);
				}
			}
		}
		return wrote;
	}
	const needsWalk = (pending) => {
		if (structureDirty || compiled.ruleDeps === null) return true;
		for (const c of pending) {
			if (compiled.ruleDeps.some((d) => overlaps(c, d))) return true;
			if (compiled.structDeps.some((d) => replaces(c, d))) return true;
		}
		return false;
	};
	function writeTarget(target, scopes, compute, wrote) {
		const abs = resolveRef(target, scopes);
		const targets = abs.includes("*") ? expandPattern(abs, host.values()) : [{
			path: abs,
			bindings: []
		}];
		for (const { path, bindings } of targets) {
			if (computed.has(path)) continue;
			const pi = info.get(path);
			if (pi && inactive.has(path) && pi.whenHidden === "clear") {
				console.warn(`[form-model] effect write to inactive field "${path}" dropped (whenHidden: clear)`);
				continue;
			}
			const value = compute(bindings.length ? [...scopes, instantiate(scopeOfTrigger(abs), bindings)] : scopes, bindings[bindings.length - 1]);
			if (deepEqual(getIn(host.values(), path), value)) continue;
			host.write(path, value);
			wrote.add(path);
		}
	}
	/** Run steps; `args` is set only for a named action (gap M: `arg` reads them). */
	function execSteps(steps, scopes, index, args) {
		const wrote = /* @__PURE__ */ new Set();
		const ctxApi = {
			get values() {
				return host.values();
			},
			set: (path, value) => writeTarget(path, scopes, () => value, wrote)
		};
		for (const step of steps) if ("set" in step) writeTarget(step.set, scopes, (s, i) => evaluate(step.to, ctxFor(s, i ?? index, args)), wrote);
		else if ("reset" in step) {
			const abs = resolveRef(step.reset, scopes);
			const dflt = info.get(abs)?.default;
			writeTarget(step.reset, scopes, () => dflt !== void 0 ? dflt : host.baselineValue(abs), wrote);
		} else if ("clear" in step) writeTarget(step.clear, scopes, () => void 0, wrote);
		else if ("validate" in step) host.validate(step.validate === "form" ? void 0 : resolveRef(step.validate, scopes));
		else if ("load" in step) host.reloadResource(resolveRef(step.load, scopes));
		else if ("op" in step) {
			const fx = registry.getEffect(step.op);
			if (!fx) throw new FormModelError("unknown effect", `"${step.op}" is not registered`);
			fx.fn(step.args, ctxApi);
		} else step.fn(ctxApi);
		return wrote;
	}
	function triggeredEffects(changed, origin) {
		const out = [];
		for (const eff of compiled.effects) {
			const origins = eff.effect.origins ?? ["user"];
			const seen = /* @__PURE__ */ new Set();
			for (const on of eff.on) for (const c of changed) {
				if (!origins.includes(contextKeyOf(c) === void 0 ? origin : "context")) continue;
				const b = matchTrigger(on, c);
				if (b === null) continue;
				const scope = b.length ? instantiate(scopeOfTrigger(on), b) : "";
				if (seen.has(scope)) continue;
				seen.add(scope);
				const scopes = scope ? [scope] : [];
				const index = b.length ? b[b.length - 1] : void 0;
				if (eff.effect.when !== void 0 && !condIn(eff.effect.when, scopes, index)) continue;
				out.push({
					eff,
					scopes,
					index
				});
			}
		}
		return out;
	}
	function settle(pending, origin, opts, all) {
		const wrote = /* @__PURE__ */ new Set();
		let first = all;
		for (let round = 0; round < MAX_SETTLE_ROUNDS; round++) {
			const walked = first || needsWalk(pending) ? walk(origin, opts) : /* @__PURE__ */ new Set();
			for (const p of walked) {
				pending.add(p);
				wrote.add(p);
			}
			const d = recomputeDerived(pending, first);
			first = false;
			for (const p of d) wrote.add(p);
			const next = /* @__PURE__ */ new Set([...d, ...walked]);
			if (!needsWalk(next)) break;
			pending = next;
		}
		return wrote;
	}
	function flushAt(changed, origin, opts, depth, chain) {
		const all = changed.has("");
		const wrote = settle(new Set(changed), origin, opts, all);
		if (opts.effects === false) return wrote;
		const fired = triggeredEffects(/* @__PURE__ */ new Set([...changed, ...wrote]), origin);
		if (!fired.length) return wrote;
		if (depth >= 8) {
			host.reportError(new FormModelError("effect loop", `effects still firing after 8 levels`, chain));
			return wrote;
		}
		const effectWrites = /* @__PURE__ */ new Set();
		for (const f of fired) for (const p of execSteps(f.eff.effect.do, f.scopes, f.index)) effectWrites.add(p);
		for (const p of effectWrites) wrote.add(p);
		if (effectWrites.size) {
			const nextChain = [...chain, ...fired.map((f) => f.eff.on.join("|"))];
			for (const p of flushAt(effectWrites, origin, {
				...opts,
				transitions: true
			}, depth + 1, nextChain)) wrote.add(p);
		}
		return wrote;
	}
	function messageFor(v, n) {
		if (v.message !== void 0) return textOf(v.message, "", host.messages());
		const key = RULE_MESSAGE_KEYS[isBuiltin(v.rule) ? v.rule : "fn"] ?? "rule.fn";
		return host.messages().t(key, n === void 0 ? void 0 : { n });
	}
	/**
	* Indices of the rows of array `path` for which a `count` rule's `where`
	* holds, each evaluated in its row's scope (`.cover` reads that row).
	*/
	function countMatches(v, path, rows, inst) {
		const out = [];
		for (let i = 0; i < rows.length; i++) if (condIn(v.where, [...inst.scopes, `${path}.${i}`], i)) out.push(i);
		return out;
	}
	/** The array-level issue of a `count` rule, or undefined when the count is within bounds. */
	function countFailure(v, matched) {
		const tooFew = v.min !== void 0 && matched < v.min;
		const tooMany = v.max !== void 0 && matched > v.max;
		if (!tooFew && !tooMany) return void 0;
		if (v.message !== void 0) return textOf(v.message, "", host.messages());
		const key = v.min !== void 0 && v.min === v.max ? "rule.count.exactly" : tooFew ? "rule.count.atLeast" : "rule.count.atMost";
		return host.messages().t(key, { n: (tooFew ? v.min : v.max) ?? 0 });
	}
	/** The row key of a `unique` rule as a path inside the row (`".email"` → `email`); undefined = the whole row. */
	const uniqueKey = (by) => by === void 0 ? void 0 : by.replace(/^\./, "") || void 0;
	/**
	* Row-level issues of the cross-row rules on array `path`, so the person sees
	* WHICH rows conflict, not only that the list is wrong:
	* - `count` — when MORE rows match than `max`, each matching row at its
	*   target path (see {@link CountRule.rowPath});
	* - `unique` — every row whose key equals another row's, at the key's path.
	*/
	function countRowIssues(rules, path, value, inst) {
		if (!Array.isArray(value)) return [];
		const out = [];
		for (const v of rules) {
			if (isRule(v, "unique")) {
				const by = uniqueKey(v.by);
				const keys = value.map((row) => JSON.stringify(by ? getIn(row, by) : row));
				const message = v.rowMessage !== void 0 ? textOf(v.rowMessage, "", host.messages()) : host.messages().t("rule.unique.row");
				keys.forEach((k, i) => {
					if (keys.indexOf(k) === keys.lastIndexOf(k)) return;
					const at = by ? `${path}.${i}.${by}` : `${path}.${i}`;
					out.push({
						path: at,
						message
					});
					ruleTrace.set(at, v.rule);
				});
				continue;
			}
			if (!isRule(v, "count") || v.max === void 0) continue;
			const hits = countMatches(v, path, value, inst);
			if (hits.length <= v.max) continue;
			const target = countRowTarget(v);
			const message = v.rowMessage !== void 0 ? textOf(v.rowMessage, "", host.messages()) : host.messages().t("rule.count.row", { n: v.max });
			for (const i of hits) {
				const at = target ? `${path}.${i}.${target}` : `${path}.${i}`;
				out.push({
					path: at,
					message
				});
				ruleTrace.set(at, v.rule);
			}
		}
		return out;
	}
	/** First failing rule's message for `value`, sync or async. */
	function runRules(rules, path, value, inst, auto, signal, trace = null) {
		const empty = isEmptyValue(value);
		/** Note which rule produced the message (the devtools' validation tracer reads it through `ruleOf`). */
		const failed = (rule, message) => {
			trace?.set(path, rule);
			return message;
		};
		const numArg = (x) => {
			const r = typeof x === "number" ? x : evalIn(x, inst.scopes, inst.index);
			return typeof r === "number" ? r : null;
		};
		const continueFrom = (next) => runRules(rules.slice(next), path, value, inst, auto, signal, trace);
		for (let i = 0; i < rules.length; i++) {
			const v = rules[i];
			let fail;
			if (isRule(v, "minLength", "maxLength")) {
				const n = numArg(v.value);
				const len = typeof value === "string" || Array.isArray(value) ? value.length : null;
				if (!empty && n !== null && len !== null && (v.rule === "minLength" ? len < n : len > n)) fail = messageFor(v, n);
			} else if (isRule(v, "min", "max")) {
				const n = numArg(v.value);
				if (!empty && typeof value === "number" && n !== null && (v.rule === "min" ? value < n : value > n)) fail = messageFor(v, n);
			} else if (isRule(v, "pattern")) {
				if (!empty && !new RegExp(v.value, v.flags).test(String(value))) fail = messageFor(v);
			} else if (isRule(v, "email")) {
				if (!empty && !EMAIL_RE.test(String(value))) fail = messageFor(v);
			} else if (isRule(v, "url")) {
				if (!empty && !URL_RE.test(String(value))) fail = messageFor(v);
			} else if (isRule(v, "integer")) {
				if (!empty && !(typeof value === "number" && Number.isInteger(value))) fail = messageFor(v);
			} else if (isRule(v, "oneOf")) {
				const list = evalIn(v.value, inst.scopes, inst.index);
				if (!empty && Array.isArray(list) && !list.some((x) => deepEqual(x, value))) fail = messageFor(v);
			} else if (isRule(v, "matches")) {
				const other = getIn(host.values(), resolveRef(v.ref, inst.scopes));
				if (!deepEqual(other, value) && !(empty && isEmptyValue(other))) fail = messageFor(v);
			} else if (isRule(v, "unique")) {
				if (Array.isArray(value)) {
					const by = uniqueKey(v.by);
					const keys = value.map((row) => JSON.stringify(by ? getIn(row, by) : row));
					if (new Set(keys).size !== keys.length) fail = messageFor(v);
				}
			} else if (isRule(v, "minItems", "maxItems")) {
				const len = Array.isArray(value) ? value.length : 0;
				if (v.rule === "minItems" ? len < v.value : len > v.value) fail = messageFor(v, v.value);
			} else if (isRule(v, "count")) {
				if (Array.isArray(value)) fail = countFailure(v, countMatches(v, path, value, inst).length);
			} else if (isRule(v, "assert")) {
				if (!condIn(v.test, inst.scopes, inst.index)) fail = messageFor(v);
			} else if (isRule(v, "fn")) {
				const out = v.fn(value, host.values());
				if (out instanceof Promise) return out.then((m) => m ? failed(v.rule, m) : continueFrom(i + 1));
				fail = out;
			} else {
				const named = registry.getValidator(v.rule);
				if (!named) throw new FormModelError("unknown validator", `"${v.rule}" is not registered`);
				const nv = v;
				const debounce = auto ? nv.async?.debounceMs ?? 0 : 0;
				const message = (m) => nv.message !== void 0 ? textOf(nv.message, "", host.messages()) : m;
				const call = () => named.fn(value, nv.args, {
					path,
					values: host.values(),
					signal,
					messages: host.messages()
				});
				if (debounce > 0) return new Promise((r) => setTimeout(r, debounce)).then(() => signal.aborted ? void 0 : call()).then((m) => m ? failed(v.rule, message(m)) : continueFrom(i + 1));
				const out = call();
				if (out instanceof Promise) return out.then((m) => m ? failed(v.rule, message(m)) : continueFrom(i + 1));
				if (out) fail = message(out);
			}
			if (fail !== void 0) return failed(v.rule, fail);
		}
	}
	function rulesOf(inst) {
		const n = inst.node;
		if (n.kind === "field" || n.kind === "display") return {
			rules: n.rules ?? [],
			warn: n.warn ?? []
		};
		if (n.kind === "array") {
			const rules = [];
			if (n.min !== void 0) rules.push({
				rule: "minItems",
				value: n.min,
				message: arrayLimitMessage(n, "min", host.messages())
			});
			if (n.max !== void 0) rules.push({
				rule: "maxItems",
				value: n.max,
				message: arrayLimitMessage(n, "max", host.messages())
			});
			return {
				rules: [...rules, ...n.rules ?? []],
				warn: []
			};
		}
		return {
			rules: [],
			warn: []
		};
	}
	function depsOfPath(pi) {
		const out = [];
		for (const i of pi.insts) {
			const { rules, warn } = rulesOf(i);
			for (const v of [...rules, ...warn]) out.push(...validatorDeps(v, i.scopes));
			if (i.node.kind === "field" && i.node.required !== void 0 && typeof i.node.required !== "boolean") out.push(...depsIn(i.node.required, i.scopes));
		}
		return out;
	}
	function validateModel(scope, auto) {
		const values = host.values();
		const issues = /* @__PURE__ */ new Map();
		const warnings = [];
		const pending = [];
		const nextCount = /* @__PURE__ */ new Map();
		const keepCount = (p) => {
			const prev = countIssues.get(p);
			if (prev) nextCount.set(p, prev);
		};
		for (const [p, pi] of info) {
			if (scope !== void 0 && !inScope(p, scope)) {
				keepCount(p);
				continue;
			}
			if (!pi.checked || !pi.state.active || pi.state.disabled) continue;
			if (!(!auto || auto.changed === void 0 || inScope(p, auto.changed) || inScope(auto.changed, p) || pi.checkDeps.some((d) => overlaps(d, auto.changed)))) {
				const kept = modelIssues.get(p);
				if (kept !== void 0) issues.set(p, kept);
				keepCount(p);
				continue;
			}
			if (auto && !auto.engaged(p)) {
				keepCount(p);
				continue;
			}
			const value = getIn(values, p);
			if (pi.state.required && (isEmptyValue(value) || value === false)) {
				issues.set(p, pi.requiredMessage);
				ruleTrace.set(p, "required");
				continue;
			}
			const inst = pi.insts.find((i) => i.active) ?? pi.insts[0];
			const rules = pi.insts.filter((i) => i.active).flatMap((i) => rulesOf(i).rules);
			const warn = pi.insts.filter((i) => i.active).flatMap((i) => rulesOf(i).warn);
			if (pi.state.options && !isEmptyValue(value) && !isOffered(optionValues(pi.state.options), value)) {
				issues.set(p, host.messages().t("staleOption"));
				ruleTrace.set(p, "staleOption");
				continue;
			}
			const rowIssues = countRowIssues(rules, p, value, inst);
			if (rowIssues.length) nextCount.set(p, rowIssues);
			validationTokens.get(p)?.abort();
			const token = new AbortController();
			validationTokens.set(p, token);
			const res = runRules(rules, p, value, inst, auto !== void 0, token.signal, ruleTrace);
			if (res instanceof Promise) {
				host.setValidating?.(p, true);
				const settled = () => {
					if (validationTokens.get(p) === token) host.setValidating?.(p, false);
				};
				pending.push(res.then((m) => {
					settled();
					if (m !== void 0 && !token.signal.aborted) {
						issues.set(p, m);
						asyncIssues.add(p);
					}
				}, (e) => {
					settled();
					throw e;
				}));
			} else {
				asyncIssues.delete(p);
				if (res !== void 0) issues.set(p, res);
			}
			if (warn.length) {
				const w = runRules(warn, p, value, inst, false, token.signal);
				if (typeof w === "string") warnings.push({
					path: p,
					message: w
				});
			}
		}
		for (const v of def.validate ?? []) {
			const fields = { ...v };
			const target = v.rule === "assert" && typeof fields.path === "string" ? resolveRef(fields.path, []) : "";
			if (scope !== void 0 && !inScope(target, scope)) continue;
			if (target && !isActive(target)) continue;
			if (auto && auto.changed !== void 0 && !validatorDeps(v, []).some((d) => overlaps(d, auto.changed))) {
				const kept = modelIssues.get(target);
				if (kept !== void 0) issues.set(target, kept);
				continue;
			}
			if (auto && target && !auto.engaged(target)) continue;
			const res = runRules([v], target, getIn(values, target), {
				node: {
					kind: "scope",
					children: []
				},
				scopes: [],
				active: true,
				disabled: false,
				readOnly: false
			}, auto !== void 0, new AbortController().signal);
			if (typeof res === "string" && !issues.has(target)) issues.set(target, res);
		}
		const finish = () => {
			if (scope === void 0) modelIssues = new Map(issues);
			else {
				for (const p of Array.from(modelIssues.keys())) if (inScope(p, scope)) modelIssues.delete(p);
				for (const [p, m] of issues) modelIssues.set(p, m);
			}
			countIssues = nextCount;
			const out = new Map(issues);
			for (const list of countIssues.values()) for (const i of list) if (!out.has(i.path) && (scope === void 0 || inScope(i.path, scope))) out.set(i.path, i.message);
			return {
				issues: [...out].map(([path, message]) => ({
					path,
					message
				})),
				warnings
			};
		};
		return pending.length ? Promise.all(pending).then(finish) : finish();
	}
	/** A rule list's synchronous answer for one path; an async answer is dropped (its run aborted) and reads as none. */
	function syncAnswer(rules, path, value, inst) {
		const ctl = new AbortController();
		const out = runRules(rules, path, value, inst, false, ctl.signal);
		if (!(out instanceof Promise)) return out;
		ctl.abort();
		out.catch(() => void 0);
	}
	function relabelModel(shown, warned) {
		const values = host.values();
		const out = /* @__PURE__ */ new Map();
		const warnings = /* @__PURE__ */ new Map();
		const live = (pi) => {
			const active = pi.insts.filter((i) => i.active);
			return {
				inst: active[0] ?? pi.insts[0],
				rules: active.flatMap((i) => rulesOf(i).rules),
				warn: active.flatMap((i) => rulesOf(i).warn)
			};
		};
		const rowFlags = /* @__PURE__ */ new Map();
		for (const arrayPath of Array.from(countIssues.keys())) {
			const pi = info.get(arrayPath);
			if (!pi) continue;
			const { inst, rules } = live(pi);
			const fresh = countRowIssues(rules, arrayPath, getIn(values, arrayPath), inst);
			countIssues.set(arrayPath, fresh);
			for (const i of fresh) if (shown.has(i.path) && !rowFlags.has(i.path)) rowFlags.set(i.path, i.message);
		}
		for (const p of shown) {
			if (asyncIssues.has(p)) continue;
			const pi = info.get(p);
			if (!pi || !pi.checked || !pi.state.active || pi.state.disabled) continue;
			const value = getIn(values, p);
			let message;
			if (pi.state.required && (isEmptyValue(value) || value === false)) message = pi.requiredMessage;
			else if (pi.state.options && !isEmptyValue(value) && !isOffered(optionValues(pi.state.options), value)) message = host.messages().t("staleOption");
			else {
				const { inst, rules } = live(pi);
				message = syncAnswer(rules, p, value, inst);
			}
			if (message !== void 0) out.set(p, message);
		}
		for (const v of def.validate ?? []) {
			const fields = { ...v };
			const target = v.rule === "assert" && typeof fields.path === "string" ? resolveRef(fields.path, []) : "";
			if (!shown.has(target) || out.has(target) || asyncIssues.has(target)) continue;
			const res = syncAnswer([v], target, getIn(values, target), {
				node: {
					kind: "scope",
					children: []
				},
				scopes: [],
				active: true,
				disabled: false,
				readOnly: false
			});
			if (res !== void 0) out.set(target, res);
		}
		for (const [p, m] of rowFlags) if (!out.has(p)) out.set(p, m);
		for (const p of warned) {
			const pi = info.get(p);
			if (!pi || !pi.state.active) continue;
			const { inst, warn } = live(pi);
			if (warn.length === 0) continue;
			const w = syncAnswer(warn, p, getIn(values, p), inst);
			if (w !== void 0) warnings.set(p, w);
		}
		for (const p of Array.from(modelIssues.keys())) {
			const m = out.get(p);
			if (m !== void 0) modelIssues.set(p, m);
		}
		return {
			issues: out,
			warnings
		};
	}
	return {
		relabel: relabelModel,
		setDef(next) {
			def = next;
			compiled = compile(def, extraDerived);
			structureDirty = true;
		},
		getDef: () => def,
		addDerived(path, fn, deps, send) {
			const i = extraDerived.findIndex((d) => d.target === path);
			if (i >= 0) extraDerived.splice(i, 1);
			extraDerived.push(imperativeDerived(path, fn, deps, send));
			compiled = compile(def, extraDerived);
		},
		flush(changed, origin, opts = {}) {
			return flushAt(new Set(changed), origin, opts, 0, []);
		},
		ruleOf(path) {
			return ruleTrace.get(path);
		},
		settleDeferred(match) {
			const written = [];
			for (const p of deferredClears) {
				if (!match(p)) continue;
				deferredClears.delete(p);
				if (!inactive.has(p) || info.get(p)?.whenHidden !== "clear") continue;
				host.write(p, void 0);
				written.push(p);
			}
			return written;
		},
		takeStateChanges() {
			const out = new Set(stateChanges);
			stateChanges.clear();
			return out;
		},
		fieldPaths() {
			const out = [];
			for (const [p, i] of info) if (i.insts.some((x) => x.node.kind === "field")) out.push(p);
			return out;
		},
		nodeAt(path) {
			const inst = info.get(path)?.insts[0];
			return inst ? {
				node: inst.node,
				scopes: inst.scopes
			} : void 0;
		},
		stateOf(path) {
			const base = info.get(path)?.state ?? inheritedState(path);
			return computed.get(path)?.readOnly && !base.readOnly ? {
				...base,
				readOnly: true
			} : base;
		},
		isActive,
		isComputed: (path) => computed.has(path),
		computedPaths: () => [...computed.keys()],
		inheritPaths: () => [...info].filter(([, pi]) => pi.insts.some((i) => i.node.kind === "field" && i.node.inherit !== void 0)).map(([p]) => p),
		excludedPaths() {
			const out = [];
			for (const [p, pi] of info) if (inactive.has(p) && pi.whenHidden !== "keep-and-send") out.push(p);
			else if (pi.state.disabled && !pi.sendDisabled || pi.local) out.push(p);
			for (const [p, c] of computed) if (!c.send) out.push(p);
			return out;
		},
		validate: validateModel,
		runSteps: (steps, args) => execSteps(steps, [], void 0, args ?? {}),
		composite: (key) => composites.get(key),
		compositeKeys: () => [...composites.keys()],
		compositeValue(key) {
			const c = composites.get(key);
			return c ? evalIn(c.node.read, c.scopes, c.index) : void 0;
		},
		writeComposite(key, next) {
			const c = composites.get(key);
			if (!c) return /* @__PURE__ */ new Set();
			return execSteps(c.node.write, c.scopes, c.index, { [COMPOSITE_VALUE_ARG]: next });
		},
		evaluate: (expr, scopes) => evalIn(expr, scopes),
		hasAction: (name) => def.actions?.[name] !== void 0,
		actionSteps: (name) => def.actions?.[name] ?? [],
		rekey(remap) {
			const remapSet = (s) => {
				const out = /* @__PURE__ */ new Set();
				for (const p of s) {
					const n = remap(p);
					if (n !== null) out.add(n);
				}
				return out;
			};
			const remapMap = (m) => {
				const out = /* @__PURE__ */ new Map();
				for (const [p, v] of m) {
					const n = remap(p);
					if (n !== null) out.set(n, v);
				}
				return out;
			};
			inactive = remapSet(inactive);
			known = remapSet(known);
			info = remapMap(info);
			computed = remapMap(computed);
			lastOptions = remapMap(lastOptions);
			modelIssues = remapMap(modelIssues);
			const movedAsync = remapSet(asyncIssues);
			asyncIssues.clear();
			for (const p of movedAsync) asyncIssues.add(p);
			const nextCount = /* @__PURE__ */ new Map();
			for (const [p, list] of countIssues) {
				const np = remap(p);
				if (np === null) continue;
				const moved = list.flatMap((i) => {
					const ip = remap(i.path);
					return ip === null ? [] : [{
						path: ip,
						message: i.message
					}];
				});
				if (moved.length) nextCount.set(np, moved);
			}
			countIssues = nextCount;
			resourcePaths = remapSet(resourcePaths);
			structureDirty = true;
		},
		dispose() {
			for (const t of validationTokens.values()) t.abort();
			for (const p of resourcePaths) host.dropResource(p);
			resourcePaths.clear();
		}
	};
}
/**
* Paths whose every node is inactive — EXCEPT a path that contains an active
* descendant (a number `value` hidden while `value.from`/`value.to` are shown
* by another case): its subtree is still live, so it must not read as null.
*/
function inactivePaths(map) {
	const liveAncestors = /* @__PURE__ */ new Set();
	for (const [p, pi] of map) {
		if (!pi.insts.some((i) => i.active)) continue;
		const segs = segments(p);
		for (let i = 1; i < segs.length; i++) liveAncestors.add(segs.slice(0, i).join("."));
	}
	const out = /* @__PURE__ */ new Set();
	for (const [p, pi] of map) if (!pi.insts.some((i) => i.active) && !liveAncestors.has(p)) out.add(p);
	return out;
}
const BUILTIN_RULE_SET = /* @__PURE__ */ new Set(BUILTIN_RULES);
/** Is `rule` a built-in rule (a named validator's rule is any other string)? */
function isBuiltin(rule) {
	return BUILTIN_RULE_SET.has(rule);
}
/** A bare relative `var` (`{var: ".cover"}`) names a row field; its name without the dot. */
function relativeVarName(e) {
	if (typeof e !== "object" || e === null || Array.isArray(e) || !("var" in e)) return void 0;
	const ref = e.var;
	return typeof ref === "string" && /^\.[^.]/.test(ref) ? ref.slice(1) : void 0;
}
/** The row-relative path a `count` rule's row issues land on ("" = the row itself). */
function countRowTarget(v) {
	if (v.rowPath !== void 0) return v.rowPath.replace(/^\./, "");
	return relativeVarName(v.where) ?? "";
}
function sameState(a, b) {
	return a.active === b.active && a.required === b.required && a.disabled === b.disabled && a.readOnly === b.readOnly && deepEqual(a.options, b.options) && deepEqual(a.inherited, b.inherited);
}
//#endregion
export { MAX_EFFECT_DEPTH, STALE_OPTION_MESSAGE, arrayLimitMessage, createModelRuntime, textOf };
