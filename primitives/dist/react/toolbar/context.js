"use client";
import * as React from "react";
//#region src/react/toolbar/context.ts
const ToolbarRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") ToolbarRootContext.displayName = "ToolbarRootContext";
function useToolbarRootContext(partOrOptional) {
	const value = React.useContext(ToolbarRootContext);
	if (value === void 0 && partOrOptional !== true) throw new Error(`kitora: <${partOrOptional}> must be used within <Toolbar.Root>.`);
	return value;
}
const ToolbarGroupContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") ToolbarGroupContext.displayName = "ToolbarGroupContext";
/** Gives what it wraps no toolbar: a popup portaled out of a toolbar holds controls (a `ToggleGroup`, a `Toolbar` of its own) that must not join the toolbar its trigger is in. */
function ToolbarContextReset({ children }) {
	return React.createElement(ToolbarRootContext.Provider, { value: void 0 }, React.createElement(ToolbarGroupContext.Provider, { value: void 0 }, children));
}
//#endregion
export { ToolbarContextReset, ToolbarGroupContext, ToolbarRootContext, useToolbarRootContext };
