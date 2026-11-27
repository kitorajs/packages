import { FieldPath } from "./paths.js";
//#region src/core/submit-error.d.ts
/** Discriminator of the plain JSON shape; a value carrying it is a submit error. */
export declare const SUBMIT_ERROR_KIND = "submit-error";
/** Machine codes the store itself produces (an author's `code` is any string). */
export declare const SUBMIT_ERROR_CODES: {
  /** The submit's `signal` was aborted. */
  readonly aborted: "aborted";
  /** The submit ran past `timeoutMs`. */
  readonly timeout: "timeout";
  /** The handler threw something that is not a SubmitError (wrapped). */
  readonly unknown: "unknown";
  /** HTTP 403 — with `csrf` configured the store refreshes the token and retries once. */
  readonly forbidden: "forbidden";
  /** HTTP 429 — `retryAfterMs` says how long; the store cools down until then. */
  readonly rateLimited: "rate_limited";
  /** HTTP 409 / 412 — someone else saved first; `theirs` is their record. */
  readonly conflict: "conflict";
  /** HTTP 422 — the server's field messages. */
  readonly validation: "validation";
  /** Any other non-2xx answer. */
  readonly http: "http";
  /** Refused on the client before sending: a submit gate (`<Form integrity>`'s honeypot / timing trap / check) said no. */
  readonly integrity: "integrity";
};
/** The HTTP statuses the submit-recovery paths branch on. */
export declare const HTTP_STATUS: {
  readonly forbidden: 403;
  readonly conflict: 409;
  readonly preconditionFailed: 412;
  readonly unprocessable: 422;
  readonly tooManyRequests: 429;
  /** First server-error status: 5xx answers are retryable. */
  readonly serverError: 500;
};
/** Wait used for a 429 that names no `Retry-After` (ms). Long enough not to hammer a limiter, short enough to read. */
export declare const DEFAULT_RETRY_AFTER_MS = 5000;
/**
 * The agreed shape:
 * - `message` — form-level text, shown by `Form.Status`
 * - `fields` — field path → message; applied as server errors on those fields
 * - `code` — optional machine code (`"card_declined"`, or one of {@link SUBMIT_ERROR_CODES})
 * - `retryable` — `Form.Status` offers `retry()` when true
 * - `conflict` — a 409-style conflict: status becomes `"conflict"` instead of `"error"`
 * - `status` — the HTTP status when the failure came from a response (403 drives the CSRF retry)
 * - `retryAfterMs` — a rate limit's wait; the store refuses to resubmit until it passes
 * - `theirs` — on a conflict, the server's CURRENT record (any JSON value; the
 *   form's value shape when the server follows the convention) for the theirs-vs-mine view
 */
export interface SubmitErrorInit<T = unknown> {
  message?: string;
  fields?: Partial<Record<FieldPath<T> & string, string>>;
  code?: string;
  retryable?: boolean;
  conflict?: boolean;
  status?: number;
  retryAfterMs?: number;
  theirs?: unknown;
}
/** The plain JSON form of a {@link SubmitError} (what a server action returns). */
export interface SubmitErrorJSON {
  kind: typeof SUBMIT_ERROR_KIND;
  message: string;
  fields: Record<string, string>;
  code?: string;
  retryable: boolean;
  conflict: boolean;
  status?: number;
  retryAfterMs?: number;
  theirs?: unknown;
}
/** Default form-level text when a SubmitError carries only field messages. */
export declare const SUBMIT_ERROR_DEFAULT_MESSAGE = "The form could not be submitted";
/**
 * A submit failure with field messages. Throw it from `onSubmit` (or return its
 * JSON from a server action). `T` types `fields` keys against the form's paths.
 */
export declare class SubmitError<T = unknown> extends Error {
  readonly kind = "submit-error";
  readonly fields: Record<string, string>;
  readonly code?: string;
  readonly retryable: boolean;
  readonly conflict: boolean;
  readonly status?: number;
  readonly retryAfterMs?: number;
  readonly theirs?: unknown;
  constructor(init: SubmitErrorInit<T>, opts?: {
    cause?: unknown;
  });
  /** The plain JSON shape (`JSON.stringify` calls this). */
  toJSON(): SubmitErrorJSON;
  /** Rehydrate a SubmitError (or its JSON shape) into an instance. */
  static from(x: SubmitError | SubmitErrorJSON): SubmitError;
}
/** Structural check: a {@link SubmitError} instance or its plain JSON shape (field messages must be strings). */
export declare function isSubmitError(x: unknown): x is SubmitError | SubmitErrorJSON;
/** The part of a fetch `Response` the mapper reads (any HTTP client's response can be adapted to it). */
export interface HttpResponseLike {
  status: number;
  headers: {
    get(name: string): string | null;
  };
  /** Parsed body; a rejection (no JSON body) is treated as no body. */
  json?(): Promise<unknown>;
}
/**
 * `Retry-After` in ms: delta-seconds or an HTTP date (measured from `now`).
 * `undefined` when absent or unreadable; never negative.
 */
export declare function parseRetryAfter(header: string | null, now?: number): number | undefined;
/**
 * Turn a non-2xx response into the {@link SubmitError} the store knows how to
 * recover from. Body convention, all optional:
 * `{ message?: string, fields?: { [path]: string }, current?: <the record> }`
 * (`current` is the server's version of the record on a 409/412). Use it in a
 * submit handler: `if (!res.ok) throw await submitErrorFromResponse(res)`.
 *
 * - 403 → `forbidden` (the CSRF retry hook)
 * - 409 / 412 → `conflict: true`, `theirs` = `current`
 * - 422 → `validation` with `fields`
 * - 429 → `rate_limited`, retryable, `retryAfterMs` from `Retry-After` (default {@link DEFAULT_RETRY_AFTER_MS})
 * - 5xx → `http`, retryable; anything else → `http`
 */
export declare function submitErrorFromResponse(res: HttpResponseLike, opts?: {
  now?: number;
}): Promise<SubmitError>;
//#endregion