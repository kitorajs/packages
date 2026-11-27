"use client";
import * as React from "react";
//#region src/react/number-field/scrub-context.ts
const NumberFieldScrubAreaContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") NumberFieldScrubAreaContext.displayName = "NumberFieldScrubAreaContext";
function useNumberFieldScrubAreaContext() {
	const context = React.useContext(NumberFieldScrubAreaContext);
	if (context === void 0) throw new Error("kitora: NumberFieldScrubAreaContext is missing. NumberFieldScrubArea parts must be placed within <NumberField.ScrubArea>.");
	return context;
}
//#endregion
export { NumberFieldScrubAreaContext, useNumberFieldScrubAreaContext };
