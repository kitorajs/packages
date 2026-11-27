"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useStableCallback } from "../useStableCallback.js";
import { useRovingGroup } from "../rovingGroup.js";
import { TabsListContext } from "./TabsListContext.js";
import { tabsStateAttributesMapping, useTabsRootContext } from "./TabsRootContext.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/tabs/TabsList.tsx
/** Groups the individual tab buttons. Renders a `<div role="tablist">`. */
function TabsList(componentProps) {
	const { activateOnFocus = false, loopFocus = true, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { onValueChange, orientation, value, tabActivationDirection } = useTabsRootContext();
	const { rootProps, group } = useRovingGroup({
		orientation,
		loop: loopFocus,
		homeEnd: true,
		handlePrevented: true
	});
	const [tabsListElement, setTabsListElement] = React.useState(null);
	const indicatorUpdateListeners = React.useRef(/* @__PURE__ */ new Set());
	const tabResizeObserverElements = React.useRef(/* @__PURE__ */ new Set());
	const resizeObserver = React.useRef(null);
	const notifyIndicatorUpdateListeners = useStableCallback(() => {
		for (const listener of indicatorUpdateListeners.current) listener();
	});
	React.useEffect(() => {
		if (typeof ResizeObserver === "undefined") return void 0;
		const observer = new ResizeObserver(() => {
			if (indicatorUpdateListeners.current.size === 0) return;
			notifyIndicatorUpdateListeners();
		});
		resizeObserver.current = observer;
		if (tabsListElement) observer.observe(tabsListElement);
		for (const element of tabResizeObserverElements.current) observer.observe(element);
		return () => {
			observer.disconnect();
			resizeObserver.current = null;
		};
	}, [tabsListElement, notifyIndicatorUpdateListeners]);
	const registerIndicatorUpdateListener = useStableCallback((listener) => {
		indicatorUpdateListeners.current.add(listener);
		return () => {
			indicatorUpdateListeners.current.delete(listener);
		};
	});
	const registerTabResizeObserverElement = useStableCallback((element) => {
		tabResizeObserverElements.current.add(element);
		resizeObserver.current?.observe(element);
		return () => {
			tabResizeObserverElements.current.delete(element);
			resizeObserver.current?.unobserve(element);
		};
	});
	const onTabActivation = useStableCallback((newValue, eventDetails) => {
		if (newValue !== value) onValueChange(newValue, eventDetails);
	});
	const state = {
		orientation,
		tabActivationDirection
	};
	const context = React.useMemo(() => ({
		activateOnFocus,
		onTabActivation,
		registerIndicatorUpdateListener,
		registerTabResizeObserverElement,
		roving: group,
		tabsListElement
	}), [
		activateOnFocus,
		group,
		onTabActivation,
		registerIndicatorUpdateListener,
		registerTabResizeObserverElement,
		tabsListElement
	]);
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [ref, setTabsListElement],
		props: [{
			"aria-orientation": orientation === "vertical" ? "vertical" : void 0,
			role: "tablist",
			onKeyDown: rootProps.onKeyDown
		}, elementProps],
		stateAttributesMapping: tabsStateAttributesMapping
	});
	return /* @__PURE__ */ jsx(TabsListContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") TabsList.displayName = "TabsList";
//#endregion
export { TabsList };
