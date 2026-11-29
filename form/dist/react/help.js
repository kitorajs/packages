"use client";
import { createContext, useContext, useMemo } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/help.tsx
const FormHelpContext = /* @__PURE__ */ createContext({});
/** The nearest form's help choice (empty outside one). */
function useFormHelp() {
	return useContext(FormHelpContext);
}
/** Sets the help choice for the fields below; nests, only the values given override the parent's. */
function FormHelpProvider({ renderHelp, helpDisplay, children }) {
	const parent = useFormHelp();
	const value = useMemo(() => ({
		renderHelp: renderHelp ?? parent.renderHelp,
		helpDisplay: helpDisplay ?? parent.helpDisplay
	}), [
		renderHelp,
		helpDisplay,
		parent
	]);
	return /* @__PURE__ */ jsx(FormHelpContext.Provider, {
		value,
		children
	});
}
//#endregion
export { FormHelpProvider, useFormHelp };
