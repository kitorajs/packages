"use client";
import * as React from "react";
//#region src/react/radioGroupContext.ts
const RadioGroupContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") RadioGroupContext.displayName = "RadioGroupContext";
/** The enclosing radio group, or `undefined` for a radio outside one. */
function useRadioGroupContext() {
	return React.useContext(RadioGroupContext);
}
//#endregion
export { RadioGroupContext, useRadioGroupContext };
