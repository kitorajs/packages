"use client";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/csp-provider.tsx
const DEFAULT_CSP_CONTEXT_VALUE = { disableStyleElements: false };
const CSPContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") CSPContext.displayName = "CSPContext";
/** The enclosing provider's configuration, or the defaults. */
function useCSPContext() {
	return React.useContext(CSPContext) ?? DEFAULT_CSP_CONTEXT_VALUE;
}
/** Provides the CSP configuration to every part below it. */
function CSPProvider(props) {
	const { children, nonce, disableStyleElements } = props;
	const value = React.useMemo(() => ({
		nonce,
		disableStyleElements
	}), [nonce, disableStyleElements]);
	return /* @__PURE__ */ jsx(CSPContext.Provider, {
		value,
		children
	});
}
if (process.env.NODE_ENV !== "production") CSPProvider.displayName = "CSPProvider";
//#endregion
export { CSPContext, CSPProvider, useCSPContext };
