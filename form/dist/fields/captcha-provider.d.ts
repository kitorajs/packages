import { ColorScheme } from "./color-scheme.js";
//#region src/fields/captcha-provider.d.ts
/** What a provider tells the field. */
export interface CaptchaCallbacks {
  /** A challenge was solved; `token` is what the server verifies. */
  onToken(token: string): void;
  /** The token expired before submit — the field clears its value (the user solves again). */
  onExpire(): void;
  /**
   * The challenge could not run (script blocked, network, misconfiguration).
   * `code` is the vendor's error code when it gave one; the field writes the
   * message itself, in the form's locale (`captcha.error` / `captcha.errorCode`).
   */
  onError(code?: string): void;
}
/** Presentation hints the field passes on every render. */
export interface CaptchaRenderOptions {
  theme: ColorScheme;
}
/** A rendered challenge. */
export interface CaptchaWidget {
  /** The current token, if solved and not expired. */
  getToken(): string | undefined;
  /** Discard the token and show a fresh challenge (after a failed submit or a form reset). */
  reset(): void;
  /** Tear the challenge down (the field unmounts or re-renders it for a theme change). */
  remove(): void;
}
/**
 * A CAPTCHA vendor behind CaptchaField. `id` names it in the form model
 * (`props.provider`); `render` mounts a challenge into `container` and
 * resolves once it is live (reject when the vendor script cannot load).
 */
export interface CaptchaProvider {
  readonly id: string;
  render(container: HTMLElement, callbacks: CaptchaCallbacks, options: CaptchaRenderOptions): Promise<CaptchaWidget>;
}
/** Turnstile's script, explicit-render mode (the adapter decides where and when a widget appears). */
export declare const TURNSTILE_SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Marker on the script tag the adapter injects, so a second field finds the same load. */
export declare const TURNSTILE_SCRIPT_MARKER = "turnstile";
/**
 * Cloudflare's published TEST site keys (work on any hostname, incl.
 * localhost): `pass` always passes (visible widget), `block` always fails,
 * `interactive` forces an interactive challenge. Pair with the matching test
 * secret on the server (`TURNSTILE_TEST_SECRETS`).
 */
export declare const TURNSTILE_TEST_SITE_KEYS: {
  readonly pass: "1x00000000000000000000AA";
  readonly block: "2x00000000000000000000AB";
  readonly interactive: "3x00000000000000000000FF";
};
/** Turnstile widget sizes. Canonical list. */
export declare const TURNSTILE_SIZES: readonly ["normal", "compact", "flexible"];
/** A Turnstile widget size from `TURNSTILE_SIZES`. */
export type TurnstileSize = (typeof TURNSTILE_SIZES)[number];
/** The slice of `window.turnstile` the adapter uses. */
export interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string | undefined;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
  getResponse(widgetId: string): string | undefined;
}
/**
 * Load Turnstile's script once per page (reusing a tag another field added)
 * and resolve with its API. Rejects when the script fails to load (blocked by
 * an extension or CSP) — the field shows that as an error with a retry.
 */
export declare function loadTurnstile(scriptUrl?: string): Promise<TurnstileApi>;
/** Options of `turnstileProvider`: the site key and how the widget looks and loads. */
export interface TurnstileOptions {
  /** The widget's public site key (or a {@link TURNSTILE_TEST_SITE_KEYS} key while developing). */
  siteKey: string;
  /**
   * Widget size.
   * @default "flexible"
   */
  size?: TurnstileSize;
  /** Turnstile "action" label, echoed in analytics and the verify response. */
  action?: string;
  /** Escape hatch: how to obtain the API (a self-hosted script URL, a CSP-nonce loader, a test double). Default {@link loadTurnstile}. */
  load?: () => Promise<TurnstileApi>;
}
/** A {@link CaptchaProvider} for Cloudflare Turnstile. */
export declare function turnstileProvider({ siteKey, size, action, load }: TurnstileOptions): CaptchaProvider;
//#endregion