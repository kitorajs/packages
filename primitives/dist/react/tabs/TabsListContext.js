"use client";
import * as React from "react";
//#region src/react/tabs/TabsListContext.ts
const TabsListContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") TabsListContext.displayName = "TabsListContext";
/** Inside `Tabs.List`: the list's element and activation settings, for a tab of your own. */
function useTabsListContext() {
	const context = React.useContext(TabsListContext);
	if (context === void 0) throw new Error("kitora: TabsListContext is missing. Tabs.Tab and Tabs.Indicator must be placed within <Tabs.List>.");
	return context;
}
//#endregion
export { TabsListContext, useTabsListContext };
