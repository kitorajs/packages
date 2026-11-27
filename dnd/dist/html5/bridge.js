import { DROPPABLE_ATTR, eventElements, hasDom } from "../dom/env.js";
import { SOURCE_STATE_ATTR, ensurePresentationStyle } from "../dom/styles.js";
import { toRect } from "../dom/measure.js";
import { createDropIndicator } from "../dom/indicator.js";
import { acceptsInfo, filterPayload, hasNativeKind, infoOf, isEmptyPayload, readPayload, sameInfo } from "./payload.js";
import { NATIVE_ACTIVE_ATTR, NATIVE_SOURCE_ATTR, NATIVE_TARGET_ATTR, ensureNativeStyle } from "./styles.js";
//#region src/html5/bridge.ts
/** The id of the transient source an inbound drag registers; never collides with an app id that avoids the `dnd:` prefix. */
const NATIVE_SOURCE_ID = "dnd:native";
/** `MoveOp.from.container` of an inbound drop: the outside world. */
const NATIVE_CONTAINER = "dnd:external";
/** The default source `type` of an inbound drag, for targets' `accepts` lists (D56). */
const NATIVE_TYPE = "native";
/**
* The private `DataTransfer` type every outbound drag sets: Firefox starts no
* drag without data (D141), and it tells the bridge's own drag apart from an
* external one.
*/
const NATIVE_PRIVATE_MIME = "application/x-dnd-kit-source";
/**
* How long a leave with no in-page `relatedTarget` waits for the next
* `dragover` before the drag counts as gone (D140). Browsers repeat `dragover`
* every ~50 ms while the pointer is over the page, even standing still.
*/
const LEAVE_GRACE_MS = 200;
/** Where an outbound drag's pointer goes once it left the window: far from every target, so the default `pointerWithin` hits nothing. */
const OUTSIDE = {
	x: -1e6,
	y: -1e6
};
/**
* Drag events whose cursor a bridge already set to an accepting effect. Every
* bridge on a page (one per engine) sees every drag event; the one over its
* own target wins, so another bridge's "none" never blocks its drop.
*/
const claimedEvents = /* @__PURE__ */ new WeakSet();
/** Sets the cursor for `e`: an accepting effect always, "none" only when no other bridge accepted this event. */
function setDropEffect(e, dt, effect) {
	if (effect !== "none") {
		claimedEvents.add(e);
		dt.dropEffect = effect;
	} else if (!claimedEvents.has(e)) dt.dropEffect = "none";
}
/** Every `NativeDrag` the bridge created; `isNativeDrag` checks membership, so no cast is ever needed. */
const nativeDrags = /* @__PURE__ */ new WeakSet();
/** True when `value` is a bridge `NativeDrag`: how `onMove` and `accept` tell a native drag from an in-page one. */
function isNativeDrag(value) {
	return typeof value === "object" && value !== null && nativeDrags.has(value);
}
/** The native drag behind `source`, or null for an in-page drag. */
function nativeDragOf(source) {
	return source.kind === "native" && isNativeDrag(source.data) ? source.data : null;
}
/**
* A target's rules for native drags from a filter: during the drag it takes
* what `acceptsInfo` allows (reject feedback otherwise), and at drop it refuses
* (reason `invalid`) when `filterPayload` leaves nothing. In-page drags go to
* `otherwise`, default "take".
*/
function nativeTarget(filter = {}, otherwise = () => true) {
	return {
		accept: (source) => isNativeDrag(source.data) ? acceptsInfo(source.data.info(), filter) : otherwise(source),
		acceptDrop(source) {
			if (!isNativeDrag(source.data)) return true;
			const payload = source.data.payload();
			return payload !== null && !isEmptyPayload(filterPayload(payload, filter).accepted);
		}
	};
}
function keysOf(e) {
	return {
		alt: e.altKey,
		ctrl: e.ctrlKey,
		meta: e.metaKey,
		shift: e.shiftKey
	};
}
/** Wires native drag events on `dnd`'s document to its engine; see the file header. */
function attachNativeBridge(dnd, options) {
	if (!hasDom()) throw new Error("dnd/html5: attachNativeBridge needs a DOM; call it in the browser, after mount");
	const doc = document;
	const engine = dnd.engine;
	const graceMs = options.leaveGraceMs ?? 200;
	const wantedKinds = options.kinds;
	ensureNativeStyle(doc);
	let inbound = null;
	let outbound = null;
	let lastPointer = null;
	let leaveTimer = null;
	let enteredThisTask = false;
	let marked = null;
	let indicator = null;
	const pointOf = (e) => {
		if (e.clientX === 0 && e.clientY === 0 && lastPointer) return lastPointer;
		return {
			x: e.clientX,
			y: e.clientY
		};
	};
	const mark = (el, value) => {
		if (marked && marked !== el) marked.removeAttribute(NATIVE_TARGET_ATTR);
		marked = el;
		if (el && el.getAttribute("data-dnd-native") !== value) el.setAttribute(NATIVE_TARGET_ATTR, value);
	};
	const clearFeedback = () => {
		mark(null, "accept");
		indicator?.hide();
	};
	/** The registered drop target under the event, innermost first, across shadow roots. */
	const hoveredTarget = (e) => {
		for (const el of eventElements(e)) {
			const id = el.getAttribute(DROPPABLE_ATTR);
			if (id !== null && dnd.targetOf(id)?.el === el) return el;
		}
		return null;
	};
	/** Paints accept / reject for the current state and returns the cursor for it. */
	const feedback = (e, accepted) => {
		const over = engine.getState().over;
		const target = over ? dnd.targetOf(over.id) : void 0;
		if (over && target) {
			mark(target.el, "accept");
			if (options.indicator !== false) {
				if (!indicator) {
					ensurePresentationStyle(doc);
					indicator = createDropIndicator({
						anchor: options.anchor,
						doc
					});
				}
				const spec = target.spec;
				indicator.show({
					el: target.el,
					rect: over.rect,
					position: over.position,
					axis: spec.kind === "item" ? spec.axis ?? "y" : "y",
					direction: spec.kind === "item" ? spec.direction ?? "ltr" : "ltr"
				});
			}
			return accepted;
		}
		indicator?.hide();
		const hovered = hoveredTarget(e);
		if (hovered) mark(hovered, "reject");
		else mark(null, "reject");
		return "none";
	};
	const clearLeave = () => {
		if (leaveTimer !== null) clearTimeout(leaveTimer);
		leaveTimer = null;
	};
	const setActive = (direction) => {
		if (direction) doc.documentElement.setAttribute(NATIVE_ACTIVE_ATTR, direction);
		else doc.documentElement.removeAttribute(NATIVE_ACTIVE_ATTR);
	};
	const cleanupInbound = () => {
		const record = inbound;
		inbound = null;
		clearLeave();
		clearFeedback();
		setActive(null);
		record?.unregister();
	};
	const cleanupOutbound = () => {
		const record = outbound;
		outbound = null;
		clearLeave();
		clearFeedback();
		setActive(null);
		record?.el.removeAttribute(SOURCE_STATE_ATTR);
	};
	const ownsDrag = () => {
		const source = engine.getState().source;
		return source !== null && (inbound !== null && source.id === "dnd:native" || outbound !== null && source.id === outbound.id);
	};
	/** A drag that ended with no `drop` in the page: over a target that means Escape, over nothing it was released outside. */
	const finishWithoutDrop = () => {
		clearLeave();
		if (!ownsDrag()) {
			cleanupInbound();
			cleanupOutbound();
			return;
		}
		if (engine.getState().over) engine.context.cancel("escape");
		else engine.context.release();
	};
	const startInbound = (e, dt) => {
		const types = Array.from(dt.types);
		if (types.includes("application/x-dnd-kit-source") || !hasNativeKind(types)) return false;
		const info = infoOf(dt);
		if (wantedKinds && !info.kinds.some((kind) => wantedKinds.includes(kind))) return false;
		if (engine.getState().phase !== "idle") return false;
		let record = null;
		const drag = {
			info: () => record?.info ?? info,
			payload: () => record?.payload ?? null
		};
		nativeDrags.add(drag);
		record = {
			info,
			payload: null,
			unregister: engine.registerDraggable({
				id: NATIVE_SOURCE_ID,
				container: NATIVE_CONTAINER,
				index: 0,
				type: options.type ?? "native",
				data: options.data(drag)
			})
		};
		inbound = record;
		const pointer = pointOf(e);
		lastPointer = pointer;
		if (!engine.context.press({
			id: "dnd:native",
			pointer,
			kind: "native",
			keys: keysOf(e)
		}) || engine.getState().source?.id !== "dnd:native") {
			cleanupInbound();
			return false;
		}
		setActive("inbound");
		return true;
	};
	const step = (e) => {
		const pointer = pointOf(e);
		lastPointer = pointer;
		engine.context.move(pointer, keysOf(e));
	};
	const onEnterOrOver = (e) => {
		const dt = e.dataTransfer;
		if (!dt) return;
		if (e.type === "dragenter") {
			enteredThisTask = true;
			setTimeout(() => {
				enteredThisTask = false;
			}, 0);
		}
		if (outbound) {
			clearLeave();
			e.preventDefault();
			step(e);
			setDropEffect(e, dt, feedback(e, engine.getState().operation));
			return;
		}
		if (!inbound) {
			if (!startInbound(e, dt)) return;
		} else if (e.type === "dragover") {
			const next = infoOf(dt);
			if (!sameInfo(next, inbound.info)) {
				inbound.info = next;
				engine.remeasure();
			}
		}
		clearLeave();
		e.preventDefault();
		step(e);
		setDropEffect(e, dt, feedback(e, options.dropEffect ?? "copy"));
	};
	const leaveNow = () => {
		leaveTimer = null;
		if (inbound) {
			finishWithoutDrop();
			return;
		}
		if (outbound) {
			engine.context.move(OUTSIDE);
			clearFeedback();
		}
	};
	const onLeave = (e) => {
		if (!inbound && !outbound) return;
		const related = e.relatedTarget;
		if (related instanceof Node && doc.contains(related)) return;
		if (enteredThisTask) return;
		const p = {
			x: e.clientX,
			y: e.clientY
		};
		const outside = p.x <= 0 || p.y <= 0 || p.x >= window.innerWidth || p.y >= window.innerHeight;
		clearLeave();
		if (outside) leaveNow();
		else leaveTimer = setTimeout(leaveNow, graceMs);
	};
	const onDrop = (e) => {
		const dt = e.dataTransfer;
		if (outbound) {
			e.preventDefault();
			clearLeave();
			outbound.dropped = true;
			step(e);
			engine.context.release();
			return;
		}
		if (!inbound || !dt) return;
		e.preventDefault();
		clearLeave();
		inbound.payload = readPayload(dt);
		step(e);
		engine.context.release();
	};
	const onDragEnd = () => {
		const record = outbound;
		if (!record || record.dropped) return;
		setTimeout(() => {
			if (outbound === record && !record.dropped) finishWithoutDrop();
		}, 0);
	};
	/** D143: pointer events never fire during a live native drag, so one means the drag broke without telling anyone. */
	const onPointer = () => {
		if (!inbound && !outbound) return;
		if (ownsDrag()) engine.context.cancel("pointer-lost");
		cleanupInbound();
		cleanupOutbound();
	};
	const onEnd = (event) => {
		if (event.source.kind !== "native") return;
		if (inbound && event.source.id === "dnd:native") cleanupInbound();
		if (outbound && event.source.id === outbound.id) cleanupOutbound();
	};
	const unmonitor = engine.monitor({
		onDragEnd: onEnd,
		onDragAbort: (source) => onEnd({
			source,
			reason: "programmatic",
			op: null,
			committed: false
		})
	});
	const listeners = [
		["dragenter", onEnterOrOver],
		["dragover", onEnterOrOver],
		["dragleave", onLeave],
		["drop", onDrop]
	];
	const controller = new AbortController();
	for (const [type, fn] of listeners) doc.addEventListener(type, (e) => isDragEvent(e) ? fn(e) : void 0, {
		capture: true,
		signal: controller.signal
	});
	doc.addEventListener("pointermove", onPointer, {
		capture: true,
		signal: controller.signal
	});
	doc.addEventListener("pointerdown", onPointer, {
		capture: true,
		signal: controller.signal
	});
	return {
		nativeDraggable(el, spec, draggableOptions = {}) {
			const previous = el.getAttribute("draggable");
			el.draggable = true;
			el.setAttribute(NATIVE_SOURCE_ATTR, spec.id);
			const unregister = engine.registerDraggable({
				...spec,
				getRect: () => toRect(el.getBoundingClientRect())
			});
			const local = new AbortController();
			el.addEventListener("dragstart", (e) => {
				const dt = e.dataTransfer;
				if (!dt || inbound || outbound || engine.getState().phase !== "idle") {
					e.preventDefault();
					return;
				}
				dt.effectAllowed = "all";
				dt.setData(NATIVE_PRIVATE_MIME, spec.id);
				const image = draggableOptions.dragImage?.(el);
				if (image) dt.setDragImage(image.element, image.x, image.y);
				const pointer = {
					x: e.clientX,
					y: e.clientY
				};
				lastPointer = pointer;
				if (!engine.context.press({
					id: spec.id,
					pointer,
					kind: "native",
					keys: keysOf(e)
				}) || engine.getState().source?.id !== spec.id) {
					e.preventDefault();
					return;
				}
				outbound = {
					id: spec.id,
					el,
					dropped: false
				};
				el.setAttribute(SOURCE_STATE_ATTR, "dragging");
				setActive("outbound");
			}, { signal: local.signal });
			el.addEventListener("dragend", onDragEnd, { signal: local.signal });
			return () => {
				local.abort();
				if (outbound?.el === el) {
					if (ownsDrag()) engine.context.cancel("programmatic");
					cleanupOutbound();
				}
				unregister();
				el.removeAttribute(NATIVE_SOURCE_ATTR);
				if (previous === null) el.removeAttribute("draggable");
				else el.setAttribute("draggable", previous);
			};
		},
		active: () => inbound ? "inbound" : outbound ? "outbound" : null,
		destroy() {
			if (ownsDrag()) engine.context.cancel("programmatic");
			cleanupInbound();
			cleanupOutbound();
			unmonitor();
			controller.abort();
			indicator?.destroy();
			indicator = null;
		}
	};
}
function isDragEvent(e) {
	return "dataTransfer" in e;
}
//#endregion
export { LEAVE_GRACE_MS, NATIVE_CONTAINER, NATIVE_PRIVATE_MIME, NATIVE_SOURCE_ID, NATIVE_TYPE, attachNativeBridge, isNativeDrag, nativeDragOf, nativeTarget };
