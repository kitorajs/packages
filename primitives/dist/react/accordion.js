"use client";
import { toggleValue } from "../core/toggle.js";
import { accordionFocusTarget, isAccordionKey, panelSizeValue } from "../core/disclosure.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { mergePropsN } from "./mergeProps.js";
import { useRenderElement } from "./useRenderElement.js";
import { useStableCallback } from "./useStableCallback.js";
import { useDirection } from "./direction.js";
import { useId as useId$1 } from "./useId.js";
import { createChangeEventDetails } from "./eventDetails.js";
import { useButton } from "./useButton.js";
import { useControlled } from "./useControlled.js";
import { useItemRegistry, useRegisteredItem } from "./useItemRegistry.js";
import { CollapsibleRootContext, collapsibleAttributes, useCollapsiblePanel, useCollapsibleRoot, useCollapsibleRootContext } from "./collapsible.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/accordion.tsx
const AccordionRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") AccordionRootContext.displayName = "AccordionRootContext";
function useAccordionRootContext() {
	const context = React.useContext(AccordionRootContext);
	if (!context) throw new Error("kitora: Accordion parts must be placed within <Accordion.Root>.");
	return context;
}
const AccordionItemContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") AccordionItemContext.displayName = "AccordionItemContext";
function useAccordionItemContext() {
	const context = React.useContext(AccordionItemContext);
	if (!context) throw new Error("kitora: Accordion item parts must be placed within <Accordion.Item>.");
	return context;
}
/** Item, header and panel attributes: the collapsible's, plus the item's index; the value array writes nothing. */
const itemAttributes = {
	...collapsibleAttributes,
	index: (index) => Number.isInteger(index) && index >= 0 ? { "data-index": String(index) } : null,
	value: () => null
};
const rootAttributes = { value: () => null };
/** The trigger writes `data-panel-open` for an open item, not `data-open`. */
const triggerAttributes = {
	...itemAttributes,
	open: (open) => open ? { "data-panel-open": "" } : null
};
/** The group of items; owns which are open. */
const AccordionRoot = /* @__PURE__ */ React.forwardRef(function AccordionRoot(componentProps, forwardedRef) {
	const { render, className, disabled = false, hiddenUntilFound, keepMounted, loopFocus = true, onValueChange: onValueChangeProp, multiple = false, orientation = "vertical", value: valueProp, defaultValue: defaultValueProp, style, ...elementProps } = componentProps;
	const direction = useDirection();
	const registry = useItemRegistry();
	const onValueChange = useStableCallback(onValueChangeProp);
	const [value, setValue] = useControlled({
		controlled: valueProp,
		default: valueProp === void 0 ? defaultValueProp ?? [] : void 0,
		name: "Accordion",
		state: "value"
	});
	const handleValueChange = useStableCallback((item, nextOpen) => {
		const next = toggleValue(value, item, multiple ? nextOpen : value[0] !== item, multiple);
		const details = createChangeEventDetails("none");
		onValueChange(next, details);
		if (details.isCanceled) return;
		setValue(next);
	});
	const state = React.useMemo(() => ({
		value,
		disabled,
		orientation
	}), [
		value,
		disabled,
		orientation
	]);
	const context = React.useMemo(() => ({
		registry,
		direction,
		disabled,
		handleValueChange,
		hiddenUntilFound: hiddenUntilFound ?? false,
		keepMounted: keepMounted ?? false,
		loopFocus,
		orientation,
		state,
		value
	}), [
		registry,
		direction,
		disabled,
		handleValueChange,
		hiddenUntilFound,
		keepMounted,
		loopFocus,
		orientation,
		state,
		value
	]);
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state,
		ref: forwardedRef,
		props: [{
			dir: direction,
			role: "region"
		}, elementProps],
		stateAttributesMapping: rootAttributes
	});
	return /* @__PURE__ */ jsx(AccordionRootContext.Provider, {
		value: context,
		children: element
	});
});
if (process.env.NODE_ENV !== "production") AccordionRoot.displayName = "AccordionRoot";
/** One header and its panel. */
const AccordionItem = /* @__PURE__ */ React.forwardRef(function AccordionItem(componentProps, forwardedRef) {
	const { className, disabled: disabledProp = false, onOpenChange: onOpenChangeProp, render, value: valueProp, style, ...elementProps } = componentProps;
	const { registry, disabled: contextDisabled, handleValueChange, state: rootState, value: openValues } = useAccordionRootContext();
	const { ref: registryRef, index } = useRegisteredItem(registry);
	const fallbackValue = useId$1();
	const value = valueProp ?? fallbackValue;
	const disabled = disabledProp || contextDisabled;
	const isOpen = openValues.includes(value);
	const onOpenChange = useStableCallback((nextOpen, details) => {
		onOpenChangeProp?.(nextOpen, details);
		if (details.isCanceled) return;
		handleValueChange(value, nextOpen);
	});
	const collapsible = useCollapsibleRoot({
		open: isOpen,
		onOpenChange,
		disabled
	});
	const state = React.useMemo(() => ({
		...rootState,
		index,
		disabled,
		open: isOpen
	}), [
		rootState,
		index,
		disabled,
		isOpen
	]);
	const triggerDefaultId = useId$1();
	const [triggerIdOverride, setTriggerId] = React.useState();
	const triggerId = triggerIdOverride ?? triggerDefaultId;
	const itemContext = React.useMemo(() => ({
		open: isOpen,
		state,
		setTriggerId,
		triggerId
	}), [
		isOpen,
		state,
		triggerId
	]);
	const itemState = React.useMemo(() => ({
		...state,
		transitionStatus: collapsible.transitionStatus
	}), [state, collapsible.transitionStatus]);
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state: itemState,
		ref: [forwardedRef, registryRef],
		props: [elementProps],
		stateAttributesMapping: itemAttributes
	});
	return /* @__PURE__ */ jsx(CollapsibleRootContext.Provider, {
		value: collapsible,
		children: /* @__PURE__ */ jsx(AccordionItemContext.Provider, {
			value: itemContext,
			children: element
		})
	});
});
if (process.env.NODE_ENV !== "production") AccordionItem.displayName = "AccordionItem";
/** The heading that holds an item's trigger (an `<h3>`; change the level with `render`). */
const AccordionHeader = /* @__PURE__ */ React.forwardRef(function AccordionHeader(componentProps, forwardedRef) {
	const { render, className, style, ...elementProps } = componentProps;
	const { state } = useAccordionItemContext();
	const { transitionStatus } = useCollapsibleRootContext();
	const headerState = React.useMemo(() => ({
		...state,
		transitionStatus
	}), [state, transitionStatus]);
	return useRenderElement("h3", {
		render,
		className,
		style
	}, {
		state: headerState,
		ref: forwardedRef,
		props: [elementProps],
		stateAttributesMapping: itemAttributes
	});
});
if (process.env.NODE_ENV !== "production") AccordionHeader.displayName = "AccordionHeader";
function isDisabledElement(element) {
	return element === null || element.hasAttribute("disabled") || element.getAttribute("aria-disabled") === "true";
}
/** The button in a header that opens and closes its item, and moves focus between headers. */
const AccordionTrigger = /* @__PURE__ */ React.forwardRef(function AccordionTrigger(componentProps, forwardedRef) {
	const { disabled: disabledProp, className, id: idProp, render, nativeButton = true, style, ...elementProps } = componentProps;
	const { panelId, open, handleTrigger, disabled: contextDisabled, transitionStatus } = useCollapsibleRootContext();
	const { getButtonProps, buttonRef } = useButton({
		disabled: disabledProp ?? contextDisabled,
		focusableWhenDisabled: true,
		native: nativeButton,
		composite: true
	});
	const { registry, direction, loopFocus, orientation } = useAccordionRootContext();
	const { state, setTriggerId, triggerId: id } = useAccordionItemContext();
	useIsoLayoutEffect(() => {
		if (!idProp) return void 0;
		setTriggerId(idProp);
		return () => setTriggerId(void 0);
	}, [idProp, setTriggerId]);
	const props = React.useMemo(() => ({
		"aria-controls": open ? panelId : void 0,
		"aria-expanded": open,
		id,
		tabIndex: 0,
		onClick: handleTrigger,
		onKeyDown(event) {
			if (!isAccordionKey(event.key)) return;
			event.preventDefault();
			event.stopPropagation();
			const triggers = [];
			for (const item of registry.getElements()) {
				if (isDisabledElement(item)) continue;
				const trigger = item.querySelector("[type=\"button\"], [role=\"button\"]");
				if (trigger && !isDisabledElement(trigger)) triggers.push(trigger);
			}
			const next = accordionFocusTarget({
				key: event.key,
				index: triggers.indexOf(event.currentTarget),
				count: triggers.length,
				orientation,
				rtl: direction === "rtl",
				loop: loopFocus
			});
			if (next > -1) triggers[next]?.focus();
		}
	}), [
		registry,
		direction,
		handleTrigger,
		id,
		loopFocus,
		open,
		orientation,
		panelId
	]);
	const triggerState = React.useMemo(() => ({
		...state,
		transitionStatus
	}), [state, transitionStatus]);
	return useRenderElement("button", {
		render,
		className,
		style
	}, {
		state: triggerState,
		ref: [forwardedRef, buttonRef],
		props: mergePropsN([
			props,
			elementProps,
			getButtonProps
		]),
		stateAttributesMapping: triggerAttributes
	});
});
if (process.env.NODE_ENV !== "production") AccordionTrigger.displayName = "AccordionTrigger";
/** The content of an item. Animate it with `--accordion-panel-height` and `data-open` / `data-closed`, or transition `height` between the `data-starting-style` / `data-ending-style` frames. */
const AccordionPanel = /* @__PURE__ */ React.forwardRef(function AccordionPanel(componentProps, forwardedRef) {
	const { className, hiddenUntilFound: hiddenUntilFoundProp, keepMounted: keepMountedProp, id: idProp, render, style, ...elementProps } = componentProps;
	const { hiddenUntilFound: contextHiddenUntilFound, keepMounted: contextKeepMounted } = useAccordionRootContext();
	const { panelId, setPanelIdOverride, height, width, mounted, transitionStatus } = useCollapsibleRootContext();
	const hiddenUntilFound = hiddenUntilFoundProp ?? contextHiddenUntilFound;
	const keepMounted = keepMountedProp ?? contextKeepMounted;
	const { state, triggerId } = useAccordionItemContext();
	useIsoLayoutEffect(() => {
		if (!idProp) return void 0;
		setPanelIdOverride(idProp);
		return () => setPanelIdOverride(void 0);
	}, [idProp, setPanelIdOverride]);
	const { props } = useCollapsiblePanel({
		hiddenUntilFound,
		id: idProp ?? panelId,
		externalRef: forwardedRef
	});
	const panelState = React.useMemo(() => ({
		...state,
		transitionStatus
	}), [state, transitionStatus]);
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state: panelState,
		props: [
			props,
			{
				"aria-labelledby": triggerId,
				role: "region",
				style: {
					"--accordion-panel-height": panelSizeValue(height),
					"--accordion-panel-width": panelSizeValue(width)
				}
			},
			elementProps
		],
		stateAttributesMapping: itemAttributes
	});
	return keepMounted || hiddenUntilFound || mounted ? element : null;
});
if (process.env.NODE_ENV !== "production") AccordionPanel.displayName = "AccordionPanel";
//#endregion
export { AccordionHeader, AccordionItem, AccordionPanel, AccordionRoot, AccordionTrigger };
