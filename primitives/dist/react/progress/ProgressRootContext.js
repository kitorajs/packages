"use client";
import * as React from "react";
//#region src/react/progress/ProgressRootContext.ts
const ProgressRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") ProgressRootContext.displayName = "ProgressRootContext";
/** Inside `Progress.Root`: the value, its status and formatting, for a part of your own. */
function useProgressRootContext() {
	const context = React.useContext(ProgressRootContext);
	if (context === void 0) throw new Error("kitora: ProgressRootContext is missing. Progress parts must be placed within <Progress.Root>.");
	return context;
}
/** The status as the one attribute styles key on: `data-progressing`, `data-complete` or `data-indeterminate`. */
const progressStateAttributesMapping = { status(value) {
	if (value === "progressing") return { "data-progressing": "" };
	if (value === "complete") return { "data-complete": "" };
	if (value === "indeterminate") return { "data-indeterminate": "" };
	return null;
} };
//#endregion
export { ProgressRootContext, progressStateAttributesMapping, useProgressRootContext };
