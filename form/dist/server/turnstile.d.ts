import { CaptchaVerifier, FetchLike } from "./captcha.js";
//#region src/server/turnstile.d.ts
/** Cloudflare Turnstile's verification endpoint. */
export declare const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
/**
 * Cloudflare's published TEST secret keys (they work on any hostname and are
 * not secrets): `pass` always succeeds, `fail` always fails, `spent` reports
 * the token as already used. Pair them with the test site keys on the client.
 */
export declare const TURNSTILE_TEST_SECRETS: {
  readonly pass: "1x0000000000000000000000000000000AA";
  readonly fail: "2x0000000000000000000000000000000AA";
  readonly spent: "3x0000000000000000000000000000000AA";
};
/** Options of the Cloudflare Turnstile verifier: the secret key, and the fetch and URL it calls. */
export interface TurnstileVerifierOptions {
  /** The widget's secret key (keep it server-side; read it from your secret store). */
  secret: string;
  /** Defaults to the global `fetch`. */
  fetch?: FetchLike;
  /**
   * Siteverify endpoint the token is posted to ({@link TURNSTILE_VERIFY_URL}).
   * @default "https://challenges.cloudflare.com/turnstile/v0/siteverify"
   */
  url?: string;
}
/** A {@link CaptchaVerifier} over Cloudflare Turnstile's siteverify endpoint. */
export declare function turnstileVerifier({ secret, fetch: doFetch, url }: TurnstileVerifierOptions): CaptchaVerifier;
//#endregion