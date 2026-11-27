"use client";
import { useStableCallback } from "./useStableCallback.js";
import * as React from "react";
//#region src/react/usePressAndHold.ts
const DEFAULT_TICK_DELAY = 60;
const DEFAULT_START_DELAY = 400;
const DEFAULT_SCROLL_DISTANCE = 8;
const TOUCH_TIMEOUT = 50;
const MAX_POINTER_MOVES_AFTER_TOUCH = 3;
/** A pen is treated like touch: a stylus tap must not force the software keyboard. */
function isTouchLikePointerType(pointerType) {
	return pointerType === "touch" || pointerType === "pen";
}
/** See the file comment. Returns the pointer handlers for the button and `shouldSkipClick(event)` for its click handler. */
function usePressAndHold(params) {
	const { disabled, readOnly = false, tick, onStop, tickDelay = DEFAULT_TICK_DELAY, startDelay = DEFAULT_START_DELAY, scrollDistance = DEFAULT_SCROLL_DISTANCE, elementRef } = params;
	const startTimeout = React.useRef(void 0);
	const tickInterval = React.useRef(void 0);
	const touchCheckTimeout = React.useRef(void 0);
	const isPressedRef = React.useRef(false);
	const movesAfterTouchRef = React.useRef(0);
	const downCoordsRef = React.useRef({
		x: 0,
		y: 0
	});
	const isTouchingButtonRef = React.useRef(false);
	const ignoreClickRef = React.useRef(false);
	const pointerTypeRef = React.useRef("");
	const releaseContextMenuRef = React.useRef(() => {});
	const releasePointerUpRef = React.useRef(() => {});
	const stopAutoChange = useStableCallback(() => {
		clearTimeout(touchCheckTimeout.current);
		clearTimeout(startTimeout.current);
		clearInterval(tickInterval.current);
		releaseContextMenuRef.current();
		releaseContextMenuRef.current = () => {};
		movesAfterTouchRef.current = 0;
	});
	const startAutoChange = useStableCallback((triggerEvent) => {
		stopAutoChange();
		releasePointerUpRef.current();
		const element = elementRef.current;
		if (!element) return;
		const win = element.ownerDocument.defaultView;
		if (!win) return;
		const handleContextMenu = (event) => event.preventDefault();
		const handlePointerUp = (event) => {
			isPressedRef.current = false;
			releasePointerUpRef.current();
			stopAutoChange();
			onStop?.(event);
		};
		win.addEventListener("contextmenu", handleContextMenu);
		win.addEventListener("pointerup", handlePointerUp, { once: true });
		win.addEventListener("pointercancel", handlePointerUp, { once: true });
		releaseContextMenuRef.current = () => win.removeEventListener("contextmenu", handleContextMenu);
		releasePointerUpRef.current = () => {
			win.removeEventListener("pointerup", handlePointerUp);
			win.removeEventListener("pointercancel", handlePointerUp);
		};
		if (!tick(triggerEvent)) {
			stopAutoChange();
			return;
		}
		startTimeout.current = setTimeout(() => {
			tickInterval.current = setInterval(() => {
				if (!tick(triggerEvent)) stopAutoChange();
			}, tickDelay);
		}, startDelay);
	});
	React.useEffect(() => () => {
		stopAutoChange();
		releasePointerUpRef.current();
	}, [stopAutoChange]);
	return {
		pointerHandlers: {
			onTouchStart() {
				isTouchingButtonRef.current = true;
			},
			onTouchEnd() {
				isTouchingButtonRef.current = false;
			},
			onPointerDown(event) {
				const isMainButton = !event.button || event.button === 0;
				if (event.defaultPrevented || !isMainButton || disabled || readOnly) return;
				pointerTypeRef.current = event.pointerType;
				ignoreClickRef.current = false;
				isPressedRef.current = true;
				downCoordsRef.current = {
					x: event.clientX,
					y: event.clientY
				};
				if (!isTouchLikePointerType(event.pointerType)) {
					event.preventDefault();
					startAutoChange(event.nativeEvent);
					return;
				}
				touchCheckTimeout.current = setTimeout(() => {
					const moves = movesAfterTouchRef.current;
					movesAfterTouchRef.current = 0;
					if (isPressedRef.current && moves < MAX_POINTER_MOVES_AFTER_TOUCH) {
						startAutoChange(event.nativeEvent);
						ignoreClickRef.current = true;
					} else {
						ignoreClickRef.current = false;
						stopAutoChange();
					}
				}, TOUCH_TIMEOUT);
			},
			onPointerUp(event) {
				if (isTouchLikePointerType(event.pointerType)) isPressedRef.current = false;
			},
			onPointerMove(event) {
				if (disabled || readOnly || !isTouchLikePointerType(event.pointerType) || !isPressedRef.current) return;
				movesAfterTouchRef.current += 1;
				const { x, y } = downCoordsRef.current;
				const dx = x - event.clientX;
				const dy = y - event.clientY;
				if (dx ** 2 + dy ** 2 > scrollDistance ** 2) stopAutoChange();
			},
			onMouseEnter(event) {
				if (event.defaultPrevented || disabled || readOnly || !isPressedRef.current || isTouchingButtonRef.current || isTouchLikePointerType(pointerTypeRef.current)) return;
				startAutoChange(event.nativeEvent);
			},
			onMouseLeave() {
				if (isTouchingButtonRef.current) return;
				stopAutoChange();
			},
			onMouseUp() {
				if (isTouchingButtonRef.current) return;
				stopAutoChange();
			}
		},
		shouldSkipClick: useStableCallback((event) => {
			if (event.defaultPrevented) return true;
			if (isTouchLikePointerType(pointerTypeRef.current)) return ignoreClickRef.current;
			return event.detail !== 0;
		})
	};
}
//#endregion
export { isTouchLikePointerType, usePressAndHold };
