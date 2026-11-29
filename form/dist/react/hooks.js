"use client";
import { deepEqual, normalizePath } from "../core/path.js";
import { truthy } from "../core/model/expr.js";
import { fieldNodeFrom } from "../core/model/jsx.js";
import { createFormStore } from "../core/store.js";
import { ArrayContext, CellLabelContext, ConditionalContext, FormContext, FormDomContext, ModelOnlyContext, ModelParentContext, ModelScopeContext, ModelSuppressContext, ScopeContext, fieldDomId, findFieldElement, scopePaths, useFormStore, useResolvedName } from "./context.js";
import { useProvidedTranslate, useProvidedTranslator } from "./messages.js";
import { useProvidedAppContext } from "./app-context.js";
import { PresenceContext } from "./presence.js";
import { deliverServerState } from "./server-state.js";
import { useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
//#region src/react/hooks.ts
/** A thenable from a view `set` (a modal that resolves the value later). */
function isPromise(x) {
	return x instanceof Promise;
}
/** `values` change detection; canonical list. */
const VALUES_COMPARE = ["identity", "deep"];
/** Create a form store once and keep it stable across renders; optionally controlled by a host (`value` / `onChange`). */
function useForm(config) {
	const provided = useProvidedTranslator();
	const providedTranslate = useProvidedTranslate();
	const providedContext = useProvidedAppContext();
	const ownContext = config.context;
	const context = providedContext === void 0 ? ownContext : ownContext === void 0 ? providedContext : {
		...providedContext,
		...ownContext
	};
	const messages = config.messages ?? provided;
	const translate = config.translate ?? (messages?.translate === void 0 ? providedTranslate : void 0);
	const [store] = useState(() => {
		const base = {
			...config,
			messages,
			translate
		};
		const s = createFormStore(context === void 0 ? base : {
			...base,
			context
		});
		if (config.serverState) deliverServerState(s, config.serverState);
		return s;
	});
	useIsoLayoutEffect(() => {
		if (context !== void 0) store.setContext(context);
	}, [store, context]);
	useIsoLayoutEffect(() => {
		store.setMessages(messages, translate);
	}, [
		store,
		messages,
		translate
	]);
	const incoming = config.values;
	const compare = config.valuesCompare ?? "identity";
	const keepDirty = config.keepDirtyOnRefresh === true;
	const appliedValues = useRef(void 0);
	useIsoLayoutEffect(() => {
		if (incoming === void 0) return;
		const prev = appliedValues.current;
		if (prev !== void 0 && (prev === incoming || compare === "deep" && deepEqual(prev, incoming))) return;
		appliedValues.current = incoming;
		store.rebase(incoming, { keepDirty: keepDirty && prev !== void 0 });
	}, [
		store,
		incoming,
		compare,
		keepDirty
	]);
	const loader = useRef(config.load);
	loader.current = config.load;
	const hasLoader = config.load !== void 0;
	const loadKey = config.loadKey;
	useEffect(() => {
		const run = loader.current;
		if (!run) return;
		store.load((ctx) => run(ctx));
		return () => store.cancelLoad();
	}, [
		store,
		hasLoader,
		loadKey
	]);
	const serverState = config.serverState;
	const deliveredState = useRef(serverState);
	useIsoLayoutEffect(() => {
		if (serverState === void 0 || serverState === deliveredState.current) return;
		deliveredState.current = serverState;
		deliverServerState(store, serverState);
	}, [store, serverState]);
	const value = config.value;
	useIsoLayoutEffect(() => {
		if (value !== void 0 && value !== store.getValues()) store.applyExternal(value, { origin: "external" });
	}, [store, value]);
	const onChange = useRef(config.onChange);
	onChange.current = config.onChange;
	const controlled = config.onChange !== void 0;
	useEffect(() => {
		if (!controlled) return;
		return store.onEvent((e) => {
			if (e.type === "change" && e.origin === "user") onChange.current?.(store.getValues(), { origin: e.origin });
		});
	}, [store, controlled]);
	return store;
}
/** Node type registered by a plain `useField` binding that names no widget type. */
const CUSTOM_FIELD_TYPE = "custom";
/** What a view's `set` resolves to when the change should not happen (a modal it opened was cancelled). */
const VIEW_CANCEL = /* @__PURE__ */ Symbol("form-react.view-cancel");
const textOrUndefined = (t) => typeof t === "string" ? t : void 0;
function optionsSpec(o) {
	if (o === void 0) return void 0;
	if (!Array.isArray(o)) return o;
	return o.map((x) => {
		const value = x.value;
		const label = typeof x.label === "string" ? x.label : String(x.value);
		return x.disabled ? {
			value,
			label,
			disabled: true
		} : {
			value,
			label
		};
	});
}
/** The JSON node a field contributes to the model. */
function nodeSpec(name, opts) {
	return fieldNodeFrom(name, {
		type: opts?.type ?? "custom",
		display: opts?.display,
		label: textOrUndefined(opts?.label),
		description: textOrUndefined(opts?.description),
		help: opts?.help,
		placeholder: opts?.placeholder,
		required: opts?.required,
		requiredMessage: opts?.requiredMessage,
		default: opts?.default,
		rules: opts?.rules,
		warn: opts?.warn,
		visibleIf: opts?.visibleIf,
		disabledIf: opts?.disabledIf,
		readOnlyIf: opts?.readOnlyIf,
		whenHidden: opts?.whenHidden,
		derive: opts?.derive,
		options: opts?.view ? void 0 : optionsSpec(opts?.options),
		inherit: opts?.inherit === void 0 ? void 0 : [...opts.inherit],
		dependsOn: opts?.dependsOn,
		onStale: opts?.onStale,
		local: opts?.local,
		whenDisabled: opts?.whenDisabled,
		sensitive: opts?.sensitive,
		emptyPolicy: opts?.emptyPolicy,
		codec: opts?.codec,
		props: opts?.props,
		span: opts?.span
	});
}
/** `useLayoutEffect` in the browser, `useEffect` on the server (no warning, no-op there). */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const subscribeNever = () => () => {};
/**
* `false` during the server render and hydration, `true` after (and from the first render of a tree that is not
* hydrating): gate what needs the DOM at render (a portal host, an editor, a map, a widget script) so the server HTML
* and the first client render agree.
*/
function useIsClient() {
	return useSyncExternalStore(subscribeNever, () => true, () => false);
}
/**
* Register the model node a component contributes and return its
* registration id (children use it as their parent). `null` registers nothing.
*
* Registration runs in a layout effect, so a whole tree registers inside one
* commit and `<Form>` rebuilds the model once, before paint. A changed entry
* updates in place (its position among siblings is kept). Inside a composite
* field ({@link ModelSuppressContext}) nothing is registered.
*/
function useModelNode(entry) {
	const store = useFormStore();
	const id = useId();
	const parentId = useContext(ModelParentContext);
	const scopes = useContext(ModelScopeContext);
	const live = useContext(ModelSuppressContext) ? null : entry;
	const key = live === null ? null : JSON.stringify(live);
	const latest = useRef(live);
	latest.current = live;
	const latestScopes = useRef(scopes);
	latestScopes.current = scopes;
	const handle = useRef(null);
	const scopesKey = scopes.map((sc) => `${sc.row ? "r" : "s"}:${sc.path}`).join("\0");
	const enabled = key !== null;
	useIsoLayoutEffect(() => {
		const first = latest.current;
		if (!enabled || first === null) return;
		const h = store.registerNode({
			id,
			parentId,
			entry: first,
			scopes: latestScopes.current
		});
		handle.current = h;
		return () => {
			h.release();
			handle.current = null;
		};
	}, [
		store,
		id,
		parentId,
		scopesKey,
		enabled
	]);
	useIsoLayoutEffect(() => {
		const cur = latest.current;
		if (cur !== null) handle.current?.update(cur);
	}, [key]);
	return id;
}
/** Subscribe to one path's value WITHOUT registering a field (for components that only read). Relative paths (`.x`) resolve against the enclosing scope. */
function useValue(name) {
	const store = useFormStore();
	const path = useResolvedName(name);
	const subscribe = useCallback((cb) => store.subscribe(path, cb), [store, path]);
	const getSnapshot = useCallback(() => store.getState(path).value, [store, path]);
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
/** Whether a rule's condition holds; one that cannot be evaluated yet (an unknown operator, a missing function) counts as holding, the store's default. */
function ruleHolds(evaluate) {
	try {
		return truthy(evaluate());
	} catch {
		return true;
	}
}
/**
* Bind to one field. Subscribes to ONLY this path (re-renders in isolation),
* registers it with the store on mount, and contributes its node to the
* form's model: `visibleIf`, `requiredIf`, `rules` … run in the core.
* Inside a <When>/<Variant> branch it registers as `conditional` (legacy
* unmount-clears-value), and the model's `whenHidden` clears it on hide.
*/
function useField(rawName, opts) {
	const store = useFormStore();
	const name = useResolvedName(rawName);
	const modelOnly = useContext(ModelOnlyContext);
	const labelledBy = useContext(CellLabelContext) ?? void 0;
	const conditional = useContext(ConditionalContext);
	const suppressed = useContext(ModelSuppressContext);
	const sensitive = opts?.sensitive;
	const emptyPolicy = opts?.emptyPolicy;
	const legacyRequired = suppressed && (typeof opts?.required === "boolean" || typeof opts?.required === "string") ? opts.required : void 0;
	const dom = useContext(FormDomContext);
	useModelNode(nodeSpec(rawName, opts));
	const subscribe = useCallback((cb) => store.subscribe(name, cb), [store, name]);
	const getSnapshot = useCallback(() => store.getState(name), [store, name]);
	const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	const frame = useContext(ScopeContext);
	const inModel = useRef(false);
	useIsoLayoutEffect(() => {
		inModel.current = true;
	}, []);
	const ownVisibleIf = suppressed ? void 0 : opts?.visibleIf;
	const hiddenBeforeModel = !inModel.current && ownVisibleIf !== void 0 && !ruleHolds(() => store.evaluate(ownVisibleIf, { scopes: scopePaths(frame) }));
	const presence = useContext(PresenceContext);
	useIsoLayoutEffect(() => presence ? presence.collect(normalizePath(name)) : void 0, [presence, name]);
	const exiting = presence?.exiting === true;
	const kind = conditional && suppressed ? "conditional" : "input";
	const regRef = useRef(null);
	useEffect(() => {
		if (modelOnly || !store.getState(name).active) {
			regRef.current?.reg.release();
			regRef.current = null;
			return;
		}
		const metaKey = `${kind}|${String(sensitive)}|${String(emptyPolicy)}|${String(legacyRequired)}`;
		const cur = regRef.current;
		if (cur && cur.reg.path === normalizePath(name) && cur.metaKey === metaKey) return;
		cur?.reg.release();
		regRef.current = {
			reg: store.register(name, {
				kind,
				sensitive,
				emptyPolicy,
				required: legacyRequired
			}),
			metaKey
		};
	}, [
		store,
		name,
		kind,
		sensitive,
		emptyPolicy,
		legacyRequired,
		state.active,
		modelOnly
	]);
	useEffect(() => () => {
		regRef.current?.reg.release();
		regRef.current = null;
	}, [store]);
	const confirmRef = useRef(opts?.confirm);
	confirmRef.current = opts?.confirm;
	const viewRef = useRef(opts?.view);
	viewRef.current = opts?.view;
	const [confirming, setConfirming] = useState(false);
	const busyRef = useRef(false);
	const setValue = useCallback((value) => {
		if (busyRef.current) return;
		const prev = store.getValue(name);
		const commit = (stored) => {
			if (stored === VIEW_CANCEL || Object.is(prev, stored)) return;
			const write = () => store.setValue(name, stored, { origin: "user" });
			const gate = confirmRef.current;
			if (!gate) return write();
			const verdict = gate(stored, prev);
			if (verdict === true) write();
			else if (verdict !== false) track(verdict.then((ok) => ok ? write() : void 0));
		};
		const track = (work) => {
			busyRef.current = true;
			setConfirming(true);
			work.catch(() => void 0).finally(() => {
				busyRef.current = false;
				setConfirming(false);
			});
		};
		const view = viewRef.current;
		const stored = view ? view.set(value, prev) : value;
		if (isPromise(stored)) track(stored.then(commit));
		else commit(stored);
	}, [store, name]);
	const onBlur = useCallback(() => store.markTouched(name), [store, name]);
	const onFocus = useCallback(() => store.markFocused(name), [store, name]);
	return {
		name,
		id: fieldDomId(dom?.idPrefix, name),
		value: opts?.view ? opts.view.get(state.value) : state.value,
		confirming,
		error: state.error,
		warning: state.warning,
		touched: state.touched,
		dirty: state.dirty,
		validating: state.validating,
		active: state.active && !hiddenBeforeModel || exiting,
		required: state.required || legacyRequired === true || typeof legacyRequired === "string",
		disabled: state.disabled || exiting,
		readOnly: state.readOnly,
		options: state.options,
		inherited: state.inherited,
		labelledBy,
		setValue,
		onBlur,
		onFocus
	};
}
/**
* Emit `abandon` when the page is hidden or unloaded while the form is dirty
* and unsubmitted (analytics funnels). Opt-in: mount it once inside
* `<Form>` (or pass the store).
*/
function useAbandonTracking(store) {
	const ctx = useContext(FormContext);
	const s = store ?? ctx;
	useEffect(() => {
		if (!s || typeof window === "undefined") return;
		const onHide = () => {
			if (document.visibilityState === "hidden") s.abandon();
		};
		const onPageHide = () => s.abandon();
		window.addEventListener("pagehide", onPageHide);
		document.addEventListener("visibilitychange", onHide);
		return () => {
			window.removeEventListener("pagehide", onPageHide);
			document.removeEventListener("visibilitychange", onHide);
		};
	}, [s]);
}
/**
* Bind to one FieldArray row by its STABLE id (H7 / K2). The store resolves
* id → current index on every array change, so a row component that only knows
* its id always points at the right data after move/insert/remove — no index
* tearing. The array path comes from the enclosing <FieldArray> (or pass it
* explicitly). Subscribes to the array path; the snapshot is the index (a
* primitive), so it stays ref-stable for useSyncExternalStore.
*/
function useArrayRow(id, path) {
	const store = useFormStore();
	const ctxPath = useContext(ArrayContext);
	const explicit = useResolvedName(path ?? "");
	const arrayPath = path === void 0 ? ctxPath : explicit;
	if (!arrayPath) throw new Error("form-react: useArrayRow(id) must be inside a <FieldArray> or be given a path.");
	const subscribe = useCallback((cb) => store.subscribe(arrayPath, cb), [store, arrayPath]);
	const getSnapshot = useCallback(() => store.array(arrayPath).idToIndex(id), [
		store,
		arrayPath,
		id
	]);
	const index = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	const field = useCallback((sub) => `${arrayPath}.${index}.${sub}`, [arrayPath, index]);
	return {
		index,
		exists: index >= 0,
		field
	};
}
/**
* Subscribe to a form-level aggregate slice (e.g. isValid / status / errorCount)
* without re-rendering on every keystroke. The selector result is memoized by
* `isEqual` (default `Object.is`) so object selectors don't tear or loop — pass
* `shallowEqual` when selecting an object, e.g.
*   useFormState((f) => ({ valid: f.getIssues().length === 0, submitting: f.getStatus() === "submitting" }), shallowEqual)
*/
function useFormState(selector, isEqual = Object.is) {
	const store = useFormStore();
	const cache = useRef({
		value: void 0,
		has: false
	});
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getSnapshot = useCallback(() => {
		const next = selector(store);
		if (cache.current.has && isEqual(cache.current.value, next)) return cache.current.value;
		cache.current = {
			value: next,
			has: true
		};
		return next;
	}, [
		store,
		selector,
		isEqual
	]);
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
/** Reactive undo/redo controls. Re-renders on form events so button enablement stays in sync. */
function useFormHistory() {
	const store = useFormStore();
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getSnapshot = useCallback(() => (store.canUndo() ? 1 : 0) | (store.canRedo() ? 2 : 0), [store]);
	const flags = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	return {
		undo: useCallback(() => store.undo(), [store]),
		redo: useCallback(() => store.redo(), [store]),
		canUndo: (flags & 1) !== 0,
		canRedo: (flags & 2) !== 0
	};
}
/**
* Dirty-guard on navigate (B7). Installs a `beforeunload` prompt while the form
* is dirty (or while `when` is true) so a tab-close / reload warns about unsaved
* changes. For in-app TanStack Router navigation, pair with the router's
* `useBlocker({ condition })` — pass `useNavigationGuard`'s reactive dirtiness.
*/
function useNavigationGuard(opts) {
	const store = useFormStore();
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getSnapshot = useCallback(() => store.isDirty(), [store]);
	const dirty = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	const block = opts?.when ?? dirty;
	useEffect(() => {
		if (!block || typeof window === "undefined") return;
		const handler = (e) => {
			e.preventDefault();
			e.returnValue = "";
		};
		window.addEventListener("beforeunload", handler);
		return () => window.removeEventListener("beforeunload", handler);
	}, [block]);
	return block;
}
/** Shallow value-equality for object selectors passed to {@link useFormState}. */
function shallowEqual(a, b) {
	if (Object.is(a, b)) return true;
	if (typeof a !== "object" || typeof b !== "object" || a == null || b == null) return false;
	const ka = Object.keys(a);
	const kb = Object.keys(b);
	if (ka.length !== kb.length) return false;
	for (const k of ka) if (!Object.is(a[k], b[k])) return false;
	return true;
}
/**
* Reactive form-level error aggregate (A8 — error summary). Re-renders on form
* events so an <ErrorSummary> or submit-disabled affordance stays in sync.
*/
function useFormErrors() {
	const store = useFormStore();
	const cache = useRef([]);
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getSnapshot = useCallback(() => {
		const next = store.getIssues();
		const prev = cache.current;
		if (prev.length === next.length && prev.every((p, i) => p.path === next[i]?.path && p.message === next[i]?.message)) return prev;
		cache.current = next;
		return next;
	}, [store]);
	const issues = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	const dom = useContext(FormDomContext);
	const focus = useCallback((path) => {
		const el = findFieldElement(dom, path);
		if (!el) return false;
		el.focus();
		if (typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "center" });
		return true;
	}, [dom]);
	return {
		issues,
		count: issues.length,
		focus
	};
}
const noopUnsubscribe = () => void 0;
const notLoading = () => false;
/**
* Is the enclosing form loading its record? `false` outside a form,
* so a field rendered on its own never shows a skeleton. Re-renders only when
* the load state flips.
*/
function useFormLoading() {
	const store = useContext(FormContext);
	const subscribe = useCallback((cb) => store ? store.onEvent((e) => e.type === "load" && cb()) : noopUnsubscribe, [store]);
	const getSnapshot = useCallback(() => store ? store.getLoadState().status === "loading" : false, [store]);
	return useSyncExternalStore(subscribe, store ? getSnapshot : notLoading, store ? getSnapshot : notLoading);
}
const TOUCHED = 1;
const DIRTY = 2;
const FILLED = 4;
/** A value counts as filled unless it is empty (`""`, `null`, `undefined`, `[]`) or `false` (an unchecked box). */
function isFilled(value) {
	return value !== void 0 && value !== null && value !== "" && value !== false && !(Array.isArray(value) && value.length === 0);
}
/**
* One field's `touched`, `dirty` and `filled` flags: what the Field primitive (`@kitora/primitives`' `Field.Root`)
* calls its state, and what the field shell writes as `data-touched`, `data-dirty` and `data-filled`. All `false`
* outside a `<Form>` or without a path. Re-renders only when one of the three flips.
*/
function useFieldStateFlags(path) {
	const store = useContext(FormContext);
	const subscribe = useCallback((cb) => store && path ? store.subscribe(path, cb) : noopUnsubscribe, [store, path]);
	const getSnapshot = useCallback(() => {
		if (!store || !path) return 0;
		const record = store.getState(path);
		return (record.touched ? TOUCHED : 0) | (record.dirty ? DIRTY : 0) | (isFilled(record.value) ? FILLED : 0);
	}, [store, path]);
	const flags = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	return {
		touched: (flags & TOUCHED) !== 0,
		dirty: (flags & DIRTY) !== 0,
		filled: (flags & FILLED) !== 0
	};
}
/**
* One field's autosave status and a retry, for chrome that shows
* "Saving…" / "Saved" / "Couldn't save · Retry". Outside a `<Form>`, or for a
* field that was never saved, the state is `undefined`. Re-renders only when
* that field's record changes.
*/
function useFieldSave(path) {
	const store = useContext(FormContext);
	const subscribe = useCallback((cb) => store && path ? store.subscribe(path, cb) : noopUnsubscribe, [store, path]);
	const getSnapshot = useCallback(() => store && path ? store.getState(path).save : void 0, [store, path]);
	return {
		state: useSyncExternalStore(subscribe, getSnapshot, getSnapshot),
		retry: useCallback(() => {
			if (store && path) store.retrySave(path);
		}, [store, path])
	};
}
/**
* Register a {@link FocusRegion} with the enclosing `<Form>` for focus-first-error
* (H17). The region object may change every render: a stable forwarder reads the
* latest one, so registration happens once per mount. `null` registers nothing.
*/
function useFocusRegion(region) {
	const dom = useContext(FormDomContext);
	const latest = useRef(region);
	latest.current = region;
	const enabled = region !== null;
	useIsoLayoutEffect(() => {
		if (!dom || !enabled) return;
		const forward = {
			rank: (path) => latest.current?.rank(path),
			anchor: () => latest.current?.anchor() ?? null,
			reveal: (path) => latest.current?.reveal(path) ?? Promise.resolve(false)
		};
		dom.regions.add(forward);
		return () => {
			dom.regions.delete(forward);
		};
	}, [dom, enabled]);
}
/**
* Subscribe to a computed key declared outside `T` (`defineForm<T, D>()`),
* typed by the definition; re-renders when it changes. Read-only: there is no
* setter for `D`'s paths. Must be inside the `<Form>` whose model is `def`.
*/
function useComputed(_def, path) {
	return useValue(path);
}
//#endregion
export { CUSTOM_FIELD_TYPE, VALUES_COMPARE, VIEW_CANCEL, shallowEqual, useAbandonTracking, useArrayRow, useComputed, useField, useFieldSave, useFieldStateFlags, useFocusRegion, useForm, useFormErrors, useFormHistory, useFormLoading, useFormState, useIsClient, useIsoLayoutEffect, useModelNode, useNavigationGuard, useValue };
