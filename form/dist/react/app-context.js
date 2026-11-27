"use client";
import { createContext, useContext } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/app-context.tsx
const AppContextContext = /* @__PURE__ */ createContext(void 0);
/** Give every `useForm` below this app context (merged under each form's own `context`). */
function AppContextProvider({ value, children }) {
	const outer = useContext(AppContextContext);
	return /* @__PURE__ */ jsx(AppContextContext.Provider, {
		value: outer ? {
			...outer,
			...value
		} : value,
		children
	});
}
/** The app context provided above (undefined when none) — what `useForm` merges under `config.context`. */
function useProvidedAppContext() {
	return useContext(AppContextContext);
}
//#endregion
export { AppContextProvider, useProvidedAppContext };
