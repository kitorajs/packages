"use client";
import { activationDirection, nextContentKeyMemory, relativeOffset } from "../../core/popup-viewport.js";
import { runAfterAnimations } from "../../dom/animation.js";
import { createPopupResizer } from "../../dom/popup-resize.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useDirection } from "../direction.js";
import { usePositionerContext } from "./positioner.js";
import * as React from "react";
import { flushSync } from "react-dom";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/popup/viewport.tsx
const viewportMapping = { activationDirection: (value) => value ? { "data-activation-direction": value } : null };
/** The value of a state held across renders as the render before it had it (Base UI's `usePreviousValue`): null until it changes once. */
function usePreviousValue(value) {
	const [state, setState] = React.useState({
		current: value,
		previous: null
	});
	if (value !== state.current) setState({
		current: value,
		previous: state.current
	});
	return state.previous;
}
/** Runs `callback` once the animations on the element have finished (at once where the engine has none to ask about). */
function whenAnimationsFinished(element, callback) {
	if (typeof element.getAnimations !== "function") {
		callback();
		return () => {};
	}
	return runAfterAnimations(element, () => flushSync(callback));
}
/** The viewport's mechanics: what to render as children and the transition state. */
function usePopupViewport(root, side, children) {
	const rtl = useDirection() === "rtl";
	const { mounted, popupElement, positionerElement, triggerElement: activeTrigger, triggerId: activeTriggerId, payload, setHasViewport } = root;
	const previousActiveTrigger = usePreviousValue(mounted ? activeTrigger : null);
	useIsoLayoutEffect(() => {
		setHasViewport(true);
		return () => setHasViewport(false);
	}, [setHasViewport]);
	const [contentCounter, setContentCounter] = React.useState(0);
	const keyMemory = React.useRef({
		triggerId: activeTriggerId,
		payload,
		pendingPayload: false
	});
	useIsoLayoutEffect(() => {
		const { memory, bump } = nextContentKeyMemory(keyMemory.current, activeTriggerId, payload);
		keyMemory.current = memory;
		if (bump) setContentCounter((value) => value + 1);
	}, [activeTriggerId, payload]);
	const currentContentKey = `${activeTriggerId ?? "current"}-${contentCounter}`;
	const capturedNodeRef = React.useRef(null);
	const currentContainerRef = React.useRef(null);
	const previousContainerRef = React.useRef(null);
	const [previousContentNode, setPreviousContentNode] = React.useState(null);
	const [newTriggerOffset, setNewTriggerOffset] = React.useState(null);
	const [previousContentDimensions, setPreviousContentDimensions] = React.useState(null);
	const [showStartingStyleAttribute, setShowStartingStyleAttribute] = React.useState(false);
	const lastHandledTriggerRef = React.useRef(null);
	const frameRef = React.useRef(0);
	const stopWaitingRef = React.useRef(() => {});
	const handleMeasureLayout = React.useCallback(() => {
		currentContainerRef.current?.style.setProperty("animation", "none");
		currentContainerRef.current?.style.setProperty("transition", "none");
		previousContainerRef.current?.style.setProperty("display", "none");
	}, []);
	const handleMeasureLayoutComplete = React.useCallback((previous) => {
		currentContainerRef.current?.style.removeProperty("animation");
		currentContainerRef.current?.style.removeProperty("transition");
		previousContainerRef.current?.style.removeProperty("display");
		if (previous) setPreviousContentDimensions(previous);
	}, []);
	useIsoLayoutEffect(() => {
		if (activeTrigger && previousActiveTrigger && activeTrigger !== previousActiveTrigger && lastHandledTriggerRef.current !== activeTrigger && capturedNodeRef.current) {
			setPreviousContentNode(capturedNodeRef.current);
			setShowStartingStyleAttribute(true);
			setNewTriggerOffset(relativeOffset(previousActiveTrigger.getBoundingClientRect(), activeTrigger.getBoundingClientRect()));
			cancelAnimationFrame(frameRef.current);
			frameRef.current = requestAnimationFrame(() => {
				flushSync(() => setShowStartingStyleAttribute(false));
				const current = currentContainerRef.current;
				const finish = () => {
					setPreviousContentNode(null);
					setPreviousContentDimensions(null);
					capturedNodeRef.current = null;
				};
				stopWaitingRef.current();
				if (current) stopWaitingRef.current = whenAnimationsFinished(current, finish);
				else finish();
			});
			lastHandledTriggerRef.current = activeTrigger;
		}
	}, [
		activeTrigger,
		previousActiveTrigger,
		previousContentNode
	]);
	useIsoLayoutEffect(() => () => {
		cancelAnimationFrame(frameRef.current);
		stopWaitingRef.current();
	}, []);
	useIsoLayoutEffect(() => {
		const source = currentContainerRef.current;
		if (!source) return;
		const wrapper = source.ownerDocument.createElement("div");
		for (const child of Array.from(source.childNodes)) wrapper.appendChild(child.cloneNode(true));
		for (const element of Array.from(wrapper.querySelectorAll("[id]"))) element.removeAttribute("id");
		capturedNodeRef.current = wrapper;
	});
	useIsoLayoutEffect(() => {
		const container = previousContainerRef.current;
		if (!container || !previousContentNode) return;
		container.replaceChildren(...Array.from(previousContentNode.childNodes));
	}, [previousContentNode]);
	const resizer = React.useRef(null);
	resizer.current ??= createPopupResizer();
	useIsoLayoutEffect(() => {
		const current = resizer.current;
		if (!current) return void 0;
		if (!mounted || !popupElement || !positionerElement) {
			if (!mounted) current.reset();
			return;
		}
		return current.run({
			popup: popupElement,
			positioner: positionerElement
		}, {
			side,
			rtl,
			onMeasureLayout: handleMeasureLayout,
			onMeasureLayoutComplete: handleMeasureLayoutComplete
		});
	}, [
		payload,
		popupElement,
		positionerElement,
		mounted,
		side,
		rtl,
		handleMeasureLayout,
		handleMeasureLayoutComplete
	]);
	const transitioning = previousContentNode !== null;
	let rendered;
	if (!transitioning) rendered = /* @__PURE__ */ jsx("div", {
		"data-current": "",
		ref: currentContainerRef,
		children
	}, currentContentKey);
	else {
		const frozen = previousContentDimensions ? {
			"--popup-width": `${previousContentDimensions.width}px`,
			"--popup-height": `${previousContentDimensions.height}px`
		} : null;
		rendered = /* @__PURE__ */ jsxs(React.Fragment, { children: [/* @__PURE__ */ jsx("div", {
			"data-previous": "",
			inert: true,
			ref: previousContainerRef,
			style: {
				...frozen,
				position: "absolute"
			},
			"data-ending-style": showStartingStyleAttribute ? void 0 : ""
		}, "previous"), /* @__PURE__ */ jsx("div", {
			"data-current": "",
			ref: currentContainerRef,
			"data-starting-style": showStartingStyleAttribute ? "" : void 0,
			children
		}, currentContentKey)] });
	}
	return {
		children: rendered,
		state: {
			activationDirection: activationDirection(newTriggerOffset),
			transitioning
		}
	};
}
/** The shared body of the `Viewport` parts. Call it as a function from a component. */
function usePopupViewportElement(part, root, componentProps) {
	const { children, ref, ...rest } = componentProps;
	const { children: content, state: viewportState } = usePopupViewport(root, usePositionerContext(part).side, children);
	const state = {
		activationDirection: viewportState.activationDirection,
		transitioning: viewportState.transitioning,
		instant: root.instantType
	};
	return useRenderElement("div", componentProps, {
		state,
		ref,
		props: [omitRenderProps(rest), { children: content }],
		stateAttributesMapping: viewportMapping
	});
}
//#endregion
export { usePopupViewportElement };
