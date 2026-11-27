import { DRAGGABLE_ATTR, HANDLE_FOR_ATTR, draggableById, eventElements, ownedBy, pointerKindOf, supportsPointerEvents } from "./env.js";
import { PRESSING_ATTR, ROOT_STATE_ATTR, ensureBaseStyle } from "./styles.js";
import { pressHitsInteractive } from "./interactive.js";
import { installHoneypot } from "./honeypot.js";
//#region src/dom/pointer-sensor.ts
/** `requestAnimationFrame` as a `FrameScheduler`. */
const animationFrame = (callback) => {
	const id = requestAnimationFrame(() => callback());
	return () => cancelAnimationFrame(id);
};
/** A short buzz when a touch long-press turns into a drag (D11), where the device supports it. */
const LONG_PRESS_VIBRATE_MS = 10;
/** Primary mouse button; other buttons (context, middle) never drag. */
const PRIMARY_BUTTON = 0;
function keysOf(e) {
	return {
		alt: e.altKey,
		ctrl: e.ctrlKey,
		meta: e.metaKey,
		shift: e.shiftKey
	};
}
function sameKeys(a, b) {
	return a.alt === b.alt && a.ctrl === b.ctrl && a.meta === b.meta && a.shift === b.shift;
}
/**
* The draggable a press lands on and the element that bounds it for D18, or
* null when the press does not start a drag: no draggable on the path, a
* draggable with handles pressed outside them, or an interactive child hit.
*/
function resolvePress(path, engineId) {
	const first = path.find((el) => el.hasAttribute("data-dnd-draggable") || el.hasAttribute("data-dnd-handle-for"));
	const forId = first && !first.hasAttribute("data-dnd-draggable") ? first.getAttribute(HANDLE_FOR_ATTR) : null;
	if (first && forId) {
		const target = draggableById(first.ownerDocument, forId, engineId);
		if (!target || pressHitsInteractive(path, first)) return null;
		return {
			id: forId,
			source: target
		};
	}
	const source = first;
	const id = source?.getAttribute(DRAGGABLE_ATTR);
	if (!source || !id || engineId !== void 0 && !ownedBy(source, engineId)) return null;
	let boundary = source;
	if (source.querySelector(`[data-dnd-handle]`)) {
		const handle = path.find((el) => el.hasAttribute("data-dnd-handle") && source.contains(el));
		if (!handle) return null;
		boundary = handle;
	}
	if (pressHitsInteractive(path, boundary)) return null;
	return {
		id,
		source
	};
}
/** The pointer sensor; see the file header. Attaches nothing on a server or without Pointer Events. */
function pointerSensor(options = {}) {
	return { attach(ctx) {
		if (!supportsPointerEvents()) return () => {};
		const root = options.root ?? document;
		const doc = root instanceof Document ? root : root.ownerDocument;
		if (!doc) return () => {};
		const view = doc.defaultView ?? window;
		const schedule = options.schedule ?? animationFrame;
		const vibrate = options.vibrate ?? 10;
		let press = null;
		/** IME composition in progress (D147): a press then belongs to the text field. */
		let composing = false;
		const setRootState = (value) => {
			if (value === null) doc.documentElement.removeAttribute(ROOT_STATE_ATTR);
			else doc.documentElement.setAttribute(ROOT_STATE_ATTR, value);
		};
		const flush = () => {
			const p = press;
			if (!p) return;
			p.cancelFrame?.();
			p.cancelFrame = null;
			ctx.move(p.latest, p.keys);
			sync();
		};
		/** Mirrors the engine phase onto the DOM and the press: capture on activation, cleanup once idle. */
		const sync = () => {
			const p = press;
			if (!p) return;
			const phase = ctx.getState().phase;
			if (phase === "idle") {
				cleanup();
				return;
			}
			if (phase === "dragging" && !p.captured) {
				p.captured = true;
				p.source.removeAttribute(PRESSING_ATTR);
				setRootState("dragging");
				try {
					p.source.setPointerCapture(p.pointerId);
				} catch {}
				if (p.kind === "touch" && vibrate !== false && ctx.activationFor("touch").kind === "delay") view.navigator.vibrate?.(vibrate);
			}
		};
		const onMove = (e) => {
			const p = press;
			if (!p || e.pointerId !== p.pointerId) return;
			p.latest = {
				x: e.clientX,
				y: e.clientY
			};
			p.keys = keysOf(e);
			if (!p.cancelFrame) p.cancelFrame = schedule(flush);
		};
		const suppressClick = () => {
			const kill = (ev) => {
				ev.preventDefault();
				ev.stopPropagation();
			};
			view.addEventListener("click", kill, {
				capture: true,
				once: true
			});
			setTimeout(() => view.removeEventListener("click", kill, true), 0);
		};
		const onUp = (e) => {
			const p = press;
			if (!p || e.pointerId !== p.pointerId) return;
			p.latest = {
				x: e.clientX,
				y: e.clientY
			};
			flush();
			if (ctx.getState().phase === "dragging") {
				suppressClick();
				if (p.kind === "mouse" && options.honeypot !== false) installHoneypot(doc, p.latest);
			}
			cleanup();
			ctx.release();
		};
		const lose = (e) => {
			const p = press;
			if (!p || e.pointerId !== p.pointerId) return;
			cleanup();
			ctx.cancel("pointer-lost");
		};
		const onKey = (e) => {
			const p = press;
			if (!p) return;
			if (e.type === "keydown" && e.key === "Escape") {
				e.preventDefault();
				e.stopPropagation();
				cleanup();
				ctx.cancel("escape");
				return;
			}
			const keys = keysOf(e);
			if (sameKeys(keys, p.keys)) return;
			p.keys = keys;
			ctx.setKeys(keys);
		};
		const onBlur = () => {
			if (!press) return;
			cleanup();
			ctx.cancel("pointer-lost");
		};
		const onVisibility = () => {
			if (doc.visibilityState === "hidden") onBlur();
		};
		/** D139: once a touch drag is live, the page must not pan; before activation it still may. */
		const onTouchMove = (e) => {
			if (press?.kind === "touch" && ctx.getState().phase === "dragging" && e.cancelable) e.preventDefault();
		};
		/** A long-press opens the context menu or the iOS callout; neither may interrupt a press. */
		const onContextMenu = (e) => {
			if (press) e.preventDefault();
		};
		/** No text selection while a press or drag is live (done here, not with a root-wide CSS rule: see styles.ts). */
		const onSelectStart = (e) => {
			if (press) e.preventDefault();
		};
		/** Native HTML5 drag of an image or link inside the source would steal the pointer stream. */
		const onNativeDragStart = (e) => {
			if (press) e.preventDefault();
		};
		const listen = (on) => {
			if (on) {
				view.addEventListener("pointermove", onMove, true);
				view.addEventListener("pointerup", onUp, true);
				view.addEventListener("pointercancel", lose, true);
				view.addEventListener("keydown", onKey, true);
				view.addEventListener("keyup", onKey, true);
				view.addEventListener("blur", onBlur);
				view.addEventListener("contextmenu", onContextMenu, true);
				view.addEventListener("dragstart", onNativeDragStart, true);
				doc.addEventListener("selectstart", onSelectStart, true);
				doc.addEventListener("visibilitychange", onVisibility);
				view.addEventListener("touchmove", onTouchMove, {
					capture: true,
					passive: false
				});
				return;
			}
			view.removeEventListener("pointermove", onMove, true);
			view.removeEventListener("pointerup", onUp, true);
			view.removeEventListener("pointercancel", lose, true);
			view.removeEventListener("keydown", onKey, true);
			view.removeEventListener("keyup", onKey, true);
			view.removeEventListener("blur", onBlur);
			view.removeEventListener("contextmenu", onContextMenu, true);
			view.removeEventListener("dragstart", onNativeDragStart, true);
			doc.removeEventListener("selectstart", onSelectStart, true);
			doc.removeEventListener("visibilitychange", onVisibility);
			view.removeEventListener("touchmove", onTouchMove, true);
		};
		function cleanup() {
			const p = press;
			if (!p) return;
			press = null;
			p.cancelFrame?.();
			if (p.timer !== void 0) clearTimeout(p.timer);
			p.source.removeAttribute(PRESSING_ATTR);
			p.source.removeEventListener("lostpointercapture", onLostCapture);
			setRootState(null);
			listen(false);
		}
		/** Capture lost without a pointerup first (the element was removed, or the browser took the pointer): `pointer-lost`. */
		function onLostCapture(e) {
			if (e instanceof PointerEvent) lose(e);
		}
		const onDown = (event) => {
			if (!(event instanceof PointerEvent)) return;
			if (press || composing) return;
			if (event.pointerType === "mouse" && event.button !== PRIMARY_BUTTON) return;
			const hit = resolvePress(eventElements(event), ctx.engineId);
			if (!hit) return;
			const kind = pointerKindOf(event.pointerType);
			const pointer = {
				x: event.clientX,
				y: event.clientY
			};
			const keys = keysOf(event);
			if (!ctx.press({
				id: hit.id,
				pointer,
				kind,
				keys
			})) return;
			ensureBaseStyle(doc);
			const p = {
				pointerId: event.pointerId,
				kind,
				source: hit.source,
				latest: pointer,
				keys,
				cancelFrame: null,
				timer: void 0,
				captured: false
			};
			press = p;
			setRootState("pending");
			listen(true);
			hit.source.addEventListener("lostpointercapture", onLostCapture);
			const constraint = ctx.activationFor(kind);
			if (constraint.kind === "delay") {
				hit.source.setAttribute(PRESSING_ATTR, "");
				p.timer = setTimeout(() => {
					ctx.tick();
					sync();
				}, constraint.delay);
			}
			sync();
		};
		const onCompositionStart = () => {
			composing = true;
		};
		const onCompositionEnd = () => {
			composing = false;
		};
		root.addEventListener("pointerdown", onDown, true);
		root.addEventListener("compositionstart", onCompositionStart, true);
		root.addEventListener("compositionend", onCompositionEnd, true);
		return () => {
			if (press) {
				cleanup();
				ctx.cancel("programmatic");
			}
			root.removeEventListener("pointerdown", onDown, true);
			root.removeEventListener("compositionstart", onCompositionStart, true);
			root.removeEventListener("compositionend", onCompositionEnd, true);
		};
	} };
}
//#endregion
export { LONG_PRESS_VIBRATE_MS, animationFrame, pointerSensor, resolvePress };
