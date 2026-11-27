//#region src/core/errors.d.ts
/** Closed set of failure codes the presets understand. Adapters map their backend's errors onto these. */
export declare const AUTH_ERROR_CODES: readonly ["invalid-credentials", "account-locked", "email-taken", "email-not-verified", "weak-password", "invalid-code", "expired", "rate-limited", "not-found", "forbidden", "network", "unknown"];
/** A failure code: one of `AUTH_ERROR_CODES`. */
export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[number];
/** A coded auth failure, with an optional message, the field it belongs to and a retry delay. */
export interface AuthError {
  readonly code: AuthErrorCode;
  /** Human message; the presets fall back to {@link DEFAULT_ERROR_MESSAGES}. */
  readonly message?: string;
  /** The field the error belongs to, when it is about one ("email", "password", "code"). */
  readonly field?: string;
  /** Seconds until a retry is allowed (`rate-limited`). */
  readonly retryAfter?: number;
}
/** What every adapter call resolves to: `{ ok: true, value }` on success, `{ ok: false, error }` on failure. */
export type AuthResult<T = void> = {
  readonly ok: true;
  readonly value: T;
} | {
  readonly ok: false;
  readonly error: AuthError;
};
/** The message shown for each failure code when the error carries none of its own. */
export declare const DEFAULT_ERROR_MESSAGES: { readonly [C in AuthErrorCode]: string; };
/** A successful result holding `value`. */
export declare const ok: <T>(value: T) => AuthResult<T>;
/** A successful result with no value, for calls that only succeed or fail. */
export declare const okVoid: AuthResult;
/** A failed result with `code`, plus any message, field or retry delay in `extra`. */
export declare const fail: (code: AuthErrorCode, extra?: Omit<AuthError, "code">) => {
  readonly ok: false;
  readonly error: AuthError;
};
/** The message to show for an error: its own, else the default for its code. */
export declare function errorMessage(error: AuthError, messages?: Partial<Record<AuthErrorCode, string>>): string;
//#endregion