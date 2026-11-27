"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useStableCallback } from "../useStableCallback.js";
import { createGenericEventDetails } from "../eventDetails.js";
import { useNumberFieldRootContext } from "./context.js";
import { numberFieldStateAttributes } from "./use-number-field.js";
import { isFirefox, isWebKit } from "./browser.js";
import { NumberFieldScrubAreaContext } from "./scrub-context.js";
import * as React from "react";
import * as ReactDOM from "react-dom";
import { jsx } from "react/jsx-runtime";
//#region src/react/number-field/scrub-area.tsx
/** Where the virtual cursor may travel: around the area (`teleportDistance`), else the visual viewport. */
function getViewportRect(teleportDistance, area) {
	const win = area.ownerDocument.defaultView ?? window;
	const rect = area.getBoundingClientRect();
	if (teleportDistance != null) return {
		x: rect.left - teleportDistance / 2,
		y: rect.top - teleportDistance / 2,
		width: rect.right + teleportDistance / 2,
		height: rect.bottom + teleportDistance / 2
	};
	const viewport = win.visualViewport;
	if (viewport) return {
		x: viewport.offsetLeft,
		y: viewport.offsetTop,
		width: viewport.offsetLeft + viewport.width,
		height: viewport.offsetTop + viewport.height
	};
	const root = win.document.documentElement;
	return {
		x: 0,
		y: 0,
		width: root.clientWidth,
		height: root.clientHeight
	};
}
/** The OS cursor does not grow with a pinch-zoom: keep the scale to undo it on the virtual one. */
function subscribeToVisualViewportScale(element, scaleRef) {
	const viewport = (element.ownerDocument.defaultView ?? window).visualViewport;
	if (!viewport) return () => {};
	const update = () => {
		scaleRef.current = viewport.scale;
	};
	update();
	viewport.addEventListener("resize", update);
	return () => viewport.removeEventListener("resize", update);
}
/** An interactive area where the user can click and drag to change the field value. Renders a `<span>`. */
function NumberFieldScrubArea(componentProps) {
	const { direction = "horizontal", pixelSensitivity = 2, teleportDistance, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { state, setIsScrubbing: setRootScrubbing, disabled, readOnly, inputRef, incrementValue, getStepAmount, onValueCommitted, lastChangedValueRef, valueRef, allowInputSyncRef } = useNumberFieldRootContext();
	const scrubAreaRef = React.useRef(null);
	const isScrubbingRef = React.useRef(false);
	const didMoveRef = React.useRef(false);
	const pointerDownTargetRef = React.useRef(null);
	const scrubAreaCursorRef = React.useRef(null);
	const virtualCursorCoords = React.useRef({
		x: 0,
		y: 0
	});
	const visualScaleRef = React.useRef(1);
	const exitPointerLockTimeout = React.useRef(void 0);
	const [isTouchInput, setIsTouchInput] = React.useState(false);
	const [isPointerLockDenied, setIsPointerLockDenied] = React.useState(false);
	const [isScrubbing, setIsScrubbing] = React.useState(false);
	React.useEffect(() => {
		if (!isScrubbing || !scrubAreaCursorRef.current) return void 0;
		return subscribeToVisualViewportScale(scrubAreaCursorRef.current, visualScaleRef);
	}, [isScrubbing]);
	function updateCursorTransform(x, y) {
		if (scrubAreaCursorRef.current) scrubAreaCursorRef.current.style.transform = `translate3d(${x}px,${y}px,0) scale(${1 / visualScaleRef.current})`;
	}
	/** Moves the virtual cursor by the pointer's movement, wrapping at the edges of the rectangle. */
	const onScrub = useStableCallback(({ movementX, movementY }) => {
		const cursor = scrubAreaCursorRef.current;
		const area = scrubAreaRef.current;
		if (!cursor || !area) return;
		const rect = getViewportRect(teleportDistance, area);
		const coords = virtualCursorCoords.current;
		const next = {
			x: Math.round(coords.x + movementX),
			y: Math.round(coords.y + movementY)
		};
		const halfWidth = cursor.offsetWidth / 2;
		const halfHeight = cursor.offsetHeight / 2;
		if (next.x + halfWidth < rect.x) next.x = rect.width - halfWidth;
		else if (next.x + halfWidth > rect.width) next.x = rect.x - halfWidth;
		if (next.y + halfHeight < rect.y) next.y = rect.height - halfHeight;
		else if (next.y + halfHeight > rect.height) next.y = rect.y - halfHeight;
		virtualCursorCoords.current = next;
		updateCursorTransform(next.x, next.y);
	});
	const onScrubbingChange = useStableCallback((scrubbing, { clientX, clientY }) => {
		ReactDOM.flushSync(() => {
			setIsScrubbing(scrubbing);
			setRootScrubbing(scrubbing);
		});
		const cursor = scrubAreaCursorRef.current;
		if (!cursor || !scrubbing) return;
		const start = {
			x: clientX - cursor.offsetWidth / 2,
			y: clientY - cursor.offsetHeight / 2
		};
		virtualCursorCoords.current = start;
		updateCursorTransform(start.x, start.y);
	});
	React.useEffect(() => {
		const input = inputRef.current;
		if (!input || disabled || readOnly || !isScrubbing) return void 0;
		let cumulativeDelta = 0;
		const handleRelease = (event) => {
			const finish = () => {
				try {
					scrubAreaRef.current?.ownerDocument.exitPointerLock();
				} catch {} finally {
					isScrubbingRef.current = false;
					onScrubbingChange(false, event);
					onValueCommitted(lastChangedValueRef.current ?? valueRef.current, createGenericEventDetails("scrub", event));
					if (!didMoveRef.current && pointerDownTargetRef.current instanceof EventTarget) pointerDownTargetRef.current.dispatchEvent(new MouseEvent("click", {
						bubbles: true,
						cancelable: true
					}));
					didMoveRef.current = false;
					pointerDownTargetRef.current = null;
				}
			};
			if (isFirefox()) exitPointerLockTimeout.current = setTimeout(finish, 20);
			else finish();
		};
		const handleMove = (event) => {
			if (!isScrubbingRef.current) return;
			event.preventDefault();
			onScrub(event);
			const { movementX, movementY } = event;
			cumulativeDelta += direction === "vertical" ? movementY : movementX;
			if (Math.abs(cumulativeDelta) < pixelSensitivity) return;
			cumulativeDelta = 0;
			didMoveRef.current = true;
			const raw = (direction === "vertical" ? -movementY : movementX) * getStepAmount(event);
			if (raw !== 0) {
				allowInputSyncRef.current = true;
				incrementValue(Math.abs(raw), {
					direction: raw >= 0 ? 1 : -1,
					event,
					reason: "scrub"
				});
			}
		};
		const win = input.ownerDocument.defaultView ?? window;
		win.addEventListener("pointerup", handleRelease, true);
		win.addEventListener("pointercancel", handleRelease, true);
		win.addEventListener("pointermove", handleMove, true);
		return () => {
			clearTimeout(exitPointerLockTimeout.current);
			win.removeEventListener("pointerup", handleRelease, true);
			win.removeEventListener("pointercancel", handleRelease, true);
			win.removeEventListener("pointermove", handleMove, true);
		};
	}, [
		disabled,
		readOnly,
		incrementValue,
		isScrubbing,
		getStepAmount,
		inputRef,
		onScrubbingChange,
		onScrub,
		direction,
		pixelSensitivity,
		lastChangedValueRef,
		onValueCommitted,
		valueRef,
		allowInputSyncRef
	]);
	const endScrub = useStableCallback(() => {
		if (isScrubbingRef.current) {
			isScrubbingRef.current = false;
			setRootScrubbing(false);
		}
	});
	React.useEffect(() => endScrub, [endScrub]);
	React.useEffect(() => {
		const element = scrubAreaRef.current;
		if (!element || disabled || readOnly) return void 0;
		const handleTouchStart = (event) => {
			if (event.touches.length === 1) event.preventDefault();
		};
		element.addEventListener("touchstart", handleTouchStart);
		return () => element.removeEventListener("touchstart", handleTouchStart);
	}, [disabled, readOnly]);
	const element = useRenderElement("span", componentProps, {
		ref: [ref, scrubAreaRef],
		state,
		props: [{
			role: "presentation",
			style: {
				touchAction: "none",
				WebkitUserSelect: "none",
				userSelect: "none"
			},
			async onPointerDown(event) {
				const isMainButton = !event.button || event.button === 0;
				if (event.defaultPrevented || readOnly || !isMainButton || disabled) return;
				const isTouch = event.pointerType === "touch";
				setIsTouchInput(isTouch);
				if (event.pointerType === "mouse") {
					event.preventDefault();
					inputRef.current?.focus();
				}
				isScrubbingRef.current = true;
				didMoveRef.current = false;
				pointerDownTargetRef.current = event.target;
				onScrubbingChange(true, event.nativeEvent);
				if (!isTouch && !isWebKit()) try {
					const doc = scrubAreaRef.current?.ownerDocument;
					await doc?.body.requestPointerLock();
					setIsPointerLockDenied(false);
					if (!isScrubbingRef.current) doc?.exitPointerLock();
				} catch {
					setIsPointerLockDenied(true);
				} finally {
					if (isScrubbingRef.current) ReactDOM.flushSync(() => onScrubbingChange(true, event.nativeEvent));
				}
			}
		}, elementProps],
		stateAttributesMapping: numberFieldStateAttributes
	});
	const context = React.useMemo(() => ({
		isScrubbing,
		isTouchInput,
		isPointerLockDenied,
		scrubAreaCursorRef,
		scrubAreaRef,
		direction,
		pixelSensitivity,
		teleportDistance
	}), [
		isScrubbing,
		isTouchInput,
		isPointerLockDenied,
		direction,
		pixelSensitivity,
		teleportDistance
	]);
	return /* @__PURE__ */ jsx(NumberFieldScrubAreaContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") NumberFieldScrubArea.displayName = "NumberFieldScrubArea";
//#endregion
export { NumberFieldScrubArea };
