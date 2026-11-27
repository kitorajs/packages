"use client";
import { shouldActivateOnFocus } from "../../core/tabs.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { mergePropsN } from "../mergeProps.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useId as useId$1 } from "../useId.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useButton } from "../useButton.js";
import { useRovingItem } from "../rovingGroup.js";
import { useTabsListContext } from "./TabsListContext.js";
import { useTabsRootContext } from "./TabsRootContext.js";
import * as React from "react";
//#region src/react/tabs/TabsTab.tsx
/** An individual interactive tab button that selects its panel. Renders a `<button role="tab">`. */
function TabsTab(componentProps) {
	const { disabled = false, value, id: idProp, nativeButton = true, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { value: activeTabValue, getTabPanelIdByValue, orientation, registerTab } = useTabsRootContext();
	const { activateOnFocus, onTabActivation, registerTabResizeObserverElement, roving, tabsListElement } = useTabsListContext();
	const id = useId$1(idProp);
	const active = value === activeTabValue;
	const tabElementRef = React.useRef(null);
	const { ref: rovingRef, tabIndex, onFocus: onRovingFocus } = useRovingItem(roving, {
		disabled: false,
		checked: active && !disabled,
		value
	});
	useIsoLayoutEffect(() => {
		const element = tabElementRef.current;
		if (!element) return void 0;
		return registerTab(element, {
			id,
			value,
			disabled
		});
	}, [
		registerTab,
		id,
		value,
		disabled
	]);
	React.useEffect(() => {
		const element = tabElementRef.current;
		if (!element) return void 0;
		return registerTabResizeObserverElement(element);
	}, [registerTabResizeObserverElement]);
	const setFocusedId = roving.setFocusedId;
	useIsoLayoutEffect(() => {
		if (!active || disabled) return;
		const list = tabsListElement;
		if (list != null && list.contains(list.ownerDocument.activeElement)) return;
		setFocusedId(id);
	}, [
		active,
		disabled,
		id,
		setFocusedId,
		tabsListElement
	]);
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton,
		focusableWhenDisabled: true
	});
	const tabPanelId = getTabPanelIdByValue(value);
	const isPressingRef = React.useRef(false);
	const isMainButtonRef = React.useRef(false);
	const activate = (nativeEvent) => {
		onTabActivation(value, createChangeEventDetails("none", nativeEvent, void 0, { activationDirection: "none" }));
	};
	return useRenderElement("button", componentProps, {
		state: {
			disabled,
			active,
			orientation
		},
		ref: [
			ref,
			buttonRef,
			rovingRef,
			tabElementRef
		],
		props: mergePropsN([
			{
				role: "tab",
				tabIndex,
				"aria-controls": tabPanelId,
				"aria-selected": active,
				id,
				onClick(event) {
					if (active || disabled) return;
					activate(event.nativeEvent);
				},
				onFocus(event) {
					if (active) return;
					if (!disabled) onRovingFocus();
					if (disabled) return;
					if (shouldActivateOnFocus({
						activateOnFocus,
						pressing: isPressingRef.current,
						mainButton: isMainButtonRef.current
					})) activate(event.nativeEvent);
				},
				onPointerDown(event) {
					if (active || disabled) return;
					isPressingRef.current = true;
					const handlePointerUp = () => {
						isPressingRef.current = false;
						isMainButtonRef.current = false;
					};
					isMainButtonRef.current = !event.button;
					event.currentTarget.ownerDocument.addEventListener("pointerup", handlePointerUp, { once: true });
				}
			},
			elementProps,
			getButtonProps
		])
	});
}
if (process.env.NODE_ENV !== "production") TabsTab.displayName = "TabsTab";
//#endregion
export { TabsTab };
