import { sameRect } from "../core/geometry.js";
import { EDGE_CURSORS, FOCUSED_ATTR, GESTURE_ATTR, RESIZABLE_ATTR, STATE_ATTR, WINDOW_ATTR } from "./attrs.js";
import { createGrips, createShield, createSnapPreview, ensureBaseStyle, gripBand, placeAt } from "./chrome.js";
import { desktopBounds, measureDesktop, toDesktopPoint } from "./coords.js";
import { resolvePress } from "./hit.js";
import { attachKeyboardModes } from "./keyboard-mode.js";
import { MOUSE_ACTIVATION_DISTANCE_PX, TOUCH_ACTIVATION_TOLERANCE_PX, animationFrame, applyModifiers, checkActivation, eventElements, pointerKindOf, supportsPointerEvents } from "@kitora/dnd";
//#region src/dom/desktop.ts
/** Keyboard modifiers a gesture option can name. */
const MODIFIER_KEYS = [
	"alt",
	"ctrl",
	"meta",
	"shift"
];
/**
* Click-vs-move thresholds (W5): the dnd kit's mouse and pen distance, so a
* title-bar click and a list-row click feel the same. Touch uses a distance
* too (the dnd kit's long-press is for rows that must still scroll): drag
* regions are `touch-action: none`, so a finger on a title bar never pans.
*/
const WINDOW_ACTIVATION = {
	mouse: {
		kind: "distance",
		distance: MOUSE_ACTIVATION_DISTANCE_PX
	},
	pen: {
		kind: "distance",
		distance: MOUSE_ACTIVATION_DISTANCE_PX
	},
	touch: {
		kind: "distance",
		distance: TOUCH_ACTIVATION_TOLERANCE_PX
	}
};
/** Primary mouse button; the others (context menu, middle) never move a window. */
const PRIMARY_BUTTON = 0;
function keysOf(e) {
	return {
		alt: e.altKey,
		ctrl: e.ctrlKey,
		meta: e.metaKey,
		shift: e.shiftKey
	};
}
function held(keys, key) {
	return key !== null && keys[key];
}
/**
* Binds `manager` to `desktop` (W136). The desktop element is the positioning
* context: give it `position: relative` (or any non-static position) and a
* size; windows are absolutely positioned inside it in its unscaled pixels.
*/
function attachDesktop(manager, desktop, options = {}) {
	const doc = desktop.ownerDocument;
	const view = doc.defaultView;
	const schedule = options.schedule ?? animationFrame;
	const now = options.now ?? (() => performance.now());
	const moveModifier = options.moveModifier === void 0 ? "alt" : options.moveModifier;
	const noSnapModifier = options.noSnapModifier === void 0 ? "shift" : options.noSnapModifier;
	const fromCenterModifier = options.fromCenterModifier === void 0 ? "alt" : options.fromCenterModifier;
	const doubleClick = options.doubleClick ?? "maximize";
	const modifiers = options.modifiers ?? [];
	const activation = {
		...WINDOW_ACTIVATION,
		...options.activation
	};
	const windows = /* @__PURE__ */ new Map();
	const elements = /* @__PURE__ */ new Map();
	const ungrip = /* @__PURE__ */ new Map();
	const preview = createSnapPreview(doc);
	desktop.append(preview);
	ensureBaseStyle(desktop);
	let press = null;
	let lastClick = null;
	let nativeFullscreen = null;
	/**
	* The snapshot each element was last painted from. The core reuses a window's snapshot object while
	* nothing in it changed (W116), so an identical object means the element already shows it, and a
	* focus change rewrites only the windows whose z-index or focus moved instead of all of them: every
	* redundant write dirties style that the window's DOM focus move then has to flush (the W119 focus budget).
	*/
	const lastPainted = /* @__PURE__ */ new WeakMap();
	/** Paints `id` onto `el`; `force` repaints after something else wrote the element (mount, gesture end). */
	function writeWindow(id, el, force = false) {
		const w = manager.get(id);
		if (!w) return;
		if (!force && lastPainted.get(el) === w) return;
		lastPainted.set(el, w);
		el.setAttribute(STATE_ATTR, w.state);
		el.setAttribute(RESIZABLE_ATTR, String(w.capabilities.resizable));
		el.toggleAttribute(FOCUSED_ATTR, w.focused);
		if (!w.frame) {
			el.style.display = "none";
			return;
		}
		el.style.display = "";
		placeAt(el, w.frame);
		el.style.zIndex = w.z === null ? "" : String(w.z);
	}
	function sync() {
		for (const [id, el] of elements) {
			if (press?.gesture && press.target.id === id) continue;
			writeWindow(id, el);
		}
		if (nativeFullscreen !== null && manager.get(nativeFullscreen)?.state !== "fullscreen") {
			const el = elements.get(nativeFullscreen);
			nativeFullscreen = null;
			if (el && doc.fullscreenElement === el) doc.exitFullscreen();
		}
	}
	const unsubscribe = manager.subscribe(sync);
	function measure() {
		const next = desktopBounds(desktop);
		if (next.width === 0 || next.height === 0) return;
		if (options.insets === void 0 && sameRect(next, manager.getSnapshot().bounds)) return;
		manager.setBounds(next, options.insets);
	}
	const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => measure());
	observer?.observe(desktop);
	const onViewResize = () => measure();
	if (!observer) view?.addEventListener("resize", onViewResize);
	measure();
	function paint(p, rect) {
		const el = elements.get(p.target.id);
		if (!el || !p.base) return;
		el.style.transform = `translate3d(${rect.left - p.base.left}px, ${rect.top - p.base.top}px, 0)`;
		if (!p.painted || p.painted.width !== rect.width || p.painted.height !== rect.height) {
			el.style.width = `${rect.width}px`;
			el.style.height = `${rect.height}px`;
		}
		p.painted = rect;
	}
	function runFrame() {
		const p = press;
		if (!p?.gesture) return;
		p.cancelFrame = null;
		const point = toDesktopPoint(p.frame, p.latest.x, p.latest.y);
		if (p.gesture.kind === "resize") {
			paint(p, p.gesture.run.update(point, { fromCenter: held(p.keys, fromCenterModifier) }));
			return;
		}
		const transform = modifiers.length === 0 ? void 0 : (delta) => applyModifiers(modifiers, {
			transform: delta,
			pointer: point,
			origin: p.start,
			sourceRect: p.base
		});
		const next = p.gesture.run.update(point, {
			snap: !held(p.keys, noSnapModifier),
			transform
		});
		paint(p, next.rect);
		if (next.targetRect) {
			placeAt(preview, next.targetRect);
			preview.style.display = "";
		} else preview.style.display = "none";
	}
	function scheduleFrame(p) {
		if (p.cancelFrame === null) p.cancelFrame = schedule(runFrame);
	}
	function activate(p) {
		const run = p.target.kind === "resize" ? manager.beginResize(p.target.id, p.target.edge, p.start) : manager.beginMove(p.target.id, p.start);
		const el = elements.get(p.target.id);
		if (!run || !el) {
			finish(false);
			return;
		}
		p.gesture = "edge" in run ? {
			kind: "resize",
			run
		} : {
			kind: "move",
			run
		};
		p.base = manager.frameOf(p.target.id);
		el.setAttribute(GESTURE_ATTR, p.gesture.kind);
		el.style.willChange = "transform";
		const z = manager.zIndex(p.target.id) ?? 0;
		if (p.gesture.kind === "move") {
			el.style.zIndex = String(z + 1);
			preview.style.zIndex = String(z);
		}
		p.shield = createShield(doc, p.target.kind === "resize" ? EDGE_CURSORS[p.target.edge] : "default");
		desktop.append(p.shield);
		scheduleFrame(p);
	}
	/** Ends the press. `commit`: run a final frame at the release point and let the core commit; otherwise cancel. */
	function finish(commit) {
		const p = press;
		if (!p) return;
		press = null;
		removeListeners(p);
		p.cancelFrame?.();
		if (p.gesture) {
			if (commit) {
				press = p;
				runFrame();
				press = null;
				p.gesture.run.commit();
			} else p.gesture.run.cancel();
		}
		p.shield?.remove();
		preview.style.display = "none";
		const el = elements.get(p.target.id);
		if (el && p.gesture) {
			el.removeAttribute(GESTURE_ATTR);
			el.style.transform = "";
			el.style.willChange = "";
			writeWindow(p.target.id, el, true);
		}
	}
	function onClick(p) {
		if (p.target.kind !== "move" || !p.target.region) return;
		const at = now();
		const prev = lastClick;
		lastClick = {
			id: p.target.id,
			at,
			client: p.startClient
		};
		if (!prev || prev.id !== p.target.id || at - prev.at > 500) return;
		if (Math.hypot(p.startClient.x - prev.client.x, p.startClient.y - prev.client.y) > 6) return;
		lastClick = null;
		if (doubleClick === "maximize") manager.toggleMaximize(p.target.id);
		else if (doubleClick === "minimize") manager.minimize(p.target.id);
	}
	const onMove = (e) => {
		const p = press;
		if (!p || e.pointerId !== p.pointerId) return;
		p.latest = {
			x: e.clientX,
			y: e.clientY
		};
		p.keys = keysOf(e);
		if (p.gesture) {
			scheduleFrame(p);
			return;
		}
		const verdict = checkActivation(activation[p.kind], p.startClient, p.latest, now() - p.at);
		if (verdict === "activate") activate(p);
		else if (verdict === "abort") finish(false);
	};
	const onUp = (e) => {
		const p = press;
		if (!p || e.pointerId !== p.pointerId) return;
		p.latest = {
			x: e.clientX,
			y: e.clientY
		};
		p.keys = keysOf(e);
		if (!p.gesture) {
			finish(false);
			onClick(p);
			return;
		}
		finish(true);
	};
	const onCancel = (e) => {
		if (press && e.pointerId === press.pointerId) finish(false);
	};
	const onLostCapture = (e) => {
		if (press?.gesture && e instanceof PointerEvent && e.pointerId === press.pointerId) finish(false);
	};
	const onKey = (e) => {
		const p = press;
		if (!p) return;
		if (e.type === "keydown" && e.key === "Escape") {
			e.preventDefault();
			finish(false);
			return;
		}
		p.keys = keysOf(e);
		if (p.gesture) scheduleFrame(p);
	};
	const onBlur = () => finish(false);
	function addListeners(p) {
		view?.addEventListener("pointermove", onMove, true);
		view?.addEventListener("pointerup", onUp, true);
		view?.addEventListener("pointercancel", onCancel, true);
		view?.addEventListener("keydown", onKey, true);
		view?.addEventListener("keyup", onKey, true);
		view?.addEventListener("blur", onBlur);
		p.target.handle.addEventListener("lostpointercapture", onLostCapture);
	}
	function removeListeners(p) {
		view?.removeEventListener("pointermove", onMove, true);
		view?.removeEventListener("pointerup", onUp, true);
		view?.removeEventListener("pointercancel", onCancel, true);
		view?.removeEventListener("keydown", onKey, true);
		view?.removeEventListener("keyup", onKey, true);
		view?.removeEventListener("blur", onBlur);
		p.target.handle.removeEventListener("lostpointercapture", onLostCapture);
	}
	const onDown = (e) => {
		if (press || !e.isPrimary) return;
		if (e.pointerType === "mouse" && e.button !== PRIMARY_BUTTON) return;
		const keys = keysOf(e);
		const target = resolvePress(eventElements(e), windows, held(keys, moveModifier));
		if (!target) return;
		if (target.kind === "focus") {
			manager.focus(target.id);
			return;
		}
		const frame = measureDesktop(desktop);
		manager.focus(target.id);
		e.preventDefault();
		const client = {
			x: e.clientX,
			y: e.clientY
		};
		const p = {
			pointerId: e.pointerId,
			kind: pointerKindOf(e.pointerType),
			target,
			startClient: client,
			start: toDesktopPoint(frame, client.x, client.y),
			at: now(),
			frame,
			latest: client,
			keys,
			gesture: null,
			base: null,
			painted: null,
			shield: null,
			cancelFrame: null
		};
		press = p;
		addListeners(p);
		if (typeof target.handle.setPointerCapture === "function") try {
			target.handle.setPointerCapture(e.pointerId);
		} catch {}
		if (target.kind === "resize") activate(p);
	};
	const onFullscreenChange = () => {
		if (nativeFullscreen === null || doc.fullscreenElement === elements.get(nativeFullscreen)) return;
		const id = nativeFullscreen;
		nativeFullscreen = null;
		if (manager.get(id)?.state === "fullscreen") manager.restore(id);
	};
	if (supportsPointerEvents()) desktop.addEventListener("pointerdown", onDown, true);
	doc.addEventListener("fullscreenchange", onFullscreenChange);
	const detachModes = options.keyboardModes === false ? () => {} : attachKeyboardModes(manager, doc);
	return {
		element: desktop,
		mount(id, el) {
			el.setAttribute(WINDOW_ATTR, id);
			el.style.position = "absolute";
			el.style.boxSizing = "border-box";
			el.style.contain = "layout paint";
			windows.set(el, id);
			elements.set(id, el);
			if (options.grips !== false) ungrip.set(id, createGrips(el, gripBand(view)));
			writeWindow(id, el, true);
			return () => {
				if (press?.target.id === id) finish(false);
				ungrip.get(id)?.();
				ungrip.delete(id);
				windows.delete(el);
				if (elements.get(id) === el) elements.delete(id);
			};
		},
		measure,
		fullscreen(id) {
			if (!manager.fullscreen(id)) return false;
			const el = elements.get(id);
			if (el && typeof el.requestFullscreen === "function") {
				nativeFullscreen = id;
				el.requestFullscreen().catch(() => {
					if (nativeFullscreen === id) nativeFullscreen = null;
				});
			}
			return true;
		},
		gesture() {
			return press?.gesture ? {
				id: press.target.id,
				kind: press.gesture.kind
			} : null;
		},
		destroy() {
			finish(false);
			desktop.removeEventListener("pointerdown", onDown, true);
			doc.removeEventListener("fullscreenchange", onFullscreenChange);
			detachModes();
			view?.removeEventListener("resize", onViewResize);
			observer?.disconnect();
			unsubscribe();
			for (const remove of ungrip.values()) remove();
			ungrip.clear();
			windows.clear();
			elements.clear();
			preview.remove();
		}
	};
}
//#endregion
export { MODIFIER_KEYS, WINDOW_ACTIVATION, attachDesktop };
