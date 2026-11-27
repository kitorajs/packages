"use client";
import { SpreadsheetContext } from "./store-hooks.js";
import { useRef } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/provider.tsx
/** Shares a store and the grid handle with the parts inside it. */
function SpreadsheetProvider({ store, children }) {
	const api = useRef(null);
	return /* @__PURE__ */ jsx(SpreadsheetContext, {
		value: {
			store,
			api
		},
		children
	});
}
//#endregion
export { SpreadsheetProvider };
