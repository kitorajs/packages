import { EN_TRANSLATOR, withTranslate } from "./messages.js";
import { BUSY_STATUSES } from "./types.js";
import { deepEqual, deleteIn, getIn, normalizePath, parsePath, setIn } from "./path.js";
import { inScope, isPromise, toIssues } from "./validate.js";
import { HTTP_STATUS, SUBMIT_ERROR_CODES, SubmitError, isSubmitError } from "./submit-error.js";
import { catalogRegistry } from "./catalog/registry.js";
import { createAutosave } from "./autosave.js";
import { FormModelError } from "./model/types.js";
import { CONTEXT_DEP_PREFIX, contextKeyOf } from "./model/expr.js";
import { createModelRuntime } from "./model/runtime.js";
import { assembleNodes } from "./model/jsx.js";
//#region src/core/store.ts
/** `kind` of the `error` event emitted when a guard blocks a remove (`message` is the reason, `path` the array). */
const REMOVE_BLOCKED_EVENT_KIND = "remove-blocked";
/** Reason reported when `remove` targets a row that does not exist (an old id, an index out of range). */
const REMOVE_MISSING_REASON = "No such row";
/**
* How completely the `schema` vendor reports issues (audit H11). Canonical list.
* - `all` — every failing path in one result (Zod, ArkType, Valibot by default):
*   a path the result does not mention is valid.
* - `first` — the vendor may stop at the first failure (Valibot `abortEarly`,
*   Yup's default, many custom vendors): a silent path is UNKNOWN, so an error
*   it already has is kept unless a probe run proves it fixed.
* - `auto` (default) — `all` for {@link COLLECT_ALL_VENDORS}; `first` for any
*   other vendor until one result names two paths at once, which proves it collects.
*/
const SCHEMA_REPORTS = {
	auto: "auto",
	all: "all",
	first: "first"
};
/**
* `~standard.vendor` names whose DEFAULT mode reports every issue. A schema of
* one of these configured to abort early (Valibot `abortEarly: true`) needs
* `schemaReports: "first"` — the vendor name cannot tell.
*/
const COLLECT_ALL_VENDORS = /* @__PURE__ */ new Set([
	"zod",
	"arktype",
	"valibot"
]);
/**
* Upper bound of probe runs per validation in `first` mode (one per kept
* error). Past it the remaining errors are kept as they are: never dropped
* unproven, at the cost of possibly showing a fixed error until the next run.
*/
const MAX_ABORT_EARLY_PROBES = 16;
/** Whether a hold covers `path`: the path itself, a field below a held group, or a group around held fields. */
function holdCovers(hold, path) {
	for (const q of hold.paths()) if (q === path || path.startsWith(`${q}.`) || q.startsWith(`${path}.`)) return true;
	return false;
}
/** Where an issue came from (devtools' validation tracer). Canonical list. */
const ISSUE_SOURCES = {
	schema: "schema",
	rule: "rule",
	required: "required",
	server: "server"
};
/** What a non-`keep`, non-`omit` empty policy writes in the payload (H28). */
const EMPTY_POLICY_VALUE = {
	null: null,
	undefined: void 0,
	"empty-string": ""
};
/** Does `path` exist in `obj` (as a key, even with an `undefined` value)? */
function hasPath(obj, path) {
	const parts = parsePath(path);
	let cur = obj;
	for (const k of parts) {
		if (typeof cur !== "object" || cur === null || !(k in cur)) return false;
		cur = Reflect.get(cur, k);
	}
	return true;
}
/** H9 — a whole-schema run slower than this (ms) marks the form big: per-change runs debounce. About half a 60 fps frame. */
const SLOW_SCHEMA_MS = 8;
/** H9 — the debounce of per-change whole-schema runs on a big form (ms). */
const SCHEMA_DEBOUNCE_MS = 250;
/** The concrete prefix of `path` that `pattern` (`rows.*`, `*` = one segment) matches, or undefined. */
function matchScope(pattern, path) {
	const want = pattern.split(".");
	const have = path.split(".");
	if (have.length < want.length) return void 0;
	for (let i = 0; i < want.length; i++) if (want[i] !== "*" && want[i] !== have[i]) return void 0;
	return have.slice(0, want.length).join(".");
}
/** Internal: the abort/timeout that ended a submit, carrying the SubmitError to report. */
var SubmitAbort = class extends Error {
	error;
	constructor(error) {
		super(error.message);
		this.error = error;
	}
};
/** Default messages of the store-produced submit errors. */
const ABORTED_MESSAGE = "The submission was cancelled";
const TIMEOUT_MESSAGE = "The request timed out";
/**
* One submit's cancellation: a signal for the handler that aborts with the
* caller's signal or after `timeoutMs`, and `race(p)` that rejects with a
* {@link SubmitAbort} as soon as it does (a handler that ignores its signal
* cannot keep the form busy). `dispose()` clears the timer and listener.
*/
function abortableRun(outer, timeoutMs) {
	const ctl = new AbortController();
	let reason = null;
	const abortWith = (err) => {
		if (reason) return;
		reason = err;
		ctl.abort();
	};
	const onOuter = () => abortWith(new SubmitError({
		message: ABORTED_MESSAGE,
		code: SUBMIT_ERROR_CODES.aborted
	}));
	if (outer?.aborted) onOuter();
	else outer?.addEventListener("abort", onOuter, { once: true });
	const timer = timeoutMs === void 0 ? void 0 : setTimeout(() => abortWith(new SubmitError({
		message: TIMEOUT_MESSAGE,
		code: SUBMIT_ERROR_CODES.timeout,
		retryable: true
	})), timeoutMs);
	return {
		signal: ctl.signal,
		race(p) {
			if (reason) return Promise.reject(new SubmitAbort(reason));
			return new Promise((resolve, reject) => {
				const onAbort = () => reject(new SubmitAbort(reason ?? new SubmitError({
					message: ABORTED_MESSAGE,
					code: SUBMIT_ERROR_CODES.aborted
				})));
				ctl.signal.addEventListener("abort", onAbort, { once: true });
				p.then((v) => {
					ctl.signal.removeEventListener("abort", onAbort);
					resolve(v);
				}, (err) => {
					ctl.signal.removeEventListener("abort", onAbort);
					reject(err);
				});
			});
		},
		dispose() {
			if (timer !== void 0) clearTimeout(timer);
			outer?.removeEventListener("abort", onOuter);
		}
	};
}
/** The legacy thrown shape `{ issues: ServerIssue[], conflict? }` (pre-SubmitError), or null. */
function legacyIssues(e) {
	if (typeof e !== "object" || e === null || !("issues" in e) || !Array.isArray(e.issues)) return null;
	const issues = [];
	for (const i of e.issues) if (typeof i === "object" && i !== null && "path" in i && "message" in i && typeof i.path === "string" && typeof i.message === "string") issues.push({
		path: i.path,
		message: i.message
	});
	return {
		issues,
		conflict: "conflict" in e && e.conflict === true
	};
}
/** The state of a path with no resource registered (one object, so it is a stable snapshot). */
const NO_RESOURCE = /* @__PURE__ */ Object.freeze({ loading: false });
/** Deterministic JSON key (sorted object keys) for caching async-resource results. */
function stableKey(value) {
	return JSON.stringify(value, (_k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).toSorted().map((k) => [k, v[k]])) : v);
}
/** Number of segments in a canonical path; orders array re-keys outer-first. */
function pathDepth(canonical) {
	return canonical === "" ? 0 : canonical.split(".").length;
}
function freshRecord(value, state, origin) {
	return {
		value,
		touched: false,
		dirty: false,
		validating: false,
		registered: false,
		kind: "input",
		origin,
		active: state.active,
		required: state.required,
		disabled: state.disabled,
		readOnly: state.readOnly,
		options: state.options,
		...state.inherited === void 0 ? {} : { inherited: state.inherited }
	};
}
/** Rule state of a path in a store without a model. */
const NO_MODEL_STATE = {
	active: true,
	required: false,
	disabled: false,
	readOnly: false
};
/** Narrow an `Object.keys` string to a key of a `FieldRecord` patch, so both sides index without a cast. */
function isPatchKey(patch, k) {
	return k in patch;
}
/** The empty definition a store starts from when it has no `model` (JSX nodes fill it). */
function emptyDef() {
	return {
		version: 1,
		fields: []
	};
}
/**
* Create the React-free form store: values, field records, the model runtime
* (rules, derived values, effects), arrays with row ids, history, submit and the
* plugin/event pipeline. Every adapter (React, AutoForm, tests) drives one of these.
*
* Invariant: one store per form instance; `destroy()` releases plugins, autosave
* and listeners, and a destroyed store must not be reused.
*/
function createFormStore(config) {
	const { schema, validateOn = "change", revalidateOn = "change" } = config;
	let valSeq = 0;
	let schemaSlow = false;
	let schemaTimer;
	const schemaWait = () => {
		const d = config.schemaDebounceMs ?? "auto";
		return d === "auto" ? schemaSlow ? 250 : 0 : d;
	};
	/** The sub-schema and concrete scope for a changed path (longest matching pattern wins). */
	function scopedSchema(changed) {
		if (changed === void 0 || !config.schemaScopes) return void 0;
		let best;
		for (const [pattern, sub] of Object.entries(config.schemaScopes)) {
			const at = matchScope(pattern, changed);
			if (at !== void 0 && (!best || at.length > best.at.length)) best = {
				schema: sub,
				at
			};
		}
		return best;
	}
	const exitHolds = /* @__PURE__ */ new Set();
	const issueOrigins = /* @__PURE__ */ new Map();
	const schemaErrors = /* @__PURE__ */ new Map();
	let vendorCollects = false;
	let values = config.defaultValues;
	let baseline = config.defaultValues;
	let status = "idle";
	const records = /* @__PURE__ */ new Map();
	const listeners = /* @__PURE__ */ new Map();
	const registrations = /* @__PURE__ */ new Map();
	const meta = /* @__PURE__ */ new Map();
	const issues = /* @__PURE__ */ new Map();
	const serverOwned = /* @__PURE__ */ new Set();
	const warnings = /* @__PURE__ */ new Map();
	const sensitivePaths = /* @__PURE__ */ new Map();
	const emptyPolicies = /* @__PURE__ */ new Map();
	const lockPaths = (config.lockPaths ?? []).map(normalizePath);
	const tracked = /* @__PURE__ */ new Map();
	const pendingCount = () => [...tracked.values()].reduce((n, set) => n + set.size, 0);
	const workFailures = /* @__PURE__ */ new Map();
	/** Wait until no tracked work is in flight (work started while waiting is waited for too). */
	async function settleTracked() {
		while (tracked.size > 0) await Promise.allSettled([...tracked.values()].flatMap((set) => [...set]));
	}
	const REDACTED = "[REDACTED]";
	const isEmptyValue = (v) => v == null || v === "" || Array.isArray(v) && v.length === 0 || typeof v === "number" && Number.isNaN(v);
	/** Empty for the required rule: an empty value, or `false` (an unchecked required checkbox must be checked). */
	const isRequiredEmpty = (v) => isEmptyValue(v) || v === false;
	const derivedRegs = /* @__PURE__ */ new Map();
	const arrayIds = /* @__PURE__ */ new Map();
	const resources = /* @__PURE__ */ new Map();
	const removeGuards = /* @__PURE__ */ new Map();
	let idCounter = 0;
	let runtime = null;
	const registry = config.registry ?? catalogRegistry();
	let messagesInput = config.messages;
	let translateInput = config.translate;
	let translator = withTranslate(messagesInput ?? EN_TRANSLATOR, translateInput);
	const messagesListeners = /* @__PURE__ */ new Set();
	const warnedNoDeps = /* @__PURE__ */ new Set();
	let modelWarned = /* @__PURE__ */ new Set();
	let batching = null;
	let appContext = config.context ?? {};
	const ensureRuntime = () => {
		if (!runtime) runtime = createModelRuntime(config.model ?? emptyDef(), runtimeHost(), registry, config.loaders ?? {});
		return runtime;
	};
	const stateOf = (canonical) => runtime?.stateOf(canonical) ?? NO_MODEL_STATE;
	const jsxRegs = /* @__PURE__ */ new Map();
	let jsxSeq = 0;
	let jsxDirty = false;
	let jsxScheduled = false;
	function markJsxDirty() {
		jsxDirty = true;
		if (jsxScheduled) return;
		jsxScheduled = true;
		queueMicrotask(() => {
			jsxScheduled = false;
			syncModelImpl();
		});
	}
	function syncModelImpl() {
		if (!jsxDirty) return;
		jsxDirty = false;
		const rt = ensureRuntime();
		const base = config.model ?? emptyDef();
		const jsx = assembleNodes(jsxRegs.values());
		const next = {
			...base,
			fields: [...base.fields, ...jsx.fields]
		};
		if (Object.keys(jsx.templates).length > 0) next.templates = {
			...jsx.templates,
			...base.templates
		};
		if (deepEqual(rt.getDef(), next)) return;
		const before = rt.fieldPaths();
		rt.setDef(next);
		const toNotify = applyChange([""], "programmatic", { effects: false });
		const after = new Set(rt.fieldPaths());
		for (const p of before) {
			if (after.has(p) || !issues.has(p) || serverOwned.has(p)) continue;
			issues.delete(p);
			patchRecord(p, { error: void 0 });
		}
		for (const p of toNotify) notify(p);
		if (toNotify.size) emitEvent({
			type: "change",
			origin: "programmatic",
			meta: {
				origin: "programmatic",
				model: true
			}
		});
	}
	let submitResult;
	let submitError;
	/** Epoch ms before which `submit()` refuses (a 429's Retry-After); 0 = no cooldown. */
	let cooldownUntil = 0;
	let warnedLegacyThrow = false;
	let currentStep;
	let mountValidated = false;
	let lastPath;
	const nextId = () => `r${idCounter++}`;
	const undoStack = [];
	const redoStack = [];
	let lastHistoryPath = null;
	const HISTORY_CAP = 100;
	function recordHistory(path) {
		if (path !== null && lastHistoryPath === path && undoStack.length > 0) return;
		undoStack.push(snapshotHistory());
		if (undoStack.length > HISTORY_CAP) undoStack.shift();
		redoStack.length = 0;
		lastHistoryPath = path;
	}
	function clearHistory() {
		undoStack.length = 0;
		redoStack.length = 0;
		lastHistoryPath = null;
	}
	function snapshotHistory() {
		return {
			values,
			ids: new Map(Array.from(arrayIds, ([p, ids]) => [p, ids.slice()]))
		};
	}
	function restoreSnapshot(next, kind) {
		values = next.values;
		lastHistoryPath = null;
		const targets = Array.from(next.ids.keys()).toSorted((a, b) => pathDepth(a) - pathDepth(b));
		for (const p of targets) {
			const target = next.ids.get(p) ?? [];
			const current = arrayIds.get(p);
			if (current) rekeyArray(p, current, target);
			arrayIds.set(p, target.slice());
		}
		for (const p of Array.from(arrayIds.keys())) if (!next.ids.has(p)) arrayIds.delete(p);
		const toNotify = applyChange([""], "programmatic", { effects: false });
		toNotify.add("");
		for (const p of toNotify) notify(p);
		emitEvent({
			type: "change",
			origin: "programmatic",
			meta: {
				origin: "programmatic",
				history: kind
			}
		});
	}
	const plugins = config.plugins ?? [];
	const capabilities = {};
	for (const p of plugins) if (p.provides) Object.assign(capabilities, p.provides);
	const teardowns = [];
	const eventListeners = /* @__PURE__ */ new Set();
	function logPluginError(name, e) {
		console.error(`[form-core] plugin "${name}" hook threw:`, e);
	}
	function safe(name, fn) {
		try {
			fn();
		} catch (e) {
			logPluginError(name, e);
		}
	}
	/** Stamp and dispatch one event to listeners and plugins. */
	function emitEvent(input) {
		const e = {
			...input,
			ts: Date.now()
		};
		const snapshot = Array.from(eventListeners);
		for (const l of snapshot) safe("onEvent-listener", () => l(e));
		for (const p of plugins) if (p.onEvent) safe(p.name, () => p.onEvent?.(e));
	}
	function dispatchChange(path, value, origin) {
		for (const p of plugins) if (p.onChange) safe(p.name, () => p.onChange?.(path, value, origin));
	}
	function dispatchValidate(result) {
		for (const p of plugins) if (p.onValidate) safe(p.name, () => p.onValidate?.(result));
	}
	/** The record-load state machine; `loadController` is the load that owns the form. */
	let loadState = { status: "idle" };
	let loadController;
	let lastLoader;
	function setLoad(next) {
		loadState = next;
		emitEvent({
			type: "load",
			status: next.status
		});
	}
	function setStatus(s) {
		if (status === s) return;
		status = s;
		for (const p of plugins) if (p.onStatus) safe(p.name, () => p.onStatus?.(s));
		emitEvent({
			type: "status",
			status: s,
			meta: { status: s }
		});
	}
	function chainTransform(hook, x) {
		let v = x;
		for (const p of plugins) {
			const fn = p[hook];
			if (fn) safe(p.name, () => v = fn.call(p, v));
		}
		return v;
	}
	function notify(canonical) {
		const set = listeners.get(canonical);
		if (!set) return;
		const snapshot = Array.from(set);
		for (const l of snapshot) l();
	}
	function recordFor(canonical) {
		let rec = records.get(canonical);
		if (!rec) {
			rec = freshRecord(getIn(values, canonical), stateOf(canonical));
			const standing = issues.get(canonical);
			if (standing !== void 0) rec = {
				...rec,
				error: standing
			};
			records.set(canonical, rec);
		}
		return rec;
	}
	/** Is the value at `path` different from baseline? Derived fields are never dirty. */
	function isDirtyAt(canonical, value) {
		if (derivedRegs.has(canonical) || runtime?.isComputed(canonical)) return false;
		return !deepEqual(value, getIn(baseline, canonical));
	}
	function patchRecord(canonical, patch, doNotify = true) {
		const base = recordFor(canonical);
		if (!Object.keys(patch).some((k) => isPatchKey(patch, k) && !Object.is(base[k], patch[k]))) return;
		records.set(canonical, {
			...base,
			...patch
		});
		if (doNotify) notify(canonical);
	}
	/**
	* Recompute every derived value until nothing changes.
	*
	* Why a fixpoint: derived fns declare no dependencies, so registration order
	* is the only order we have, and a derived that reads a LATER-registered
	* derived would otherwise see last round's value. Each pass settles at least
	* one more level of any acyclic chain, so `size + 1` passes always suffice;
	* still changing after that means a cycle, which is reported rather than
	* looped. Change is `deepEqual`, so a fn that returns a fresh-but-equal object
	* keeps the old reference (stable for subscribers, and cannot loop).
	* A derived value registered with `deps` uses the model's dependency graph instead.
	*/
	function recomputeDerived() {
		if (derivedRegs.size === 0) return;
		const maxPasses = derivedRegs.size + 1;
		for (let pass = 0; pass < maxPasses; pass++) {
			let changed = false;
			for (const [p, d] of derivedRegs) {
				const computed = d.fn(values);
				if (!deepEqual(getIn(values, p), computed)) {
					values = setIn(values, p, computed);
					changed = true;
				}
			}
			if (!changed) return;
		}
		console.error(`[form-core] derived values did not settle after ${maxPasses} passes; check for a cycle among: ${Array.from(derivedRegs.keys()).join(", ")}`);
	}
	/**
	* Settle everything that follows from writes at `changed` (`""` = anything):
	* the model flush (activity, derived graph, options, effects), the
	* legacy fixpoint derived values, then refresh every record whose value or
	* rule state changed (ref-stability: a record reference changes only when a member
	* does). Returns the paths to notify; the caller notifies.
	*
	* `origin` tags changed records (undefined = leave the tag); the model sees
	* `origin ?? "user"`, which gates effects and stale-option clearing.
	*/
	/** The paths the last `applyChange` flush wrote (effects, derived values, hidden-field clears). */
	let lastFlushWrote = /* @__PURE__ */ new Set();
	function applyChange(changed, origin, flow) {
		lastFlushWrote = runtime ? runtime.flush(changed, origin ?? "user", {
			transitions: true,
			...flow
		}) : /* @__PURE__ */ new Set();
		recomputeDerived();
		const toNotify = /* @__PURE__ */ new Set();
		for (const [p, rec] of records) {
			const nv = getIn(values, p);
			if (!Object.is(rec.value, nv)) {
				const next = {
					...rec,
					value: nv,
					dirty: isDirtyAt(p, nv)
				};
				if (origin) next.origin = origin;
				records.set(p, next);
				toNotify.add(p);
			}
		}
		if (runtime) {
			const changed = runtime.takeStateChanges();
			const affected = new Set(changed);
			if (changed.size > 0) for (const r of records.keys()) {
				if (affected.has(r)) continue;
				for (const p of changed) if (r.startsWith(`${p}.`)) affected.add(r);
			}
			for (const p of affected) {
				const rec = records.get(p);
				if (!rec) continue;
				const st = runtime.stateOf(p);
				if (rec.active === st.active && rec.required === st.required && rec.disabled === st.disabled && rec.readOnly === st.readOnly && rec.options === st.options && rec.inherited === st.inherited) continue;
				records.set(p, {
					...rec,
					active: st.active,
					required: st.required,
					disabled: st.disabled,
					readOnly: st.readOnly,
					options: st.options,
					inherited: st.inherited
				});
				toNotify.add(p);
			}
		}
		checkResources(origin ?? "user");
		return toNotify;
	}
	/** The runtime's window onto this store (see {@link RuntimeHost}). */
	function runtimeHost() {
		return {
			isExitHeld: (path) => [...exitHolds].some((h) => (h.when === void 0 || h.when()) && holdCovers(h, path)),
			setValidating: (path, on) => patchRecord(path, { validating: on }),
			values: () => values,
			write: (path, value) => {
				values = setIn(values, path, value);
			},
			baselineValue: (path) => getIn(baseline, path),
			reportError: (err) => {
				console.error(`[form-core] ${err.message}`);
				emitEvent({
					type: "error",
					kind: err.kind,
					chain: err.chain,
					message: err.message,
					meta: {
						kind: err.kind,
						chain: err.chain,
						message: err.message
					}
				});
			},
			validate: (scope) => void runValidate(scope),
			ensureResource: (path, deps, loader, opts) => {
				if (resources.has(path)) return;
				resources.set(path, {
					deps,
					loader,
					gated: true,
					stateOnly: opts?.stateOnly,
					state: { loading: false },
					seq: 0,
					lastDepKey: stableKey(depValues(deps)),
					cache: /* @__PURE__ */ new Map()
				});
				runResource(path);
			},
			dropResource: (path) => {
				resources.get(path)?.controller?.abort();
				resources.delete(path);
			},
			reloadResource: (path) => runResource(path),
			setSensitive: (path, sens) => {
				sensitivePaths.set(path, sens);
			},
			setEmptyPolicy: (path, policy) => {
				emptyPolicies.set(path, policy);
			},
			messages: () => translator,
			context: () => appContext
		};
	}
	/**
	* One resource dependency's current value: a form path, or an app-context key
	* named with the dependency prefix (`$ctx.propertyId`, gap C) — the same
	* spelling conditions use, so a resource can be keyed by app state.
	*/
	function depValue(dep) {
		const ctxKey = contextKeyOf(dep);
		return ctxKey === void 0 ? getIn(values, dep) : getIn(appContext, ctxKey);
	}
	function depValues(deps) {
		if (deps.length === 1) return depValue(deps[0]);
		return Object.fromEntries(deps.map((d) => [d, depValue(d)]));
	}
	/**
	* Re-run any resource whose dependency values changed since its last run.
	* Legacy resources clear the stale selection on every dep change; model
	* resources (`gated`) only on a user change, so a prefill of country + state
	* keeps the loaded state (onStale, gated by origin).
	*/
	function checkResources(origin) {
		for (const [path, entry] of resources) {
			const key = stableKey(depValues(entry.deps));
			if (key !== entry.lastDepKey) {
				entry.lastDepKey = key;
				if (!entry.stateOnly && getIn(values, path) !== void 0 && (!entry.gated || origin === "user")) {
					values = setIn(values, path, void 0);
					patchRecord(path, { value: void 0 }, false);
				}
				runResource(path);
			}
		}
	}
	function runResource(path, query) {
		const entry = resources.get(path);
		if (!entry) return;
		const parent = depValues(entry.deps);
		const cacheKey = stableKey({
			parent,
			query
		});
		const seq = ++entry.seq;
		entry.controller?.abort();
		const cached = entry.cache.get(cacheKey);
		if (cached) {
			entry.state = {
				loading: false,
				options: cached.options,
				value: cached.value
			};
			entry.atStart ??= entry.state;
			if (cached.value !== void 0 && !entry.stateOnly) {
				values = setIn(values, path, cached.value);
				patchRecord(path, { value: cached.value }, false);
			}
			notify(path);
			return;
		}
		const controller = new AbortController();
		entry.controller = controller;
		entry.state = {
			...entry.state,
			loading: true,
			error: void 0
		};
		entry.atStart ??= entry.state;
		patchRecord(path, { validating: true }, false);
		notify(path);
		entry.loader(parent, {
			signal: controller.signal,
			query
		}).then((res) => {
			if (entry.seq !== seq || controller.signal.aborted) return;
			if (runtime && !runtime.isActive(path)) {
				entry.state = { loading: false };
				patchRecord(path, { validating: false }, false);
				notify(path);
				return;
			}
			entry.cache.set(cacheKey, {
				options: res.options,
				value: res.value
			});
			entry.state = {
				loading: false,
				options: res.options,
				value: res.value
			};
			if (res.value !== void 0 && !entry.stateOnly) values = setIn(values, path, res.value);
			patchRecord(path, {
				validating: false,
				value: getIn(values, path)
			}, false);
			notify(path);
		}, (err) => {
			if (entry.seq !== seq) return;
			entry.state = {
				loading: false,
				error: String(err?.message ?? err)
			};
			patchRecord(path, { validating: false }, false);
			notify(path);
		});
	}
	/**
	* `setMessages`: give every shown client issue and model warning its text in the new language, without changing
	* which paths show one. Server issues, schema issues (the vendor's or the author's words) and issues an async rule
	* produced keep their text. The model's requiredness texts are re-walked first.
	*/
	function relabelIssues() {
		const next = /* @__PURE__ */ new Map();
		const nextWarnings = /* @__PURE__ */ new Map();
		if (runtime) {
			for (const p of applyChange([""], "programmatic", { effects: false })) notify(p);
			const shown = /* @__PURE__ */ new Set();
			for (const p of issues.keys()) {
				if (serverOwned.has(p) || issueOrigins.get(p)?.source === ISSUE_SOURCES.schema) continue;
				if (records.get(p)?.validating) continue;
				shown.add(p);
			}
			const fresh = runtime.relabel(shown, new Set(modelWarned));
			for (const [p, m] of fresh.issues) next.set(p, m);
			for (const [p, m] of fresh.warnings) nextWarnings.set(p, m);
		}
		for (const p of issues.keys()) {
			if (next.has(p) || serverOwned.has(p) || issueOrigins.get(p)?.source !== ISSUE_SOURCES.required) continue;
			if (meta.get(p)?.required === true) next.set(p, translator.t("required"));
		}
		for (const [p, m] of next) {
			if (!issues.has(p) || issues.get(p) === m) continue;
			issues.set(p, m);
			if (p === "") notify("");
			else patchRecord(p, { error: m });
		}
		for (const [p, m] of nextWarnings) {
			if (!modelWarned.has(p) || warnings.get(p) === m) continue;
			warnings.set(p, m);
			patchRecord(p, { warning: m });
		}
	}
	function reconcileIssues(next, scope) {
		const newByPath = /* @__PURE__ */ new Map();
		for (const i of next) if (!newByPath.has(i.path)) newByPath.set(i.path, i.message);
		const affected = /* @__PURE__ */ new Set();
		for (const p of issues.keys()) if (scope == null || inScope(p, scope)) affected.add(p);
		for (const p of newByPath.keys()) affected.add(p);
		for (const p of affected) {
			if (serverOwned.has(p)) continue;
			const nextMsg = newByPath.get(p);
			if (nextMsg === issues.get(p)) continue;
			if (nextMsg == null) issues.delete(p);
			else issues.set(p, nextMsg);
			if (p === "") notify("");
			else patchRecord(p, { error: nextMsg });
		}
	}
	/**
	* Required-rule issues for REGISTERED fields in `scope`. A hidden
	* (unmounted) field has no registration, so it can never block.
	*
	* `auto` = a change/blur-triggered run. It checks only fields the user has
	* engaged with — touched, dirty, already errored, or at/under the path just
	* edited (`auto.changed`) — so the first keystroke does not flag every empty
	* required field on the form. Explicit `validate()` and `submit()` check all.
	*/
	function requiredIssues(scope, auto) {
		const out = [];
		for (const [p, regs] of registrations) {
			if (regs.size === 0) continue;
			const rule = meta.get(p)?.required;
			if (!rule) continue;
			if (scope != null && !inScope(p, scope)) continue;
			if (auto) {
				const rec = records.get(p);
				if (!(rec?.touched || rec?.dirty || issues.has(p) || auto.changed != null && inScope(p, auto.changed))) continue;
			}
			if (isRequiredEmpty(getIn(values, p))) out.push({
				path: p,
				message: typeof rule === "string" ? rule : translator.t("required")
			});
		}
		return out;
	}
	function hasRequiredRules() {
		for (const m of meta.values()) if (m.required) return true;
		return false;
	}
	/** Schema-sourced issues standing now, except those under `outside` (re-checked by this run). */
	function standingSchemaIssues(outside) {
		const out = [];
		for (const [path, message] of issues) {
			if (issueOrigins.get(path)?.source !== ISSUE_SOURCES.schema) continue;
			if (outside !== void 0 && inScope(path, outside)) continue;
			out.push({
				path,
				message
			});
		}
		return out;
	}
	/**
	* The schema part of one run (H9): a per-change run uses the changed path's
	* sub-schema when one is configured (its subtree re-checked, every other
	* schema issue kept), keeps the standing schema issues while the whole run is
	* debounced, else runs the whole schema — timed: a slow run turns on the
	* `"auto"` debounce.
	*/
	function schemaFor(s, scope, auto) {
		if (auto && scope === void 0) {
			const sub = scopedSchema(auto.changed);
			if (sub) {
				const reroot = (found) => {
					const out = found.map((i) => ({
						...i,
						path: i.path === "" ? sub.at : `${sub.at}.${i.path}`
					}));
					for (const path of schemaErrors.keys()) if (inScope(path, sub.at)) schemaErrors.delete(path);
					for (const i of out) schemaErrors.set(i.path, {
						message: i.message,
						values
					});
					return [...out, ...standingSchemaIssues(sub.at)];
				};
				const found = callSchema(sub.schema, getIn(values, sub.at));
				return isPromise(found) ? found.then(reroot) : reroot(found);
			}
			const wait = schemaWait();
			if (wait > 0) {
				clearTimeout(schemaTimer);
				const changed = auto.changed;
				schemaTimer = setTimeout(() => void runValidate(void 0, {
					changed,
					wholeSchema: true
				}), wait);
				return standingSchemaIssues();
			}
		}
		const started = typeof performance === "undefined" ? 0 : performance.now();
		const pass = schemaPass(s, scope);
		if (!isPromise(pass) && typeof performance !== "undefined" && performance.now() - started > 8) schemaSlow = true;
		return pass;
	}
	async function runValidate(scope, auto) {
		const seq = ++valSeq;
		const required = requiredIssues(scope, auto);
		let modelIssues = [];
		if (runtime) {
			const engaged = (p) => {
				const rec = records.get(p);
				return !!(rec?.touched || rec?.dirty || issues.has(p) || auto?.changed != null && inScope(p, auto.changed));
			};
			const out = runtime.validate(scope, auto ? {
				changed: auto.changed,
				engaged
			} : void 0);
			const res = isPromise(out) ? await out : out;
			modelIssues = res.issues;
			if (seq === valSeq) applyModelWarnings(res.warnings, scope);
		}
		let schemaIssues = [];
		if (schema) {
			const pass = auto?.wholeSchema ? schemaPass(schema, scope) : schemaFor(schema, scope, auto);
			const all = isPromise(pass) ? await pass : pass;
			schemaIssues = scope == null ? all : all.filter((i) => inScope(i.path, scope));
			if (runtime) schemaIssues = schemaIssues.filter((i) => i.path === "" || runtime?.isActive(i.path));
		}
		const taken = new Set(schemaIssues.map((i) => i.path));
		const merged = [...schemaIssues];
		for (const i of [...modelIssues, ...required]) {
			if (taken.has(i.path)) continue;
			taken.add(i.path);
			merged.push(i);
		}
		const result = {
			valid: merged.length === 0,
			issues: merged
		};
		if (seq === valSeq) {
			const fromSchema = new Set(schemaIssues.map((i) => i.path));
			const fromRequired = new Set(required.map((i) => i.path));
			for (const i of merged) if (fromSchema.has(i.path)) issueOrigins.set(i.path, { source: ISSUE_SOURCES.schema });
			else if (fromRequired.has(i.path)) issueOrigins.set(i.path, { source: ISSUE_SOURCES.required });
			else {
				const rule = runtime?.ruleOf(i.path);
				issueOrigins.set(i.path, rule === "required" ? { source: ISSUE_SOURCES.required } : {
					source: ISSUE_SOURCES.rule,
					rule
				});
			}
			reconcileIssues(merged, scope);
			dispatchValidate(result);
			emitEvent({
				type: "validate",
				path: scope,
				scope,
				valid: result.valid
			});
		}
		return result;
	}
	/** One schema call: the vendor's issues in canonical form. Synchronous when the vendor is (errors then land inside the `setValue` that caused them). */
	function callSchema(s, v) {
		const opts = config.schemaLibraryOptions;
		const out = opts ? s["~standard"].validate(v, { libraryOptions: opts }) : s["~standard"].validate(v);
		return isPromise(out) ? out.then((res) => res.issues ? toIssues(res.issues) : []) : out.issues ? toIssues(out.issues) : [];
	}
	/** Whether a result's silence about a path proves that path valid (see {@link SCHEMA_REPORTS}). */
	function schemaReportsAll(s) {
		const mode = config.schemaReports ?? SCHEMA_REPORTS.auto;
		if (mode === SCHEMA_REPORTS.all) return true;
		if (mode === SCHEMA_REPORTS.first) return false;
		return vendorCollects || COLLECT_ALL_VENDORS.has(s["~standard"].vendor);
	}
	/**
	* Run the schema and decide every schema error in `scope` (H11).
	*
	* A result with no issues, or from a vendor that reports all of them, is
	* conclusive: what it names is wrong, everything else is right. Otherwise
	* (an abort-early result) a path it does not name is unknown, and an error
	* that path already has is re-checked by a PROBE: the current values with
	* each reported path put back to its value in the run that found the kept
	* error. That run reached the kept path, so every path the vendor checks
	* before it passed with those values; with them restored the vendor reaches
	* the kept path again and either names it (keep, fresh message) or does not
	* (it is fixed: clear). Assumes the vendor walks a fixed order, which is what
	* abort-early means. Other fields' errors are never dropped unproven.
	* Synchronous end to end when the vendor is.
	*/
	function schemaPass(s, scope) {
		const now = values;
		const first = callSchema(s, now);
		return isPromise(first) ? first.then((found) => decideSchema(s, scope, now, found)) : decideSchema(s, scope, now, first);
	}
	/** The second half of {@link schemaPass}: probe kept errors when the result is not conclusive, then record. */
	function decideSchema(s, scope, now, found) {
		if (new Set(found.map((i) => i.path)).size >= 2) vendorCollects = true;
		const inRun = (p) => scope == null || inScope(p, scope);
		const named = new Set(found.map((i) => i.path));
		const record = (out) => {
			for (const i of found) schemaErrors.set(i.path, {
				message: i.message,
				values: now
			});
			for (const i of out) if (!named.has(i.path)) schemaErrors.set(i.path, {
				message: i.message,
				values: schemaErrors.get(i.path)?.values ?? now
			});
			return out;
		};
		if (found.length === 0 || schemaReportsAll(s)) {
			for (const path of schemaErrors.keys()) if (inRun(path) && !named.has(path)) schemaErrors.delete(path);
			return record([...found]);
		}
		const kept = [...schemaErrors].filter(([path]) => !named.has(path) && inRun(path));
		const probed = kept.slice(0, 16);
		const unprobed = kept.slice(16).map(([path, k]) => ({
			path,
			message: k.message
		}));
		const runs = probed.map(([, k]) => {
			let probe = now;
			for (const f of found) if (f.path !== "") probe = setIn(probe, f.path, getIn(k.values, f.path));
			return callSchema(s, probe);
		});
		const settle = (results) => {
			const out = [...found, ...unprobed];
			probed.forEach(([path], i) => {
				const again = results[i]?.find((x) => x.path === path);
				if (again) out.push(again);
				else schemaErrors.delete(path);
			});
			return record(out);
		};
		const sync = runs.filter((r) => !isPromise(r));
		return sync.length === runs.length ? settle(sync) : Promise.all(runs).then(settle);
	}
	function applyServerErrors(serverIssues) {
		for (const si of serverIssues) {
			const canonical = normalizePath(si.path);
			issues.set(canonical, si.message);
			serverOwned.add(canonical);
			if (canonical === "") notify("");
			else patchRecord(canonical, { error: si.message });
		}
		emitEvent({
			type: "errors",
			paths: serverIssues.map((i) => normalizePath(i.path)),
			meta: { source: "server" }
		});
	}
	/** Clear server-owned issues at `scope` and below it (`null` = all). Returns whether any cleared. */
	function clearServerErrors(scope) {
		let cleared = false;
		for (const p of Array.from(serverOwned)) {
			if (scope !== null && !inScope(p, scope)) continue;
			serverOwned.delete(p);
			issues.delete(p);
			cleared = true;
			if (p === "") notify("");
			else patchRecord(p, { error: void 0 });
		}
		return cleared;
	}
	function currentIssues() {
		return [...issues].map(([path, message]) => ({
			path,
			message
		}));
	}
	/**
	* Classify what a submit handler threw. Three shapes:
	* - a {@link SubmitError} (instance or its JSON) → its fields become server issues; handled
	* - the legacy `{ issues: ServerIssue[], conflict? }` → mapped the same way, with a one-time deprecation warning; handled
	* - anything else → wrapped as a SubmitError (`code: "unknown"`, the error's message) and rethrown,
	*   except an abort/timeout from {@link abortableRun}, which is handled
	*/
	function toSubmitFailure(e) {
		if (e instanceof SubmitAbort) return {
			error: e.error,
			issues: [],
			handled: true
		};
		if (isSubmitError(e)) {
			const error = SubmitError.from(e);
			return {
				error,
				issues: Object.entries(error.fields).map(([path, message]) => ({
					path,
					message
				})),
				handled: true
			};
		}
		const legacy = legacyIssues(e);
		if (legacy) {
			if (!warnedLegacyThrow) {
				warnedLegacyThrow = true;
				console.warn("[form-core] `throw { issues }` from a submit handler is deprecated; throw `new SubmitError({ fields })` instead");
			}
			return {
				error: new SubmitError({ conflict: legacy.conflict }),
				issues: legacy.issues,
				handled: true
			};
		}
		const message = e instanceof Error ? e.message : String(e);
		return {
			error: new SubmitError({
				message,
				code: SUBMIT_ERROR_CODES.unknown
			}, { cause: e }),
			issues: [],
			handled: false
		};
	}
	/** Replace the model-owned warnings in `scope` (manual `setWarnings` entries are left alone). */
	function applyModelWarnings(list, scope) {
		const next = new Map(list.map((i) => [i.path, i.message]));
		for (const p of Array.from(modelWarned)) {
			if (scope != null && !inScope(p, scope)) continue;
			if (next.has(p)) continue;
			modelWarned.delete(p);
			warnings.delete(p);
			patchRecord(p, { warning: void 0 });
		}
		for (const [p, m] of next) {
			modelWarned.add(p);
			warnings.set(p, m);
			patchRecord(p, { warning: m });
		}
	}
	function maybeAutoValidate(wasErrored, changed) {
		if (!schema && !hasRequiredRules() && !runtime) return;
		if ((wasErrored ? revalidateOn : validateOn) === "change") runValidate(void 0, { changed });
	}
	function ensureIds(canonical) {
		const arr = getIn(values, canonical);
		const len = Array.isArray(arr) ? arr.length : 0;
		let ids = arrayIds.get(canonical);
		if (!ids) {
			ids = Array.from({ length: len }, () => nextId());
			arrayIds.set(canonical, ids);
		}
		while (ids.length < len) ids.push(nextId());
		while (ids.length > len) ids.pop();
		return ids;
	}
	const readArray = (canonical) => {
		const arr = getIn(values, canonical);
		return Array.isArray(arr) ? arr.slice() : [];
	};
	/**
	* Move every path-keyed piece of field state under `arrayPath` from the old
	* row order (`oldIds`) to the new one (`newIds`).
	*
	* Why: public field paths are index paths (`items.2.qty`) but field state
	* belongs to the ROW. Without this, errors/touched/registrations stay at the
	* old index after remove/move and land on the wrong row or an orphan index.
	*
	* Invariant: a key for a row that survives moves to that row's new index; a
	* key for a removed row (or an index past the old length, i.e. no row at
	* all) is dropped; keys outside `arrayPath.<n>` are untouched. Covers every
	* path-keyed map. Derived registrations are NOT re-keyed: their compute fns
	* are index closures.
	*/
	function rekeyArray(arrayPath, oldIds, newIds) {
		const newIndexById = new Map(newIds.map((id, i) => [id, i]));
		const indexMap = oldIds.map((id) => newIndexById.get(id) ?? -1);
		if (indexMap.every((n, i) => n === i)) return;
		const prefix = `${arrayPath}.`;
		/** New path for `p`; `p` itself when outside this array; `null` when its row is gone. */
		const remap = (p) => {
			if (!p.startsWith(prefix)) return p;
			const rest = p.slice(prefix.length);
			const dot = rest.indexOf(".");
			const head = dot === -1 ? rest : rest.slice(0, dot);
			if (!/^\d+$/.test(head)) return p;
			const oldIndex = Number(head);
			const ni = oldIndex < indexMap.length ? indexMap[oldIndex] : -1;
			if (ni < 0) return null;
			return dot === -1 ? `${prefix}${ni}` : `${prefix}${ni}${rest.slice(dot)}`;
		};
		const moved = /* @__PURE__ */ new Set();
		function remapKeys(m, onDrop) {
			const entries = Array.from(m);
			m.clear();
			for (const [k, v] of entries) {
				const nk = remap(k);
				if (nk === null) {
					onDrop?.(v);
					moved.add(k);
					continue;
				}
				if (nk !== k) {
					moved.add(k);
					moved.add(nk);
				}
				m.set(nk, v);
			}
		}
		remapKeys(records);
		remapKeys(issues);
		const owned = Array.from(serverOwned);
		serverOwned.clear();
		for (const p of owned) {
			const np = remap(p);
			if (np !== null) serverOwned.add(np);
		}
		remapKeys(warnings);
		remapKeys(meta);
		remapKeys(sensitivePaths);
		remapKeys(emptyPolicies);
		remapKeys(arrayIds);
		remapKeys(registrations, (set) => {
			for (const h of set) h.path = null;
		});
		for (const [p, set] of registrations) for (const h of set) h.path = p;
		remapKeys(resources, (entry) => entry.controller?.abort());
		for (const entry of resources.values()) entry.deps = entry.deps.map((d) => remap(d) ?? d);
		modelWarned = new Set(Array.from(modelWarned, (p) => remap(p)).filter((p) => p !== null));
		runtime?.rekey(remap);
		for (const [p, rec] of records) {
			if (!moved.has(p)) continue;
			const d = isDirtyAt(p, rec.value);
			if (rec.dirty !== d) records.set(p, {
				...rec,
				dirty: d
			});
		}
		for (const p of moved) notify(p);
	}
	/**
	* Apply one structural array mutation. `oldIds`/`newIds` are the row ids
	* before and after; the history step is recorded BEFORE ids or values change
	* so undo restores the pre-mutation row identity.
	*/
	function commitArray(canonical, nextArr, oldIds, newIds) {
		if (!batching) recordHistory(null);
		values = setIn(values, canonical, nextArr);
		arrayIds.set(canonical, newIds);
		rekeyArray(canonical, oldIds, newIds);
		const toNotify = applyChange([canonical]);
		toNotify.add(canonical);
		for (const p of toNotify) notify(p);
		dispatchChange(canonical, nextArr, "user");
		emitEvent({
			type: "change",
			path: canonical,
			origin: "user",
			array: true,
			meta: {
				origin: "user",
				array: true
			}
		});
		maybeAutoValidate(false, canonical);
	}
	/** Run `mutate` on copies of the array and its row-id list, then commit both together. */
	function mutateArray(canonical, mutate) {
		const arr = readArray(canonical);
		const oldIds = ensureIds(canonical).slice();
		const ids = oldIds.slice();
		mutate(arr, ids);
		commitArray(canonical, arr, oldIds, ids);
	}
	/** Current index of `target` in the array at `canonical` (`-1` = unknown id or out of range). */
	function targetIndex(canonical, target) {
		const ids = ensureIds(canonical);
		if (typeof target === "number") return target >= 0 && target < ids.length ? target : -1;
		return ids.indexOf(target);
	}
	/** Shallow-merge `patch` into an object row; a non-object row is replaced by the patch. */
	function mergeRow(row, patch) {
		return typeof row === "object" && row !== null && !Array.isArray(row) ? {
			...row,
			...patch
		} : { ...patch };
	}
	/**
	* The untyped array API. `FormStore.array` narrows it to the element type of
	* `T` at the path — the store's value tree is `T`, so a row read from it is
	* that element type (the one typing boundary of arrays).
	*/
	function makeArrayApi(canonical) {
		return {
			rows: () => {
				const arr = readArray(canonical);
				return ensureIds(canonical).map((id, index) => ({
					id,
					index,
					value: arr[index]
				}));
			},
			idToIndex: (id) => ensureIds(canonical).findIndex((x) => x === id),
			append(value) {
				const id = nextId();
				mutateArray(canonical, (arr, ids) => {
					arr.push(value);
					ids.push(id);
				});
				return id;
			},
			insert(index, value) {
				const id = nextId();
				mutateArray(canonical, (arr, ids) => {
					const at = Math.max(0, Math.min(index, arr.length));
					arr.splice(at, 0, value);
					ids.splice(at, 0, id);
				});
				return id;
			},
			remove(target) {
				const index = targetIndex(canonical, target);
				if (index < 0) return {
					removed: false,
					reason: REMOVE_MISSING_REASON
				};
				const id = ensureIds(canonical)[index];
				const removeNow = () => {
					const at = ensureIds(canonical).indexOf(id);
					if (at < 0) return;
					mutateArray(canonical, (arr, ids) => {
						arr.splice(at, 1);
						ids.splice(at, 1);
					});
				};
				const guards = removeGuards.get(canonical);
				if (!guards || guards.size === 0) {
					removeNow();
					return { removed: true };
				}
				const req = {
					array: canonical,
					index,
					id,
					row: readArray(canonical)[index]
				};
				const befores = [];
				for (const guard of Array.from(guards)) {
					const d = guard(req);
					if (!d.allow) {
						emitEvent({
							type: "error",
							path: canonical,
							kind: REMOVE_BLOCKED_EVENT_KIND,
							message: d.reason,
							chain: [],
							meta: { kind: REMOVE_BLOCKED_EVENT_KIND }
						});
						return {
							removed: false,
							reason: d.reason
						};
					}
					if (d.before) befores.push(d.before);
				}
				if (befores.length === 0) removeNow();
				else store.batch(() => {
					for (const b of befores) b();
					removeNow();
				}, { origin: "user" });
				return { removed: true };
			},
			move(from, to) {
				const index = targetIndex(canonical, from);
				if (index < 0) return;
				mutateArray(canonical, (arr, ids) => {
					const dest = Math.max(0, Math.min(to, arr.length - 1));
					const [v] = arr.splice(index, 1);
					arr.splice(dest, 0, v);
					const [idv] = ids.splice(index, 1);
					ids.splice(dest, 0, idv);
				});
			},
			swap(a, b) {
				const ia = targetIndex(canonical, a);
				const ib = targetIndex(canonical, b);
				if (ia < 0 || ib < 0) return;
				mutateArray(canonical, (arr, ids) => {
					[arr[ia], arr[ib]] = [arr[ib], arr[ia]];
					[ids[ia], ids[ib]] = [ids[ib], ids[ia]];
				});
			},
			replace(next) {
				const prevArr = readArray(canonical);
				const prevIds = ensureIds(canonical);
				const free = new Set(prevArr.keys());
				mutateArray(canonical, (arr, ids) => {
					const keptIds = next.map((row) => {
						for (const i of free) if (prevArr[i] === row) {
							free.delete(i);
							return prevIds[i];
						}
						return nextId();
					});
					arr.splice(0, arr.length, ...next);
					ids.splice(0, ids.length, ...keptIds);
				});
			},
			update(target, patch) {
				const index = targetIndex(canonical, target);
				if (index < 0 || typeof patch !== "object" || patch === null) return;
				mutateArray(canonical, (arr) => {
					arr[index] = mergeRow(arr[index], patch);
				});
			},
			updateAll(fn) {
				mutateArray(canonical, (arr) => {
					for (let i = 0; i < arr.length; i++) arr[i] = fn(arr[i], i);
				});
			}
		};
	}
	function excludedPaths() {
		const out = [];
		for (const [p, m] of meta) if (m.local || m.kind === "local") out.push(p);
		for (const [p, d] of derivedRegs) if (!d.send) out.push(p);
		if (runtime) out.push(...runtime.excludedPaths());
		return out;
	}
	function serializeImpl(mode, redact) {
		const excluded = new Set(excludedPaths());
		let out;
		if (mode === "dirty") {
			out = {};
			for (const [p, rec] of records) if (rec.dirty && !excluded.has(p) && !derivedRegs.has(p)) out = setIn(out, p, getIn(values, p));
			for (const p of lockPaths) if (getIn(values, p) !== void 0) out = setIn(out, p, getIn(values, p));
		} else {
			out = values;
			for (const p of excluded) out = deleteIn(out, p);
		}
		for (const [p, policy] of emptyPolicies) {
			if (policy === "keep" || excluded.has(p)) continue;
			if (mode === "dirty" && !hasPath(out, p)) continue;
			if (!isEmptyValue(getIn(out, p))) continue;
			out = policy === "omit" ? deleteIn(out, p) : setIn(out, p, EMPTY_POLICY_VALUE[policy]);
		}
		if (redact) {
			for (const p of sensitivePaths.keys()) if (!excluded.has(p) && getIn(out, p) !== void 0) out = setIn(out, p, REDACTED);
		}
		out = chainTransform("beforeSerialize", out);
		if (config.toSubmit) return config.toSubmit(out);
		return out;
	}
	function commitImpl(scope) {
		if (scope == null) baseline = values;
		else {
			const c = normalizePath(scope);
			baseline = setIn(baseline, c, getIn(values, c));
		}
		for (const [p, rec] of records) {
			const d = isDirtyAt(p, rec.value);
			if (rec.dirty !== d) patchRecord(p, { dirty: d });
		}
		emitEvent({
			type: "commit",
			path: scope
		});
	}
	/**
	* Gap H — several string-addressed user writes as ONE batch (one undo step, one
	* change event listing every path). Mirrors `setValue`'s batched branch: the
	* typed `setValue` cannot take a path known only at runtime.
	*/
	function writeUserBatch(writes) {
		if (writes.length === 0) return;
		store.batch(() => {
			const open = batching;
			if (!open) return;
			for (const [p, v] of writes) {
				clearServerErrors(p);
				values = setIn(values, p, v);
				open.changed.add(p);
			}
		}, { origin: "user" });
	}
	/**
	* Write a value the USER did not author and that must not read as an edit
	* (a refreshed CSRF token): set it, then move the baseline for that path so
	* it stays clean. Tagged `programmatic`.
	*/
	function writeClean(path, value) {
		const c = normalizePath(path);
		values = setIn(values, c, value);
		const toNotify = applyChange([c], "programmatic");
		toNotify.add(c);
		commitImpl(c);
		for (const p of toNotify) notify(p);
		emitEvent({
			type: "change",
			path: c,
			origin: "programmatic",
			meta: { origin: "programmatic" }
		});
	}
	/**
	* Drop one registration at the handle's CURRENT path. When it was the last
	* one, the field is unmounted: its meta and record go, and a `conditional`
	* field's value + error are cleared (hide-drops-value, H-series).
	*/
	function releaseHandle(handle) {
		const canonical = handle.path;
		if (canonical === null) return;
		handle.path = null;
		const set = registrations.get(canonical);
		if (!set) return;
		set.delete(handle);
		if (set.size > 0) return;
		registrations.delete(canonical);
		const kind = meta.get(canonical)?.kind ?? records.get(canonical)?.kind;
		meta.delete(canonical);
		let hidValue = false;
		if (kind === "conditional") {
			if (getIn(values, canonical) !== void 0) {
				values = setIn(values, canonical, void 0);
				hidValue = true;
			}
			issues.delete(canonical);
			serverOwned.delete(canonical);
		}
		records.delete(canonical);
		notify(canonical);
		if (hidValue) {
			const toNotify = applyChange([canonical], "programmatic");
			for (const p of toNotify) notify(p);
			emitEvent({
				type: "change",
				path: canonical,
				origin: "programmatic",
				meta: {
					origin: "programmatic",
					hidden: true
				}
			});
		}
	}
	/** One flush + one notification pass + one change event for a group of writes (batch / action). */
	function settleBatch(changed, origin) {
		if (changed.size === 0) return;
		const toNotify = applyChange(changed, origin);
		for (const p of changed) {
			toNotify.add(p);
			if (records.get(p)) patchRecord(p, {
				dirty: isDirtyAt(p, getIn(values, p)),
				origin
			}, false);
		}
		for (const p of toNotify) notify(p);
		for (const p of changed) dispatchChange(p, sensitivePaths.has(p) ? REDACTED : getIn(values, p), origin);
		emitEvent({
			type: "change",
			origin,
			paths: [...changed],
			meta: {
				origin,
				batch: true
			}
		});
		maybeAutoValidate(false);
	}
	const store = {
		getValues: (opts) => {
			if (!opts?.omitSensitive || sensitivePaths.size === 0) return values;
			let v = values;
			for (const p of sensitivePaths.keys()) v = deleteIn(v, p);
			return v;
		},
		getValue(path) {
			return getIn(values, path);
		},
		getState(path) {
			return recordFor(normalizePath(path));
		},
		setValue(path, value, opts) {
			const canonical = normalizePath(path);
			if (derivedRegs.has(canonical) || runtime?.isComputed(canonical)) throw new Error(`form-core: "${canonical}" is a derived field and cannot be set directly.`);
			const prev = getIn(values, canonical);
			if (Object.is(prev, value)) return;
			if (batching) {
				clearServerErrors(canonical);
				values = setIn(values, canonical, value);
				batching.changed.add(canonical);
				return;
			}
			if ((opts?.origin ?? "user") === "user") {
				recordHistory(canonical);
				lastPath = canonical;
			}
			const wasErrored = !!records.get(canonical)?.error;
			clearServerErrors(canonical);
			values = setIn(values, canonical, value);
			const toNotify = applyChange([canonical], opts?.origin);
			patchRecord(canonical, {
				dirty: isDirtyAt(canonical, value),
				origin: opts?.origin
			}, false);
			toNotify.add(canonical);
			if (!opts?.silent) {
				for (const p of toNotify) notify(p);
				const origin = opts?.origin ?? "user";
				dispatchChange(canonical, sensitivePaths.has(canonical) ? REDACTED : value, origin);
				emitEvent({
					type: "change",
					path: canonical,
					origin,
					meta: { origin }
				});
				maybeAutoValidate(wasErrored, canonical);
			}
		},
		subscribe(path, listener) {
			const canonical = normalizePath(path);
			let set = listeners.get(canonical);
			if (!set) {
				set = /* @__PURE__ */ new Set();
				listeners.set(canonical, set);
			}
			set.add(listener);
			return () => {
				const s = listeners.get(canonical);
				if (!s) return;
				s.delete(listener);
				if (s.size === 0) listeners.delete(canonical);
			};
		},
		register(path, fieldMeta) {
			const canonical = normalizePath(path);
			const handle = { path: canonical };
			let set = registrations.get(canonical);
			if (!set) {
				set = /* @__PURE__ */ new Set();
				registrations.set(canonical, set);
			}
			set.add(handle);
			if (fieldMeta) meta.set(canonical, fieldMeta);
			if (fieldMeta?.sensitive) sensitivePaths.set(canonical, fieldMeta.sensitive);
			if (fieldMeta?.emptyPolicy) emptyPolicies.set(canonical, fieldMeta.emptyPolicy);
			if (set.size === 1) patchRecord(canonical, {
				registered: true,
				kind: fieldMeta?.kind ?? "input"
			});
			for (const p of plugins) if (p.onRegister) safe(p.name, () => p.onRegister?.(canonical, fieldMeta));
			return {
				get path() {
					return handle.path;
				},
				release: () => releaseHandle(handle)
			};
		},
		unregister(path) {
			const first = registrations.get(normalizePath(path))?.values().next();
			if (first && !first.done) releaseHandle(first.value);
		},
		isRegistered(path) {
			return (registrations.get(normalizePath(path))?.size ?? 0) > 0;
		},
		step: () => currentStep,
		goTo(id) {
			if (id === currentStep) return;
			const from = currentStep ?? "";
			currentStep = id;
			emitEvent({
				type: "step",
				from,
				to: id
			});
		},
		markFocused(path) {
			const canonical = normalizePath(path);
			lastPath = canonical;
			emitEvent({
				type: "focus",
				path: canonical
			});
		},
		abandon() {
			if (status === "success" || !store.isDirty()) return;
			emitEvent({
				type: "abandon",
				lastPath
			});
		},
		leave(reason) {
			emitEvent({
				type: "leave",
				reason,
				dirty: store.isDirty()
			});
		},
		markTouched(path) {
			const canonical = normalizePath(path);
			lastPath = canonical;
			patchRecord(canonical, { touched: true });
			emitEvent({
				type: "blur",
				path: canonical
			});
			if (validateOn === "blur") runValidate(void 0, { changed: canonical });
		},
		validate(scope) {
			return runValidate(scope);
		},
		setServerErrors(serverIssues) {
			applyServerErrors(serverIssues);
		},
		getIssues() {
			return currentIssues();
		},
		setWarnings(list) {
			const next = new Map(list.map((i) => [normalizePath(i.path), i.message]));
			const applyWarn = (p, message) => {
				if (p === "") {
					notify("");
					return;
				}
				patchRecord(p, { warning: message }, false);
				notify(p);
			};
			for (const p of Array.from(warnings.keys())) if (!next.has(p)) {
				warnings.delete(p);
				applyWarn(p, void 0);
			}
			for (const [c, message] of next) {
				warnings.set(c, message);
				applyWarn(c, message);
			}
		},
		getWarnings() {
			return [...warnings].map(([path, message]) => ({
				path,
				message
			}));
		},
		derived(path, fn, opts) {
			const canonical = normalizePath(path);
			if (opts?.deps) {
				ensureRuntime().addDerived(canonical, (v) => fn(v), opts.deps.map((d) => normalizePath(d)), opts.send ?? true);
				patchRecord(canonical, {
					registered: true,
					kind: "derived"
				}, false);
				const toNotify = applyChange([""], "programmatic", { effects: false });
				toNotify.add(canonical);
				for (const p of toNotify) notify(p);
				return;
			}
			if (!warnedNoDeps.has(canonical)) {
				warnedNoDeps.add(canonical);
				console.warn(`[form-core] derived("${canonical}") without deps recomputes on every change; pass { deps } (required in a future release)`);
			}
			derivedRegs.set(canonical, {
				fn,
				send: opts?.send ?? true
			});
			patchRecord(canonical, {
				registered: true,
				kind: "derived"
			}, false);
			const initial = fn(values);
			if (!Object.is(getIn(values, canonical), initial)) values = setIn(values, canonical, initial);
			const toNotify = applyChange([canonical], void 0, { effects: false });
			toNotify.add(canonical);
			for (const p of toNotify) notify(p);
		},
		guardRemove(path, guard) {
			const canonical = normalizePath(path);
			let set = removeGuards.get(canonical);
			if (!set) {
				set = /* @__PURE__ */ new Set();
				removeGuards.set(canonical, set);
			}
			set.add(guard);
			return () => {
				removeGuards.get(canonical)?.delete(guard);
			};
		},
		array(path) {
			return makeArrayApi(normalizePath(path));
		},
		seed(path, value) {
			const canonical = normalizePath(path);
			if (getIn(values, canonical) !== void 0) return;
			values = setIn(values, canonical, value);
			baseline = setIn(baseline, canonical, value);
			const toNotify = applyChange([canonical], "programmatic", { effects: false });
			patchRecord(canonical, {
				dirty: false,
				origin: "programmatic"
			}, false);
			toNotify.add(canonical);
			for (const p of toNotify) notify(p);
			emitEvent({
				type: "change",
				path: canonical,
				origin: "programmatic",
				meta: {
					origin: "programmatic",
					seeded: true
				}
			});
		},
		asyncResource(path, deps, loader) {
			const canonical = normalizePath(path);
			const normDeps = deps.map(normalizePath);
			resources.set(canonical, {
				deps: normDeps,
				loader,
				gated: false,
				state: { loading: false },
				seq: 0,
				lastDepKey: stableKey(depValues(normDeps)),
				cache: /* @__PURE__ */ new Map()
			});
			patchRecord(canonical, {
				registered: true,
				kind: "async-resource"
			}, false);
			runResource(canonical);
		},
		getResource(path) {
			return resources.get(normalizePath(path))?.state ?? { loading: false };
		},
		getResourceAtStart(path) {
			const entry = resources.get(normalizePath(path));
			return entry?.atStart ?? entry?.state ?? NO_RESOURCE;
		},
		loadResource(path, query, opts) {
			const canonical = normalizePath(path);
			if (opts?.fresh) resources.get(canonical)?.cache.clear();
			runResource(canonical, query);
		},
		releaseResource(path) {
			const canonical = normalizePath(path);
			resources.get(canonical)?.controller?.abort();
			resources.delete(canonical);
		},
		baseline: () => baseline,
		isDirty(path) {
			if (typeof path === "string") {
				const canonical = normalizePath(path);
				return isDirtyAt(canonical, getIn(values, canonical));
			}
			let a = values;
			let b = baseline;
			const ignored = path?.sent ? excludedPaths() : [];
			for (const p of [
				...derivedRegs.keys(),
				...runtime?.computedPaths() ?? [],
				...ignored
			]) {
				a = deleteIn(a, p);
				b = deleteIn(b, p);
			}
			return !deepEqual(a, b);
		},
		commit(scope) {
			commitImpl(scope);
		},
		undo() {
			const entry = undoStack.pop();
			if (!entry) return;
			redoStack.push(snapshotHistory());
			restoreSnapshot(entry, "undo");
		},
		redo() {
			const entry = redoStack.pop();
			if (!entry) return;
			undoStack.push(snapshotHistory());
			restoreSnapshot(entry, "redo");
		},
		canUndo: () => undoStack.length > 0,
		canRedo: () => redoStack.length > 0,
		reset(target = "defaults", opts) {
			clearHistory();
			const loadsData = target !== "baseline" && target !== "defaults";
			values = target === "baseline" ? baseline : target === "defaults" ? config.defaultValues : target;
			runtime?.flush([""], "programmatic", {
				transitions: false,
				seed: true,
				effects: false
			});
			recomputeDerived();
			if (loadsData && !opts?.keepBaseline) baseline = values;
			if (!opts?.keepErrors) {
				issues.clear();
				serverOwned.clear();
				schemaErrors.clear();
			}
			warnings.clear();
			modelWarned.clear();
			runtime?.takeStateChanges();
			arrayIds.clear();
			for (const [p, rec] of records) {
				const nv = getIn(values, p);
				const st = stateOf(p);
				const patch = {
					value: nv,
					dirty: isDirtyAt(p, nv),
					warning: void 0,
					...st
				};
				if (!opts?.keepTouched) patch.touched = false;
				if (!opts?.keepErrors) patch.error = void 0;
				records.set(p, {
					...rec,
					...patch
				});
				notify(p);
			}
			notify("");
			emitEvent({ type: "reset" });
		},
		applyExternal(value, opts) {
			let next = value;
			if (opts?.keepDirty) {
				for (const [p, rec] of records) if (rec.dirty) next = setIn(next, p, getIn(values, p));
			}
			values = next;
			const origin = opts?.origin ?? "external";
			const toNotify = applyChange([""], origin, { transitions: false });
			if (!opts?.silent) {
				for (const p of toNotify) notify(p);
				emitEvent({
					type: "change",
					origin,
					meta: { origin }
				});
			}
		},
		serialize(opts) {
			return serializeImpl(opts?.mode ?? "full", opts?.redact);
		},
		track(path, work) {
			const p = normalizePath(path);
			const set = tracked.get(p) ?? /* @__PURE__ */ new Set();
			tracked.set(p, set);
			set.add(work);
			emitEvent({
				type: "work",
				path: p,
				pending: pendingCount()
			});
			const done = () => {
				set.delete(work);
				if (set.size === 0) tracked.delete(p);
				emitEvent({
					type: "work",
					path: p,
					pending: pendingCount()
				});
			};
			work.then(done, (e) => {
				if (!(e instanceof DOMException && e.name === "AbortError")) workFailures.set(work, {
					path: p,
					message: e instanceof Error ? e.message : String(e)
				});
				done();
			});
			return () => {
				workFailures.delete(work);
			};
		},
		pendingWork: () => [...tracked.keys()],
		getSensitivity(path) {
			return sensitivePaths.get(normalizePath(path));
		},
		async submit(handler, opts) {
			if (BUSY_STATUSES.has(status)) return;
			if (Date.now() < cooldownUntil) return;
			submitResult = void 0;
			submitError = void 0;
			setStatus("validating");
			emitEvent({ type: "submit" });
			if (tracked.size > 0) await settleTracked();
			if (workFailures.size > 0) {
				const failed = [...workFailures.values()].map((w) => ({
					path: w.path,
					message: w.message
				}));
				store.setServerErrors(failed);
				setStatus("invalid");
				opts?.onInvalid?.(currentIssues());
				return;
			}
			const cleared = Array.from(serverOwned);
			if (clearServerErrors(null)) emitEvent({
				type: "errors",
				paths: cleared,
				meta: { source: "server" }
			});
			let payload;
			const rollbacks = [];
			const run = abortableRun(opts?.signal, opts?.timeoutMs);
			try {
				const res = await runValidate();
				if (!res.valid) {
					setStatus("invalid");
					opts?.onInvalid?.(res.issues);
					return;
				}
				const refused = opts?.gate ? await run.race(Promise.resolve(opts.gate())) : void 0;
				if (refused) throw refused;
				setStatus("submitting");
				payload = chainTransform("beforeSubmit", serializeImpl("full"));
				let sent = payload;
				let cancelled = false;
				const ctx = {
					signal: run.signal,
					optimistic: (apply, rollback) => {
						apply();
						rollbacks.push(rollback);
					},
					intent: opts?.intent,
					cancel: () => {
						cancelled = true;
					}
				};
				const send = async (body) => {
					if (handler) return run.race(Promise.resolve(handler(body, ctx)));
					if (capabilities.transport) {
						await run.race(Promise.resolve(capabilities.transport.send(body)));
						return;
					}
					throw new Error("form-core: submit() needs a handler or a transport capability");
				};
				let result = void 0;
				try {
					result = await send(sent);
					if (cancelled) {
						for (const rb of rollbacks.toReversed()) safe("optimistic-rollback", rb);
						setStatus("idle");
						return;
					}
				} catch (e) {
					const csrf = config.csrf;
					if (!csrf || !isSubmitError(e) || e.status !== HTTP_STATUS.forbidden) throw e;
					const token = await run.race(csrf.refresh(run.signal)).catch(() => Promise.reject(e));
					writeClean(csrf.path, token);
					sent = chainTransform("beforeSubmit", serializeImpl("full"));
					payload = sent;
					result = await send(sent);
				}
				submitResult = result === void 0 ? void 0 : result;
				commitImpl();
				setStatus("success");
				for (const p of plugins) if (p.afterSubmit) safe(p.name, () => p.afterSubmit?.({
					ok: true,
					payload: sent
				}));
			} catch (e) {
				for (const rb of rollbacks.toReversed()) safe("optimistic-rollback", rb);
				const failure = toSubmitFailure(e);
				submitError = failure.error;
				cooldownUntil = failure.error.retryAfterMs === void 0 ? 0 : Date.now() + failure.error.retryAfterMs;
				if (failure.issues.length) applyServerErrors(failure.issues);
				setStatus(failure.error.conflict ? "conflict" : "error");
				if (failure.issues.length) opts?.onInvalid?.(currentIssues());
				const sent = payload;
				for (const p of plugins) if (p.afterSubmit) safe(p.name, () => p.afterSubmit?.({
					ok: false,
					payload: sent
				}));
				if (!failure.handled) throw e;
			} finally {
				run.dispose();
			}
		},
		getResult: () => submitResult,
		retryIn: () => Math.max(0, cooldownUntil - Date.now()),
		scopeStatus(scope) {
			const prefix = normalizePath(scope);
			const within = (p) => prefix === "" || inScope(p, prefix);
			const fields = runtime ? runtime.fieldPaths() : Array.from(registrations.keys());
			let filled = 0;
			let total = 0;
			let required = 0;
			let requiredFilled = 0;
			for (const p of fields) {
				if (!within(p)) continue;
				const st = stateOf(p);
				if (!st.active) continue;
				total++;
				const isFilled = !isRequiredEmpty(getIn(values, p));
				const req = st.required || !!meta.get(p)?.required;
				if (isFilled) filled++;
				if (req) required++;
				if (req && isFilled) requiredFilled++;
			}
			let valid = true;
			for (const p of issues.keys()) if (within(p)) valid = false;
			return {
				filled,
				total,
				required,
				requiredFilled,
				valid,
				dirty: isDirtyAt(prefix, getIn(values, prefix)),
				complete: valid && requiredFilled === required
			};
		},
		getSubmitError: () => submitError,
		load(loader) {
			loadController?.abort();
			const controller = new AbortController();
			loadController = controller;
			lastLoader = loader;
			setLoad({ status: "loading" });
			return loader({ signal: controller.signal }).then((data) => {
				if (controller !== loadController) return;
				loadController = void 0;
				store.reset(data);
				setLoad({ status: "loaded" });
			}, (error) => {
				if (controller !== loadController) return;
				loadController = void 0;
				setLoad({
					status: "error",
					error
				});
			});
		},
		reload() {
			return lastLoader ? store.load(lastLoader) : Promise.resolve();
		},
		cancelLoad() {
			if (!loadController) return;
			loadController.abort();
			loadController = void 0;
			setLoad({ status: "idle" });
		},
		getLoadState: () => loadState,
		rebase(next, opts) {
			const edits = [];
			if (opts?.keepDirty) {
				for (const [p, rec] of records) if (rec.dirty) edits.push([p, getIn(values, p)]);
			}
			store.reset(next, { keepTouched: true });
			if (edits.length === 0) return;
			let overlaid = next;
			for (const [p, v] of edits) overlaid = setIn(overlaid, p, v);
			store.applyExternal(overlaid, { origin: "external" });
		},
		restoreSubmit(outcome) {
			submitResult = outcome.status === "success" ? outcome.result : void 0;
			submitError = outcome.error ? SubmitError.from(outcome.error) : void 0;
			const cleared = Array.from(serverOwned);
			if (clearServerErrors(null)) emitEvent({
				type: "errors",
				paths: cleared,
				meta: { source: "server" }
			});
			const fieldIssues = submitError ? Object.entries(submitError.fields).map(([path, message]) => ({
				path,
				message
			})) : [];
			const all = [...outcome.issues ?? [], ...fieldIssues.filter((f) => !(outcome.issues ?? []).some((i) => normalizePath(i.path) === normalizePath(f.path)))];
			if (all.length) applyServerErrors(all);
			setStatus(outcome.status);
		},
		getStatus: () => status,
		onEvent(listener) {
			eventListeners.add(listener);
			return () => {
				eventListeners.delete(listener);
			};
		},
		capability(name) {
			return capabilities[name];
		},
		messages: () => translator,
		setMessages(messages, translate) {
			if (messages === messagesInput && translate === translateInput) return;
			messagesInput = messages;
			translateInput = translate;
			translator = withTranslate(messages ?? EN_TRANSLATOR, translate);
			relabelIssues();
			emitEvent({
				type: "messages",
				locale: translator.locale
			});
			for (const l of Array.from(messagesListeners)) l();
		},
		subscribeMessages(listener) {
			messagesListeners.add(listener);
			return () => {
				messagesListeners.delete(listener);
			};
		},
		batch(fn, opts) {
			if (batching) {
				fn();
				return;
			}
			const origin = opts?.origin ?? "programmatic";
			recordHistory(null);
			batching = {
				changed: /* @__PURE__ */ new Set(),
				origin
			};
			try {
				fn();
			} finally {
				const { changed } = batching;
				batching = null;
				settleBatch(changed, origin);
			}
		},
		inherit(path) {
			const c = normalizePath(path);
			writeUserBatch((runtime?.inheritPaths() ?? []).filter((p) => (p === c || p.startsWith(`${c}.`)) && !isEmptyValue(getIn(values, p))).map((p) => [p, void 0]));
		},
		adopt(path) {
			const c = normalizePath(path);
			const inherited = runtime?.stateOf(c).inherited;
			if (inherited === void 0 || deepEqual(getIn(values, c), inherited)) return;
			writeUserBatch([[c, inherited]]);
		},
		run(action, opts) {
			const rt = runtime;
			if (!rt || !rt.hasAction(action)) throw new FormModelError("invalid definition", `no action named "${action}"`);
			const origin = opts?.origin ?? "user";
			const before = snapshotHistory();
			const written = rt.runSteps(rt.actionSteps(action), opts?.args);
			if (written.size === 0) return;
			undoStack.push(before);
			if (undoStack.length > HISTORY_CAP) undoStack.shift();
			redoStack.length = 0;
			lastHistoryPath = null;
			settleBatch(written, origin);
		},
		getComposite(key) {
			const c = runtime?.composite(key);
			if (!runtime || !c) return void 0;
			return {
				type: c.node.type,
				value: runtime.compositeValue(key),
				active: c.state.active,
				disabled: c.state.disabled,
				readOnly: c.state.readOnly
			};
		},
		setComposite(key, next, opts) {
			syncModelImpl();
			const rt = runtime;
			if (!rt || !rt.composite(key)) return;
			const before = snapshotHistory();
			const written = rt.writeComposite(key, next);
			if (written.size === 0) return;
			undoStack.push(before);
			if (undoStack.length > HISTORY_CAP) undoStack.shift();
			redoStack.length = 0;
			lastHistoryPath = null;
			settleBatch(written, opts?.origin ?? "user");
		},
		compositeKeys: () => runtime?.compositeKeys() ?? [],
		getModel() {
			syncModelImpl();
			return runtime?.getDef() ?? config.model ?? emptyDef();
		},
		evaluate(expr, opts) {
			return ensureRuntime().evaluate(expr, opts?.scopes ?? []);
		},
		getContext: () => appContext,
		setContext(next) {
			const prev = appContext;
			const changed = [.../* @__PURE__ */ new Set([...Object.keys(prev), ...Object.keys(next)])].filter((k) => !deepEqual(prev[k], next[k])).map((k) => `${CONTEXT_DEP_PREFIX}.${k}`);
			if (changed.length === 0) return;
			appContext = next;
			let wrote = [];
			if (runtime) {
				const toNotify = applyChange(changed, "programmatic");
				for (const p of toNotify) notify(p);
				wrote = [...lastFlushWrote].filter((p) => contextKeyOf(p) === void 0);
			} else checkResources("programmatic");
			if (wrote.length) emitEvent({
				type: "change",
				origin: "programmatic",
				paths: wrote,
				meta: {
					origin: "programmatic",
					context: true
				}
			});
			emitEvent({
				type: "context",
				keys: changed.map((d) => d.slice(CONTEXT_DEP_PREFIX.length + 1))
			});
			if (runtime) runValidate(void 0, { changed: changed.length === 1 ? changed[0] : CONTEXT_DEP_PREFIX });
		},
		inspect() {
			return {
				records: [...records].toSorted(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([path, record]) => ({
					path,
					record
				})),
				issues: [...issues].map(([path, message]) => {
					if (serverOwned.has(path)) return {
						path,
						message,
						source: ISSUE_SOURCES.server
					};
					return {
						path,
						message,
						...issueOrigins.get(path) ?? { source: ISSUE_SOURCES.rule }
					};
				})
			};
		},
		holdExit(paths, opts) {
			const hold = {
				paths,
				when: opts?.when
			};
			exitHolds.add(hold);
			const covered = (p) => holdCovers(hold, p);
			const settle = () => {
				if (!runtime) return;
				const written = runtime.settleDeferred(covered);
				if (written.length === 0) return;
				const toNotify = applyChange(written, "programmatic");
				for (const p of written) toNotify.add(p);
				for (const p of toNotify) notify(p);
				for (const p of written) emitEvent({
					type: "change",
					path: p,
					origin: "programmatic",
					meta: { origin: "programmatic" }
				});
			};
			return {
				settle,
				release() {
					if (!exitHolds.has(hold)) return;
					settle();
					exitHolds.delete(hold);
				}
			};
		},
		registerNode(reg) {
			const record = {
				...reg,
				seq: jsxSeq++
			};
			jsxRegs.set(reg.id, record);
			markJsxDirty();
			let live = true;
			return {
				update(entry) {
					if (!live) return;
					record.entry = entry;
					markJsxDirty();
				},
				release() {
					if (!live) return;
					live = false;
					if (jsxRegs.get(reg.id) === record) jsxRegs.delete(reg.id);
					markJsxDirty();
				}
			};
		},
		syncModel() {
			syncModelImpl();
			if (validateOn === "mount" && !mountValidated) {
				mountValidated = true;
				runValidate();
			}
		},
		nodeAt(path) {
			syncModelImpl();
			return runtime?.nodeAt(normalizePath(path));
		},
		retrySave(path) {
			autosave?.retry(normalizePath(path));
		},
		destroy() {
			clearTimeout(schemaTimer);
			autosave?.dispose();
			runtime?.dispose();
			for (const t of teardowns) safe("teardown", t);
			for (const p of plugins) if (p.teardown) safe(p.name, () => p.teardown?.());
			eventListeners.clear();
			listeners.clear();
			records.clear();
		}
	};
	if (config.model) {
		const rt = ensureRuntime();
		rt.flush([""], "programmatic", {
			seed: true,
			effects: false
		});
		rt.takeStateChanges();
		baseline = values;
	}
	const autosave = config.autosave ? createAutosave({
		getValue: (p) => getIn(values, p),
		getValues: () => values,
		isDirty: (p) => store.isDirty(p),
		commit: (p) => store.commit(p),
		setSave: (p, state) => patchRecord(p, { save: state }),
		onEvent: (l) => store.onEvent(l)
	}, config.autosave) : null;
	for (const p of plugins) safe(p.name, () => {
		const d = p.setup?.(store);
		if (typeof d === "function") teardowns.push(d);
	});
	return store;
}
//#endregion
export { COLLECT_ALL_VENDORS, ISSUE_SOURCES, MAX_ABORT_EARLY_PROBES, REMOVE_BLOCKED_EVENT_KIND, REMOVE_MISSING_REASON, SCHEMA_DEBOUNCE_MS, SCHEMA_REPORTS, SLOW_SCHEMA_MS, createFormStore, matchScope };
