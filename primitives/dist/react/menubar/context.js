"use client";
import * as React from "react";
//#region src/react/menubar/context.ts
const MenubarContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") MenubarContext.displayName = "MenubarContext";
/** The enclosing menubar, or null outside one. */
function useMenubarContext() {
	return React.useContext(MenubarContext);
}
//#endregion
export { MenubarContext, useMenubarContext };
