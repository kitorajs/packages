"use client";
import * as React from "react";
//#region src/react/navigation-menu/context.ts
const NavigationMenuRootContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") NavigationMenuRootContext.displayName = "NavigationMenuRootContext";
function useNavigationMenuRootContext(part) {
	const value = React.useContext(NavigationMenuRootContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <NavigationMenu.Root>.`);
	return value;
}
function useNavigationMenuRootContextOptional() {
	return React.useContext(NavigationMenuRootContext);
}
const NavigationMenuItemContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") NavigationMenuItemContext.displayName = "NavigationMenuItemContext";
function useNavigationMenuItemContext(part) {
	const value = React.useContext(NavigationMenuItemContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <NavigationMenu.Item>.`);
	return value;
}
/** The roving group the triggers and links below use: the list's, or the open content's (which is its own group). Null outside both. */
const NavigationMenuGroupContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") NavigationMenuGroupContext.displayName = "NavigationMenuGroupContext";
/** True below this menu's own `Positioner`: its `Viewport` then renders the contents directly. A popup of another family above it (a popover holding an inline menu) does not count. */
const NavigationMenuPositionedContext = /* @__PURE__ */ React.createContext(false);
if (process.env.NODE_ENV !== "production") NavigationMenuPositionedContext.displayName = "NavigationMenuPositionedContext";
//#endregion
export { NavigationMenuGroupContext, NavigationMenuItemContext, NavigationMenuPositionedContext, NavigationMenuRootContext, useNavigationMenuItemContext, useNavigationMenuRootContext, useNavigationMenuRootContextOptional };
