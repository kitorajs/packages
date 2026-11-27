"use client";
import { panelSizeValue } from "../core/disclosure.js";
import { afterNextPaint, panelAnimationKind, runAfterAnimations } from "../dom/animation.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { mergePropsN } from "./mergeProps.js";
import { useMergedRefs } from "./useMergedRefs.js";
import { useRenderElement } from "./useRenderElement.js";
import { transitionStatusMapping } from "./transition-status.js";
import { useStableCallback } from "./useStableCallback.js";
import { useId as useId$1 } from "./useId.js";
import { createChangeEventDetails } from "./eventDetails.js";
import { useButton } from "./useButton.js";
import { useControlled } from "./useControlled.js";
import * as React from "react";
import { flushSync } from "react-dom";
import { jsx } from "react/jsx-runtime";
//#region src/react/collapsible.tsx
const CollapsibleRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") CollapsibleRootContext.displayName = "CollapsibleRootContext";
/** The enclosing collapsible (or accordion item); throws outside one. */
function useCollapsibleRootContext() {
	const context = React.useContext(CollapsibleRootContext);
	if (!context) throw new Error("kitora: Collapsible parts must be placed within <Collapsible.Root> (or an Accordion.Item).");
	return context;
}
/** Open state, the panel's mount and size bookkeeping, and the trigger handler. See the file comment. */
function useCollapsibleRoot({ open: openParam, defaultOpen, onOpenChange, disabled = false }) {
	const [open, setOpen] = useControlled({
		controlled: openParam,
		default: defaultOpen ?? false,
		name: "Collapsible",
		state: "open"
	});
	const defaultPanelId = useId$1();
	const [panelIdOverride, setPanelIdOverride] = React.useState();
	const panelRef = React.useRef(null);
	const [mounted, setMounted] = React.useState(open);
	const [transitionStatus, setTransitionStatus] = React.useState(void 0);
	const [size, setSizeState] = React.useState({
		height: void 0,
		width: void 0
	});
	const [previousOpen, setPreviousOpen] = React.useState(open);
	if (previousOpen !== open) {
		setPreviousOpen(open);
		if (open) {
			setMounted(true);
			setTransitionStatus("starting");
		} else setTransitionStatus(void 0);
	}
	const handleTrigger = useStableCallback((event) => {
		const next = !open;
		const details = createChangeEventDetails("trigger-press", event.nativeEvent);
		onOpenChange(next, details);
		if (details.isCanceled) return;
		setOpen(next);
	});
	const openFromFind = useStableCallback((event) => {
		setOpen(true);
		onOpenChange(true, createChangeEventDetails("none", event));
	});
	const setSize = React.useCallback((next) => {
		setSizeState((previous) => previous.height === next.height && previous.width === next.width ? previous : next);
	}, []);
	const state = React.useMemo(() => ({
		open,
		disabled,
		transitionStatus
	}), [
		open,
		disabled,
		transitionStatus
	]);
	return React.useMemo(() => ({
		open,
		disabled,
		panelId: panelIdOverride ?? defaultPanelId,
		setPanelIdOverride,
		mounted,
		transitionStatus,
		height: size.height,
		width: size.width,
		setSize,
		setMounted,
		setTransitionStatus,
		panelRef,
		openFromFind,
		handleTrigger,
		onOpenChange,
		state
	}), [
		open,
		disabled,
		panelIdOverride,
		defaultPanelId,
		mounted,
		transitionStatus,
		size.height,
		size.width,
		setSize,
		openFromFind,
		handleTrigger,
		onOpenChange,
		state
	]);
}
/**
* Drive the panel through its states. Opening: mount, measure the content, publish the pixel size, drop
* `starting` two frames later (so a `height` transition runs from 0), then go back to `auto` when it ends.
* Closing: publish the pixel size, add `ending` a frame later, unmount when the animation ends. A panel with
* no animation or transition mounts and unmounts at once, and one that is open when it first renders neither
* animates nor measures.
*/
function useCollapsiblePanel({ hiddenUntilFound, id, externalRef }) {
	const { open, mounted, setMounted, setSize, setTransitionStatus, panelRef, openFromFind } = useCollapsibleRootContext();
	const handledOpen = React.useRef(void 0);
	const foundRef = React.useRef(false);
	const mountedRef = React.useRef(mounted);
	const mergedRef = useMergedRefs(externalRef, panelRef);
	useIsoLayoutEffect(() => {
		mountedRef.current = mounted;
	});
	useIsoLayoutEffect(() => {
		const panel = panelRef.current;
		const initial = handledOpen.current === void 0;
		if (handledOpen.current === open) return void 0;
		handledOpen.current = open;
		if (!panel) return void 0;
		if (initial) {
			if (open) panel.style.setProperty("animation-name", "none");
			return;
		}
		panel.style.removeProperty("animation-name");
		const cancels = [];
		const showing = mountedRef.current;
		const measure = () => setSize({
			height: panel.scrollHeight,
			width: panel.scrollWidth
		});
		const kind = panelAnimationKind(panel);
		const holdAnimation = () => {
			if (kind === "animation") panel.style.setProperty("animation-name", "none");
		};
		const releaseAnimation = () => {
			if (kind === "animation") panel.style.removeProperty("animation-name");
		};
		const found = foundRef.current;
		foundRef.current = false;
		const atRest = () => setSize({
			height: void 0,
			width: void 0
		});
		if (open) {
			if (kind === "none" || found) {
				atRest();
				setTransitionStatus(void 0);
				return;
			}
			holdAnimation();
			measure();
			releaseAnimation();
			cancels.push(afterNextPaint(() => {
				setTransitionStatus(void 0);
				cancels.push(runAfterAnimations(panel, atRest));
			}));
		} else if (showing) {
			if (kind === "none") {
				atRest();
				setMounted(false);
				return;
			}
			holdAnimation();
			measure();
			releaseAnimation();
			cancels.push(afterNextPaint(() => {
				setTransitionStatus("ending");
				cancels.push(runAfterAnimations(panel, () => flushSync(() => {
					atRest();
					setTransitionStatus(void 0);
					setMounted(false);
				})));
			}));
		}
		return () => {
			for (const cancel of cancels) cancel();
		};
	}, [
		open,
		panelRef,
		setMounted,
		setSize,
		setTransitionStatus
	]);
	useIsoLayoutEffect(() => {
		const panel = panelRef.current;
		if (!panel || !hiddenUntilFound) return void 0;
		const onBeforeMatch = (event) => {
			foundRef.current = true;
			openFromFind(event);
		};
		panel.addEventListener("beforematch", onBeforeMatch);
		return () => panel.removeEventListener("beforematch", onBeforeMatch);
	}, [
		hiddenUntilFound,
		openFromFind,
		panelRef,
		mounted
	]);
	const hidden = !mounted;
	useIsoLayoutEffect(() => {
		const panel = panelRef.current;
		if (panel && hiddenUntilFound && hidden) panel.setAttribute("hidden", "until-found");
	}, [
		hiddenUntilFound,
		hidden,
		panelRef
	]);
	return { props: {
		hidden,
		id,
		ref: mergedRef
	} };
}
const collapsibleAttributes = {
	open: (open) => open ? { "data-open": "" } : { "data-closed": "" },
	disabled: (disabled) => disabled ? { "data-disabled": "" } : null,
	transitionStatus: transitionStatusMapping.transitionStatus
};
/** The trigger writes `data-panel-open` instead of `data-open`. */
const triggerAttributes = {
	open: (open) => open ? { "data-panel-open": "" } : null,
	disabled: collapsibleAttributes.disabled,
	transitionStatus: collapsibleAttributes.transitionStatus
};
/** Groups a trigger and a panel and owns whether the panel is open. */
const CollapsibleRoot = /* @__PURE__ */ React.forwardRef(function CollapsibleRoot(componentProps, forwardedRef) {
	const { render, className, defaultOpen = false, disabled = false, onOpenChange: onOpenChangeProp, open, style, ...elementProps } = componentProps;
	const collapsible = useCollapsibleRoot({
		open,
		defaultOpen,
		onOpenChange: useStableCallback(onOpenChangeProp),
		disabled
	});
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state: collapsible.state,
		ref: forwardedRef,
		props: [elementProps],
		stateAttributesMapping: collapsibleAttributes
	});
	return /* @__PURE__ */ jsx(CollapsibleRootContext.Provider, {
		value: collapsible,
		children: element
	});
});
if (process.env.NODE_ENV !== "production") CollapsibleRoot.displayName = "CollapsibleRoot";
/** The button that toggles the panel. Stays focusable while disabled, announcing `aria-disabled`. */
const CollapsibleTrigger = /* @__PURE__ */ React.forwardRef(function CollapsibleTrigger(componentProps, forwardedRef) {
	const { open, panelId, handleTrigger, state, disabled: contextDisabled } = useCollapsibleRootContext();
	const { className, disabled = contextDisabled, id, render, nativeButton = true, style, ...elementProps } = componentProps;
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		focusableWhenDisabled: true,
		native: nativeButton
	});
	const props = React.useMemo(() => ({
		"aria-controls": open ? panelId : void 0,
		"aria-expanded": open,
		onClick: handleTrigger
	}), [
		panelId,
		open,
		handleTrigger
	]);
	return useRenderElement("button", {
		render,
		className,
		style
	}, {
		state,
		ref: [forwardedRef, buttonRef],
		props: mergePropsN([
			props,
			{
				...elementProps,
				id
			},
			getButtonProps
		]),
		stateAttributesMapping: triggerAttributes
	});
});
if (process.env.NODE_ENV !== "production") CollapsibleTrigger.displayName = "CollapsibleTrigger";
/** The content the trigger shows and hides. */
const CollapsiblePanel = /* @__PURE__ */ React.forwardRef(function CollapsiblePanel(componentProps, forwardedRef) {
	const { className, hiddenUntilFound = false, keepMounted = false, render, id: idProp, style, ...elementProps } = componentProps;
	const { panelId, setPanelIdOverride, height, width, mounted, state } = useCollapsibleRootContext();
	useIsoLayoutEffect(() => {
		if (!idProp) return void 0;
		setPanelIdOverride(idProp);
		return () => setPanelIdOverride(void 0);
	}, [idProp, setPanelIdOverride]);
	const { props } = useCollapsiblePanel({
		hiddenUntilFound,
		id: panelId,
		externalRef: forwardedRef
	});
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state,
		props: [
			props,
			{ style: {
				"--collapsible-panel-height": panelSizeValue(height),
				"--collapsible-panel-width": panelSizeValue(width)
			} },
			elementProps
		],
		stateAttributesMapping: collapsibleAttributes
	});
	return keepMounted || hiddenUntilFound || mounted ? element : null;
});
if (process.env.NODE_ENV !== "production") CollapsiblePanel.displayName = "CollapsiblePanel";
//#endregion
export { CollapsiblePanel, CollapsibleRoot, CollapsibleRootContext, CollapsibleTrigger, collapsibleAttributes, useCollapsiblePanel, useCollapsibleRoot, useCollapsibleRootContext };
