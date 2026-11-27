import { createHoverIntent } from "../core/hover-intent.js";
import { createSafePolygon } from "../core/safe-polygon.js";
import { composedContains } from "./tabbable.js";
import { eventTargetElement, isElementNode } from "./node-type.js";
//#region src/dom/hover-intent.ts
function toRect(rect) {
	return {
		x: rect.x,
		y: rect.y,
		width: rect.width,
		height: rect.height,
		left: rect.left,
		right: rect.right,
		top: rect.top,
		bottom: rect.bottom
	};
}
/** True for an interactive element that itself opens something: a pointer press on it must keep the popup open while its own popup is up. */
function isInteractiveElement(element) {
	return element?.closest("a, button, input, select, textarea, summary, [tabindex], [role=button], [role=link]") != null;
}
/** Creates the hover listeners for one popup: mouse events become hover-intent calls, and the safe polygon decides a leave on the way into the popup. */
function createHoverTargets(options) {
	let pointerType;
	let interactedInside = false;
	/** The pointer left the popup while a popup nested in it was open: the close that leave would have made waits for the child to close. */
	let leftWithOpenChild = false;
	/** The live polygon: its document listener and the timer of an `arm` verdict. */
	let polygon = null;
	/** The polygon's last sample was between the trigger and the popup, over neither. */
	let transit = false;
	let armTimer = null;
	/** The last mouse event and the trigger it came from, for the change details the callbacks hand on. */
	let lastEvent;
	let lastTrigger;
	const intent = createHoverIntent({
		...options,
		scheduler: options.scheduler ?? timerScheduler,
		isClickLikeOpen: () => options.openedByPress() || interactedInside,
		open: () => options.open(lastEvent, lastTrigger),
		close: () => options.close(lastEvent, lastTrigger)
	});
	function clearArm() {
		if (armTimer !== null) clearTimeout(armTimer);
		armTimer = null;
	}
	function stopPolygon() {
		clearArm();
		transit = false;
		if (polygon) polygon.doc.removeEventListener("mousemove", polygon.listener, true);
		polygon = null;
	}
	function startPolygon(trigger, leave) {
		const floating = options.floating();
		const side = options.side();
		if (!options.safePolygon() || !floating || side === null) return false;
		const judge = createSafePolygon({
			side,
			x: leave.clientX,
			y: leave.clientY,
			hasOpenChild: () => options.hasOpenChild?.() ?? false
		});
		const doc = trigger.ownerDocument;
		const close = () => {
			stopPolygon();
			if (!options.openedByPress() && !interactedInside) intent.closeWithDelay(pointerType);
		};
		const listener = (event) => {
			lastEvent = event;
			clearArm();
			const current = options.floating();
			if (!current) return;
			const target = eventTargetElement(event);
			const related = event.relatedTarget;
			const overFloating = composedContains(current, target);
			const overReference = composedContains(trigger, target);
			const leaveIntoFloating = event.type === "mouseleave" && isElementNode(related) && composedContains(current, related);
			const verdict = judge({
				clientX: event.clientX,
				clientY: event.clientY,
				time: typeof performance === "undefined" ? 0 : performance.now(),
				type: event.type === "mouseleave" ? "leave" : "move",
				overFloating,
				overReference,
				leaveIntoFloating
			}, toRect(trigger.getBoundingClientRect()), toRect(current.getBoundingClientRect()));
			transit = verdict !== "close" && (event.type === "mouseleave" ? !leaveIntoFloating : !overFloating && !overReference);
			if (verdict === "close") close();
			else if (verdict === "arm") armTimer = setTimeout(close, 40);
		};
		stopPolygon();
		polygon = {
			listener,
			doc
		};
		doc.addEventListener("mousemove", listener, true);
		listener(leave);
		return true;
	}
	return {
		intent,
		inTransit: () => polygon !== null && transit,
		attachTrigger(trigger) {
			const onPointer = (event) => {
				pointerType = event.pointerType;
			};
			const onEnter = (event) => {
				lastEvent = event;
				lastTrigger = trigger;
				stopPolygon();
				leftWithOpenChild = false;
				if (options.isOtherTrigger?.(trigger) && intent.retarget(pointerType)) {
					options.open(event, trigger);
					return;
				}
				intent.enter(pointerType);
			};
			const onMove = (event) => {
				lastEvent = event;
				lastTrigger = trigger;
				intent.move(pointerType);
			};
			const onLeave = (event) => {
				lastEvent = event;
				lastTrigger = trigger;
				if (options.openedByPress() || interactedInside) {
					stopPolygon();
					return;
				}
				stopPolygon();
				if (!options.isOpen() && !options.isClosing()) {
					intent.leave(pointerType);
					return;
				}
				if (isMouseLikeType(pointerType) && startPolygon(trigger, event)) return;
				const floating = options.floating();
				const related = event.relatedTarget;
				if (!isMouseLikeType(pointerType) && isElementNode(related) && floating && composedContains(floating, related)) return;
				intent.leave(pointerType);
			};
			trigger.addEventListener("pointerdown", onPointer);
			trigger.addEventListener("pointerenter", onPointer);
			trigger.addEventListener("mouseenter", onEnter);
			trigger.addEventListener("mousemove", onMove);
			trigger.addEventListener("mouseleave", onLeave);
			return () => {
				trigger.removeEventListener("pointerdown", onPointer);
				trigger.removeEventListener("pointerenter", onPointer);
				trigger.removeEventListener("mouseenter", onEnter);
				trigger.removeEventListener("mousemove", onMove);
				trigger.removeEventListener("mouseleave", onLeave);
				stopPolygon();
			};
		},
		attachPopup(popup) {
			const onEnter = () => {
				leftWithOpenChild = false;
				intent.enterPopup();
			};
			const onLeave = (event) => {
				lastEvent = event;
				if (options.hasOpenChild?.()) {
					leftWithOpenChild = true;
					return;
				}
				if (polygon) {
					polygon.listener(event);
					return;
				}
				if (options.openedByPress() || interactedInside) return;
				const related = event.relatedTarget;
				if (isElementNode(related) && composedContains(popup, related)) return;
				intent.closeWithDelay(pointerType);
			};
			const onPress = (event) => {
				const target = eventTargetElement(event);
				interactedInside = isInteractiveElement(target) && target?.closest("[aria-haspopup]") != null;
			};
			popup.addEventListener("mouseenter", onEnter);
			popup.addEventListener("mouseleave", onLeave);
			popup.addEventListener("pointerdown", onPress, true);
			return () => {
				popup.removeEventListener("mouseenter", onEnter);
				popup.removeEventListener("mouseleave", onLeave);
				popup.removeEventListener("pointerdown", onPress, true);
			};
		},
		childClosed() {
			if (!leftWithOpenChild) return;
			leftWithOpenChild = false;
			if (options.openedByPress() || interactedInside) return;
			intent.closeWithDelay(pointerType);
		},
		openChanged(open, byHover) {
			intent.openChanged(open, byHover);
			if (!open) {
				leftWithOpenChild = false;
				stopPolygon();
				interactedInside = false;
				pointerType = void 0;
			}
		},
		dispose() {
			stopPolygon();
			intent.dispose();
		}
	};
}
const timerScheduler = { start(ms, fn) {
	const handle = setTimeout(fn, ms);
	return () => clearTimeout(handle);
} };
function isMouseLikeType(type) {
	return type === void 0 || type === "" || type === "mouse";
}
//#endregion
export { createHoverTargets };
