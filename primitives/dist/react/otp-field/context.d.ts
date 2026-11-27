import { OTPFieldModel } from "./use-otp-field.js";
import "react";
//#region src/react/otp-field/context.d.ts
export type OTPFieldRootContextValue = OTPFieldModel;
/** The enclosing `OTPFieldPreview.Root`'s model; throws outside one. */
export declare function useOTPFieldRootContext(): OTPFieldRootContextValue;
//#endregion