"use client";
import * as React from "react";
//#region src/react/tabs/TabsRootContext.ts
const TabsRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") TabsRootContext.displayName = "TabsRootContext";
/** Inside `Tabs.Root`: the value, its setter, the orientation and the registered tabs, for a tab or a panel of your own. */
function useTabsRootContext() {
	const context = React.useContext(TabsRootContext);
	if (context === void 0) throw new Error("kitora: TabsRootContext is missing. Tabs parts must be placed within <Tabs.Root>.");
	return context;
}
/** The direction as `data-activation-direction`; every Tabs part writes it (except the tab itself). */
const tabsStateAttributesMapping = { tabActivationDirection: (direction) => ({ "data-activation-direction": direction }) };
//#endregion
export { TabsRootContext, tabsStateAttributesMapping, useTabsRootContext };
