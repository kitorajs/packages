"use client";
import * as React from "react";
//#region src/react/otp-field/context.ts
const OTPFieldRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") OTPFieldRootContext.displayName = "OTPFieldRootContext";
/** The enclosing `OTPFieldPreview.Root`'s model; throws outside one. */
function useOTPFieldRootContext() {
	const context = React.useContext(OTPFieldRootContext);
	if (context === void 0) throw new Error("kitora: OTPFieldRootContext is missing. OTPField parts must be placed within <OTPFieldPreview.Root>.");
	return context;
}
//#endregion
export { OTPFieldRootContext, useOTPFieldRootContext };
