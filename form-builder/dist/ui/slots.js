"use client";
import { createContext, useContext } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/ui/slots.tsx
const SlotsContext = /* @__PURE__ */ createContext({});
/** Sets the renderer slots for the pieces below. */
function BuilderSlotsProvider({ slots, children }) {
	return /* @__PURE__ */ jsx(SlotsContext.Provider, {
		value: slots,
		children
	});
}
/** The renderer slots in effect. */
function useBuilderSlots() {
	return useContext(SlotsContext);
}
const ShellContext = /* @__PURE__ */ createContext(null);
/** The shell state, or null outside `FormBuilder.Root`. */
function useShell() {
	return useContext(ShellContext);
}
//#endregion
export { BuilderSlotsProvider, ShellContext, useBuilderSlots, useShell };
