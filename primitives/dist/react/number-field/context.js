"use client";
import * as React from "react";
//#region src/react/number-field/context.ts
const NumberFieldRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") NumberFieldRootContext.displayName = "NumberFieldRootContext";
/** The enclosing `NumberField.Root`'s model; throws outside one. */
function useNumberFieldRootContext() {
	const context = React.useContext(NumberFieldRootContext);
	if (context === void 0) throw new Error("kitora: NumberFieldRootContext is missing. NumberField parts must be placed within <NumberField.Root>.");
	return context;
}
//#endregion
export { NumberFieldRootContext, useNumberFieldRootContext };
