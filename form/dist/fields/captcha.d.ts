import { BaseFieldProps } from "./fields.js";
import { CaptchaProvider } from "./captcha-provider.js";
//#region src/fields/captcha.d.ts
export interface CaptchaFieldProps extends Omit<BaseFieldProps, "pattern" | "prefix" | "suffix" | "counter" | "inputMode" | "minLength" | "maxLength" | "autoComplete" | "placeholder" | "default"> {
  /** The CAPTCHA vendor (e.g. `turnstileProvider({ siteKey })`). Keep it stable across renders (module scope or `useMemo`): a new provider re-renders the challenge. */
  provider: CaptchaProvider;
  /** Text shown once solved. Default: the catalog's `captcha.verified`. */
  verifiedText?: string;
}
/** A provider-agnostic CAPTCHA slot whose value is the provider's token; required by default, verify it on the server with `verifyCaptcha`. */
export declare function CaptchaField({ name, provider, verifiedText, required, ...rest }: CaptchaFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion