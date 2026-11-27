"use client";
import { createSwipeGesture, isSwipeIgnoredTarget } from "../../dom/swipe.js";
import * as React from "react";
//#region src/react/toast/use-toast-swipe.ts
const REST = {
	swiping: false,
	direction: void 0,
	dismissed: false,
	offset: {
		x: 0,
		y: 0
	},
	initial: {
		x: 0,
		y: 0,
		scale: 1
	}
};
const SWIPE_IGNORE_LEGACY = "[data-swipe-ignore]";
function swipeInputOf(event) {
	return {
		nativeEvent: event.nativeEvent,
		touchLike: false,
		fromTouchEvent: false,
		x: event.clientX,
		y: event.clientY,
		buttons: event.buttons,
		button: event.button,
		pointerId: event.pointerId,
		timeStamp: event.timeStamp,
		target: event.target,
		currentTarget: event.currentTarget,
		defaultPrevented: event.defaultPrevented,
		preventDefault: () => event.preventDefault()
	};
}
/** A toast's swipe-to-dismiss gesture, driven by pointer events on its element; spread `handlers` on the element. */
function useToastSwipe(options) {
	const [snapshot, setSnapshot] = React.useState(REST);
	const latest = React.useRef(options);
	latest.current = options;
	const gestureRef = React.useRef(null);
	if (gestureRef.current === null) gestureRef.current = createSwipeGesture({
		element: () => latest.current.element(),
		enabled: () => latest.current.enabled,
		directions: () => latest.current.directions,
		canStart: (_position, { nativeEvent }) => {
			const target = nativeEvent.target instanceof Element ? nativeEvent.target : null;
			return !isSwipeIgnoredTarget(target) && !target?.closest(SWIPE_IGNORE_LEGACY) && !target?.closest("[role=\"button\"]");
		},
		swipeThreshold: (element, direction) => {
			const threshold = latest.current.swipeThreshold;
			return typeof threshold === "function" ? threshold(element, direction) : threshold ?? 40;
		},
		onSwipeStart: () => latest.current.onSwipeStart?.(),
		onRelease: (info) => latest.current.onRelease?.(info),
		onChange: setSnapshot,
		onDismiss: (_event, { direction }) => latest.current.onDismiss(direction)
	});
	const gesture = gestureRef.current;
	return {
		snapshot,
		handlers: React.useMemo(() => ({
			onPointerDown: (event) => {
				if (event.button !== 0) return;
				gesture.start(swipeInputOf(event));
			},
			onPointerMove: (event) => gesture.move(swipeInputOf(event)),
			onPointerUp: (event) => gesture.end(swipeInputOf(event)),
			onPointerCancel: () => gesture.reset()
		}), [gesture])
	};
}
//#endregion
export { useToastSwipe };
