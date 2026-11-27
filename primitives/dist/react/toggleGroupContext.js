"use client";
import * as React from "react";
//#region src/react/toggleGroupContext.ts
const ToggleGroupContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") ToggleGroupContext.displayName = "ToggleGroupContext";
/** The enclosing toggle group, or `undefined` for a lone toggle. */
function useToggleGroupContext() {
	return React.useContext(ToggleGroupContext);
}
//#endregion
export { ToggleGroupContext, useToggleGroupContext };
