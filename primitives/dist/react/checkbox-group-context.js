"use client";
import * as React from "react";
//#region src/react/checkbox-group-context.ts
const CheckboxGroupContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") CheckboxGroupContext.displayName = "CheckboxGroupContext";
/** The enclosing checkbox group, or `undefined` for a checkbox outside one. */
function useCheckboxGroupContext() {
	return React.useContext(CheckboxGroupContext);
}
//#endregion
export { CheckboxGroupContext, useCheckboxGroupContext };
