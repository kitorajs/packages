"use client";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { usePresence } from "../presence.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping, transitionStatusOfPresence } from "../transition-status.js";
import { useId as useId$1 } from "../useId.js";
import { useRegisteredItem } from "../useItemRegistry.js";
import { tabsStateAttributesMapping, useTabsRootContext } from "./TabsRootContext.js";
import "react";
//#region src/react/tabs/TabsPanel.tsx
const stateAttributesMapping = {
	...tabsStateAttributesMapping,
	...transitionStatusMapping
};
/** A panel shown when its tab is selected. Renders a `<div role="tabpanel">`. */
function TabsPanel(componentProps) {
	const { value, keepMounted = false, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { value: selectedValue, getTabIdByPanelValue, orientation, tabActivationDirection, panelRegistry, registerMountedTabPanel, unregisterMountedTabPanel } = useTabsRootContext();
	const id = useId$1();
	const { ref: registryRef, index } = useRegisteredItem(panelRegistry);
	const open = value === selectedValue;
	const presence = usePresence(open);
	const mounted = presence.mounted;
	const transitionStatus = transitionStatusOfPresence(presence.state);
	const hidden = !mounted;
	const correspondingTabId = getTabIdByPanelValue(value);
	const element = useRenderElement("div", componentProps, {
		state: {
			hidden,
			orientation,
			tabActivationDirection,
			transitionStatus
		},
		ref: [
			ref,
			registryRef,
			presence.ref
		],
		props: [{
			"aria-labelledby": correspondingTabId,
			hidden,
			id,
			role: "tabpanel",
			tabIndex: open ? 0 : -1,
			inert: !open,
			"data-index": index > -1 ? index : void 0
		}, elementProps],
		stateAttributesMapping
	});
	useIsoLayoutEffect(() => {
		if (hidden && !keepMounted) return void 0;
		registerMountedTabPanel(value, id);
		return () => unregisterMountedTabPanel(value, id);
	}, [
		hidden,
		keepMounted,
		value,
		id,
		registerMountedTabPanel,
		unregisterMountedTabPanel
	]);
	if (!(keepMounted || mounted)) return null;
	return element;
}
if (process.env.NODE_ENV !== "production") TabsPanel.displayName = "TabsPanel";
//#endregion
export { TabsPanel };
