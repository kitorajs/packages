"use client";
import { DEFAULT_FORMATTERS } from "../core/format.js";
import { createContext, useContext } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/format-context.tsx
const FormatContext = /* @__PURE__ */ createContext(DEFAULT_FORMATTERS);
/** Supplies {@link UploadFormatters} to every upload component below it; missing keys fall back to the defaults. */
function UploadFormatProvider({ formatters, children }) {
	return /* @__PURE__ */ jsx(FormatContext.Provider, {
		value: {
			...DEFAULT_FORMATTERS,
			...formatters
		},
		children
	});
}
/** The formatters in effect (the nearest provider's, else the defaults). */
function useUploadFormatters() {
	return useContext(FormatContext);
}
//#endregion
export { UploadFormatProvider, useUploadFormatters };
