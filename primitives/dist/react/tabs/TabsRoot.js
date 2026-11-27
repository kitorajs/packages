"use client";
import { tabActivationDirection, tabSelectionFallback } from "../../core/tabs.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useStableCallback } from "../useStableCallback.js";
import { useControlled } from "../useControlled.js";
import { useItemRegistry } from "../useItemRegistry.js";
import { TabsRootContext, tabsStateAttributesMapping } from "./TabsRootContext.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/tabs/TabsRoot.tsx
function cornerOf(element) {
	if (element === null) return null;
	const rect = element.getBoundingClientRect();
	return {
		left: rect.left,
		top: rect.top
	};
}
function directionBetween(oldValue, newValue, orientation, tabs) {
	let from = null;
	let to = null;
	for (const { element, meta } of tabs) {
		if (meta.value === oldValue) from = element;
		if (meta.value === newValue) to = element;
		if (from !== null && to !== null) break;
	}
	return tabActivationDirection({
		from: oldValue,
		to: newValue,
		fromCorner: cornerOf(from),
		toCorner: cornerOf(to),
		orientation
	});
}
/** Groups the tabs and the corresponding panels. Renders a `<div>`. */
function TabsRoot(componentProps) {
	const { defaultValue: defaultValueProp = 0, onValueChange: onValueChangeProp, orientation = "horizontal", value: valueProp, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const hasExplicitDefaultValueProp = Object.hasOwn(componentProps, "defaultValue");
	const panelRegistry = useItemRegistry();
	const [mountedTabPanels, setMountedTabPanels] = React.useState(() => /* @__PURE__ */ new Map());
	const [value, setValue] = useControlled({
		controlled: valueProp,
		default: defaultValueProp,
		name: "Tabs",
		state: "value"
	});
	const isControlled = valueProp !== void 0;
	const { entries: tabs, register: registerTab } = useItemRegistry();
	const getTabElementBySelectedValue = React.useCallback((selectedValue) => {
		if (selectedValue === void 0) return null;
		for (const { element, meta } of tabs) if (meta.value === selectedValue) return element;
		return null;
	}, [tabs]);
	const [activationDirectionState, setActivationDirectionState] = React.useState(() => ({
		previousValue: value,
		tabActivationDirection: "none"
	}));
	const { previousValue, tabActivationDirection: committedDirection } = activationDirectionState;
	let tabActivationDirection = committedDirection;
	let directionComputationIncomplete = false;
	if (previousValue !== value) {
		tabActivationDirection = directionBetween(previousValue, value, orientation, tabs);
		directionComputationIncomplete = previousValue != null && value != null && getTabElementBySelectedValue(value) == null;
	}
	const nextPreviousValue = directionComputationIncomplete ? previousValue : value;
	const shouldSyncActivationDirectionState = previousValue !== nextPreviousValue || committedDirection !== tabActivationDirection;
	useIsoLayoutEffect(() => {
		if (!shouldSyncActivationDirectionState) return;
		setActivationDirectionState({
			previousValue: nextPreviousValue,
			tabActivationDirection
		});
	}, [
		nextPreviousValue,
		shouldSyncActivationDirectionState,
		tabActivationDirection
	]);
	const onValueChange = useStableCallback((newValue, eventDetails) => {
		eventDetails.activationDirection = directionBetween(value, newValue, orientation, tabs);
		onValueChangeProp?.(newValue, eventDetails);
		if (eventDetails.isCanceled) return;
		setValue(newValue);
	});
	const registerMountedTabPanel = useStableCallback((panelValue, panelId) => {
		setMountedTabPanels((previous) => {
			if (previous.get(panelValue) === panelId) return previous;
			return new Map(previous).set(panelValue, panelId);
		});
	});
	const unregisterMountedTabPanel = useStableCallback((panelValue, panelId) => {
		setMountedTabPanels((previous) => {
			if (!previous.has(panelValue) || previous.get(panelValue) !== panelId) return previous;
			const next = new Map(previous);
			next.delete(panelValue);
			return next;
		});
	});
	const getTabPanelIdByValue = React.useCallback((tabValue) => mountedTabPanels.get(tabValue), [mountedTabPanels]);
	const getTabIdByPanelValue = React.useCallback((tabPanelValue) => {
		for (const { meta } of tabs) if (tabPanelValue === meta.value) return meta.id;
	}, [tabs]);
	const orderedSummaries = React.useMemo(() => tabs.map(({ meta }) => ({
		value: meta.value,
		disabled: meta.disabled
	})), [tabs]);
	useIsoLayoutEffect(() => {
		const fallback = tabSelectionFallback(orderedSummaries, {
			value,
			controlled: isControlled,
			explicitDefault: hasExplicitDefaultValueProp,
			defaultValue: defaultValueProp
		});
		if (fallback === void 0) return;
		setValue(fallback.value);
		setActivationDirectionState((previous) => previous.tabActivationDirection === "none" ? previous : {
			...previous,
			tabActivationDirection: "none"
		});
	}, [
		defaultValueProp,
		hasExplicitDefaultValueProp,
		isControlled,
		orderedSummaries,
		setValue,
		value
	]);
	const context = React.useMemo(() => ({
		getTabElementBySelectedValue,
		getTabIdByPanelValue,
		getTabPanelIdByValue,
		onValueChange,
		orientation,
		panelRegistry,
		registerMountedTabPanel,
		registerTab,
		tabActivationDirection,
		unregisterMountedTabPanel,
		value
	}), [
		getTabElementBySelectedValue,
		getTabIdByPanelValue,
		getTabPanelIdByValue,
		onValueChange,
		orientation,
		panelRegistry,
		registerMountedTabPanel,
		registerTab,
		tabActivationDirection,
		unregisterMountedTabPanel,
		value
	]);
	const element = useRenderElement("div", componentProps, {
		state: {
			orientation,
			tabActivationDirection
		},
		ref,
		props: elementProps,
		stateAttributesMapping: tabsStateAttributesMapping
	});
	return /* @__PURE__ */ jsx(TabsRootContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") TabsRoot.displayName = "TabsRoot";
//#endregion
export { TabsRoot };
