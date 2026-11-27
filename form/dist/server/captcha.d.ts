import { ServerIssue } from "../core/types.js";
import "../core/index.js";
//#region src/server/captcha.d.ts
/** What a provider said about one token. `errorCodes` are the provider's own codes (kept verbatim for logs). */
export interface CaptchaVerdict {
  success: boolean;
  errorCodes: string[];
  /** Hostname the challenge was solved on, when the provider reports it (check it against your own). */
  hostname?: string;
}
/** Context a verifier may forward: the client IP (an optional extra signal for most providers) and an abort signal. */
export interface CaptchaVerifyContext {
  remoteIp?: string;
  signal?: AbortSignal;
}
/** Ask a provider about a token. Throwing is a transport failure (network, 5xx), distinct from a `success: false` verdict. */
export type CaptchaVerifier = (token: string, ctx: CaptchaVerifyContext) => Promise<CaptchaVerdict>;
/** The fetch a verifier calls — the global `fetch` shape, injectable for tests and custom transports. */
export type FetchLike = (input: string, init: {
  method: string;
  body: URLSearchParams;
  signal?: AbortSignal;
}) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}>;
/** Messages {@link verifyCaptcha} returns (localize by passing your own). */
export declare const CAPTCHA_MESSAGES: {
  readonly missing: "Complete the verification";
  readonly rejected: "Verification failed, please try again";
  readonly unavailable: "Verification is unavailable right now, please try again";
};
/** The texts {@link verifyCaptcha} returns, one per outcome of {@link CAPTCHA_MESSAGES}. */
export type CaptchaMessages = { [K in keyof typeof CAPTCHA_MESSAGES]: string; };
/** Options of {@link verifyCaptcha}: the verify context plus message overrides. */
export interface VerifyCaptchaOptions extends CaptchaVerifyContext {
  /** Override the default messages (localization). */
  messages?: Partial<CaptchaMessages>;
}
/**
 * Verify the CAPTCHA token at `path` of `values` (decoded posted values or a
 * typed submit payload) and answer issues in the shape
 * every server check uses: `[]` when the provider accepts it, one issue on the
 * field otherwise (`missing` / `rejected`, or `unavailable` when the provider
 * could not be reached — the submit fails closed, never open).
 */
export declare function verifyCaptcha(values: object, path: string, verifier: CaptchaVerifier, opts?: VerifyCaptchaOptions): Promise<ServerIssue[]>;
//#endregion