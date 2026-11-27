import { parseChord } from "../core/binding.js";
import { matchChord } from "../core/match.js";
import { OWNS_ATTR, SCOPE_ATTR, SCOPE_PREFIX, attributeTokens, eventElements, isEditablePath } from "./env.js";
import { isKeyEvent, strokeFromEvent } from "./stroke.js";
import { createKeyState } from "./key-state.js";
import { trackModality } from "./modality.js";
import { revealElement } from "./reveal.js";
//#region src/dom/attach.ts
/** The context keys the dom layer maintains (K31). Scope keys are `scope.<name>` on top of these. */
const BUILT_IN_CONTEXT_KEYS = {
	/** Focus is in a text field, textarea, select or contenteditable. */
	inputFocus: "inputFocus",
	/** An overlay is on top (the layer source says so). */
	overlayOpen: "overlayOpen",
	/** The id of the overlay on top, `""` for the page. */
	overlay: "overlay",
	/** `mac`, `win` or `linux`. */
	platform: "platform",
	/** The innermost `data-kb-region` around focus, `""` outside every region. */
	focusedRegion: "focusedRegion",
	/** The host router's current path, through the `route` option. */
	route: "route",
	/** `keyboard`, `pointer` or `virtual` (K77). */
	modality: "modality"
};
/** One hub per document and phase (K87). */
const hubs = /* @__PURE__ */ new WeakMap();
function createHub(doc, capture) {
	const hub = {
		entries: [],
		composing: false,
		dispose
	};
	const onKey = (event) => {
		if (!isKeyEvent(event)) return;
		const elements = eventElements(event);
		const { entries } = hub;
		for (const entry of entries) entry.track(event, elements);
		for (const entry of entries) {
			if (!entry.dispatch(event, elements)) continue;
			event.preventDefault();
			event.stopPropagation();
			return;
		}
	};
	const onCompositionStart = () => {
		hub.composing = true;
	};
	const onCompositionEnd = () => {
		hub.composing = false;
	};
	doc.addEventListener("keydown", onKey, capture);
	doc.addEventListener("keyup", onKey, capture);
	doc.addEventListener("compositionstart", onCompositionStart, true);
	doc.addEventListener("compositionend", onCompositionEnd, true);
	function dispose() {
		doc.removeEventListener("keydown", onKey, capture);
		doc.removeEventListener("keyup", onKey, capture);
		doc.removeEventListener("compositionstart", onCompositionStart, true);
		doc.removeEventListener("compositionend", onCompositionEnd, true);
	}
	return hub;
}
function hubFor(doc, capture) {
	const byPhase = hubs.get(doc) ?? /* @__PURE__ */ new Map();
	hubs.set(doc, byPhase);
	const existing = byPhase.get(capture);
	if (existing) return existing;
	const hub = createHub(doc, capture);
	byPhase.set(capture, hub);
	return hub;
}
function releaseHub(doc, capture, hub) {
	if (hub.entries.length > 0) return;
	hub.dispose();
	hubs.get(doc)?.delete(capture);
}
const ownedCache = /* @__PURE__ */ new Map();
function parseOwned(value) {
	const cached = ownedCache.get(value);
	if (cached) return cached;
	const tokens = value.split(/\s+/).filter((token) => token.length > 0);
	const owned = tokens.includes("*") ? "*" : tokens.flatMap((token) => {
		try {
			return [parseChord(token)];
		} catch {
			return [];
		}
	});
	ownedCache.set(value, owned);
	return owned;
}
/** Whether an element on the focus path owns this key (K92). */
function ownsKey(elements, stroke, platform) {
	for (const el of elements) {
		const value = el.getAttribute(OWNS_ATTR);
		if (value === null) continue;
		const owned = parseOwned(value);
		if (owned === "*" || owned.some((chord) => matchChord(chord, stroke, platform))) return true;
	}
	return false;
}
/**
* Connects `keyboard` to a document until `detach`
* (`attachKeyboard(kb, { document, layers })`). Returns a no-op attachment
* where there is no DOM (SSR).
*/
function attachKeyboard(keyboard, options = {}) {
	const doc = options.document ?? (typeof document === "undefined" ? void 0 : document);
	const keyState = createKeyState(keyboard.platform);
	if (!doc) return {
		keys: keyState,
		modality: () => "pointer",
		observe: () => () => {},
		detach() {}
	};
	const capture = options.capture ?? true;
	const now = options.now ?? (() => Date.now());
	const { layers } = options;
	const observers = /* @__PURE__ */ new Set();
	const onDispatch = (dispatch) => {
		options.onDispatch?.(dispatch);
		for (const observer of observers) observer(dispatch);
	};
	const modality = trackModality(doc, { attribute: options.modalityAttribute ?? true });
	const view = doc.defaultView;
	const owned = /* @__PURE__ */ new Map();
	const setKey = (key, value) => {
		const current = owned.get(key);
		if (current && current.value === value) return;
		current?.dispose();
		if (value === void 0) {
			owned.delete(key);
			return;
		}
		owned.set(key, {
			value,
			dispose: keyboard.context.set(key, value)
		});
	};
	let focusTarget;
	const syncFocus = (elements) => {
		const target = elements[0] ?? null;
		if (target === focusTarget) return;
		focusTarget = target;
		setKey(BUILT_IN_CONTEXT_KEYS.inputFocus, isEditablePath(elements));
		setKey(BUILT_IN_CONTEXT_KEYS.focusedRegion, elements.find((el) => el.hasAttribute("data-kb-region"))?.getAttribute("data-kb-region") ?? "");
		const scopes = new Set(attributeTokens(elements, SCOPE_ATTR).map((name) => `${SCOPE_PREFIX}${name}`));
		for (const key of owned.keys()) if (key.startsWith("scope.") && !scopes.has(key)) setKey(key, void 0);
		for (const key of scopes) setKey(key, true);
	};
	const syncLayers = () => {
		const top = layers?.activeLayerId() ?? null;
		setKey(BUILT_IN_CONTEXT_KEYS.overlayOpen, top !== null);
		setKey(BUILT_IN_CONTEXT_KEYS.overlay, top ?? "");
	};
	setKey(BUILT_IN_CONTEXT_KEYS.platform, keyboard.platform);
	setKey(BUILT_IN_CONTEXT_KEYS.modality, modality.current());
	syncLayers();
	const disposers = [];
	if (options.route) {
		const route = options.route;
		disposers.push(keyboard.context.provide({
			keys: [BUILT_IN_CONTEXT_KEYS.route],
			get: () => route()
		}));
	}
	if (layers?.subscribe) disposers.push(layers.subscribe(syncLayers));
	disposers.push(modality.subscribe((next) => setKey(BUILT_IN_CONTEXT_KEYS.modality, next)));
	let timer = null;
	const schedule = () => {
		if (timer !== null) clearTimeout(timer);
		timer = null;
		const deadline = keyboard.pendingDeadline();
		if (deadline === null) return;
		timer = setTimeout(() => {
			timer = null;
			const decision = keyboard.tick();
			if (decision) onDispatch({
				stroke: null,
				decision
			});
			schedule();
		}, Math.max(0, deadline - now()));
	};
	disposers.push(keyboard.subscribe((kind) => kind === "pending" && schedule()));
	const hub = hubFor(doc, capture);
	const entry = {
		track(event) {
			keyState.track(strokeFromEvent(event));
		},
		dispatch(event, elements) {
			const keyStroke = strokeFromEvent(event, hub.composing);
			syncFocus(elements);
			syncLayers();
			if (ownsKey(elements, keyStroke, keyboard.platform)) {
				onDispatch({
					stroke: keyStroke,
					decision: {
						outcome: "ignored",
						reason: "owned",
						consume: false
					}
				});
				return false;
			}
			const env = {
				editable: isEditablePath(elements),
				defaultPrevented: event.defaultPrevented,
				overlay: layers?.activeLayerId() ?? null
			};
			const explanation = observers.size > 0 ? keyboard.explain(keyStroke, env) : void 0;
			const decision = keyboard.handle(keyStroke, env);
			onDispatch(explanation ? {
				stroke: keyStroke,
				decision,
				env,
				explanation
			} : {
				stroke: keyStroke,
				decision,
				env
			});
			return decision.consume;
		}
	};
	hub.entries = [...hub.entries, entry];
	const onFocusIn = (event) => {
		const elements = eventElements(event);
		syncFocus(elements);
		const [target] = elements;
		if (options.reveal && target && modality.current() === "keyboard") revealElement(target);
	};
	const onFocusOut = (event) => {
		if ("relatedTarget" in event && event.relatedTarget === null) syncFocus([]);
	};
	const onBlur = () => keyState.reset();
	const onVisibility = () => {
		if (doc.visibilityState === "hidden") keyState.reset();
	};
	doc.addEventListener("focusin", onFocusIn, true);
	doc.addEventListener("focusout", onFocusOut, true);
	doc.addEventListener("visibilitychange", onVisibility);
	view?.addEventListener("blur", onBlur);
	let detached = false;
	return {
		keys: keyState,
		modality: () => modality.current(),
		observe(listener) {
			observers.add(listener);
			return () => {
				observers.delete(listener);
			};
		},
		detach() {
			if (detached) return;
			detached = true;
			hub.entries = hub.entries.filter((other) => other !== entry);
			releaseHub(doc, capture, hub);
			if (timer !== null) clearTimeout(timer);
			doc.removeEventListener("focusin", onFocusIn, true);
			doc.removeEventListener("focusout", onFocusOut, true);
			doc.removeEventListener("visibilitychange", onVisibility);
			view?.removeEventListener("blur", onBlur);
			for (const dispose of disposers) dispose();
			for (const { dispose } of owned.values()) dispose();
			owned.clear();
			modality.release();
		}
	};
}
/** Marks `el` as the scope `name` (K27, K131) until the returned function is called: bindings with `when: "scope.<name>"` fire only while focus is inside it. */
function elementScope(el, name) {
	const before = el.getAttribute(SCOPE_ATTR);
	el.setAttribute(SCOPE_ATTR, before ? `${before} ${name}` : name);
	return () => {
		const rest = (el.getAttribute("data-kb-scope") ?? "").split(/\s+/).filter((token) => token.length > 0 && token !== name);
		if (rest.length > 0) el.setAttribute(SCOPE_ATTR, rest.join(" "));
		else el.removeAttribute(SCOPE_ATTR);
	};
}
/** The `when` clause for a scope: `scope.<name>` (K27). */
function scopeWhen(name) {
	return `${SCOPE_PREFIX}${name}`;
}
//#endregion
export { BUILT_IN_CONTEXT_KEYS, attachKeyboard, elementScope, ownsKey, scopeWhen };
