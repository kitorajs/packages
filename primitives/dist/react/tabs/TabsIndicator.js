"use client";
import { isIndicatorVisible } from "../../core/tabs.js";
import { TABS_INDICATOR_PREHYDRATION_SCRIPT, measureActiveTab } from "../../dom/tabs-indicator.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useCSPContext } from "../csp-provider.js";
import { useTabsListContext } from "./TabsListContext.js";
import { tabsStateAttributesMapping, useTabsRootContext } from "./TabsRootContext.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/tabs/TabsIndicator.tsx
const stateAttributesMapping = {
	...tabsStateAttributesMapping,
	activeTabPosition: () => null,
	activeTabSize: () => null
};
const subscribeNothing = () => () => {};
/** True while React hydrates server-rendered markup, false on a fresh client mount. */
function useIsHydrating() {
	return React.useSyncExternalStore(subscribeNothing, () => false, () => true);
}
/**
* A visual indicator that follows the selected tab. It writes the tab's position and size as `--active-tab-left`,
* `-right`, `-top`, `-bottom`, `-width` and `-height` for styles to read, and stays `hidden` until the layout is
* settled. Renders a `<span>`.
*/
function TabsIndicator(componentProps) {
	const { renderBeforeHydration = false, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { getTabElementBySelectedValue, orientation, tabActivationDirection, value } = useTabsRootContext();
	const { tabsListElement, registerIndicatorUpdateListener } = useTabsListContext();
	const isHydrating = useIsHydrating();
	const { nonce } = useCSPContext();
	const [, rerender] = React.useReducer((count) => count + 1, 0);
	React.useEffect(() => registerIndicatorUpdateListener(rerender), [registerIndicatorUpdateListener]);
	let box = null;
	let isTabSelected = false;
	if (value != null && tabsListElement != null) {
		isTabSelected = true;
		const activeTab = getTabElementBySelectedValue(value);
		box = activeTab != null ? measureActiveTab(activeTab, tabsListElement) : {
			left: 0,
			right: 0,
			top: 0,
			bottom: 0,
			width: 0,
			height: 0
		};
	}
	const { left = 0, right = 0, top = 0, bottom = 0, width = 0, height = 0 } = box ?? {};
	const activeTabPosition = React.useMemo(() => isTabSelected ? {
		left,
		right,
		top,
		bottom
	} : null, [
		left,
		right,
		top,
		bottom,
		isTabSelected
	]);
	const activeTabSize = React.useMemo(() => isTabSelected ? {
		width,
		height
	} : null, [
		width,
		height,
		isTabSelected
	]);
	const style = React.useMemo(() => {
		if (!isTabSelected) return void 0;
		return {
			"--active-tab-left": `${left}px`,
			"--active-tab-right": `${right}px`,
			"--active-tab-top": `${top}px`,
			"--active-tab-bottom": `${bottom}px`,
			"--active-tab-width": `${width}px`,
			"--active-tab-height": `${height}px`
		};
	}, [
		left,
		right,
		top,
		bottom,
		width,
		height,
		isTabSelected
	]);
	const displayIndicator = isTabSelected && isIndicatorVisible({
		width,
		height
	});
	const element = useRenderElement("span", componentProps, {
		state: {
			orientation,
			activeTabPosition,
			activeTabSize,
			tabActivationDirection
		},
		ref,
		props: [
			{
				role: "presentation",
				style,
				hidden: !displayIndicator
			},
			elementProps,
			{ suppressHydrationWarning: true }
		],
		stateAttributesMapping
	});
	if (value == null) return null;
	return /* @__PURE__ */ jsxs(React.Fragment, { children: [element, isHydrating && renderBeforeHydration ? /* @__PURE__ */ jsx("script", {
		nonce,
		dangerouslySetInnerHTML: { __html: TABS_INDICATOR_PREHYDRATION_SCRIPT },
		suppressHydrationWarning: true
	}) : null] });
}
if (process.env.NODE_ENV !== "production") TabsIndicator.displayName = "TabsIndicator";
//#endregion
export { TabsIndicator };
