import { FieldPath } from "./paths.js";
import { SubmitError } from "./submit-error.js";
//#region src/core/map-errors.d.ts
/** One failure as the server named it. `field` is the server's field name (dot-joined); absent = form-level. */
export interface RawIssue {
  field?: string;
  message: string;
  code?: string;
}
/**
 * Recognise one wire shape. Returns `undefined` when `input` is not that shape
 * (so the next source gets a chance), or the issues it found (possibly none).
 */
export type ErrorSource = (input: unknown) => RawIssue[] | undefined;
/**
 * Server field name → form path. A record maps exact names (`"account_id": "setup.accountId"`);
 * a function decides per name. Return `null` (or omit the key) to keep the issue form-level.
 */
export type ErrorPathMap<T> = Partial<Record<string, FieldPath<T>>> | ((serverField: string) => FieldPath<T> | null | undefined);
/** Options of mapping a server error onto form paths: the wire shapes to recognise, the name-to-path map and the known paths. */
export interface MapErrorsOptions<T> {
  /** Wire shapes to try, in order; the first that recognises the input wins. Default {@link DEFAULT_ERROR_SOURCES} (form-level message only). */
  sources?: readonly ErrorSource[];
  /**
   * Translate server field names to form paths. Without it a server name is
   * used as the form path when it is a field the caller lists in `known`, or
   * verbatim when `known` is absent.
   */
  paths?: ErrorPathMap<T>;
  /** Form paths that exist; an unmapped server name outside it becomes a form-level message instead of a dangling field error. */
  known?: readonly FieldPath<T>[];
  /** Form-level text when only field issues were reported (default: SubmitError's default message). */
  message?: string;
}
/** True for a non-null, non-array object (a JSON record or a class instance). */
export declare const isErrorRecord: (x: unknown) => x is Record<string, unknown>;
/** `x` when it is a non-empty string, else `undefined`. */
export declare const nonEmptyString: (x: unknown) => string | undefined;
/**
 * `["lines", 0, "qty"]` → `lines.0.qty`. Leading segments listed in
 * `dropLeading` are removed first (a backend that prefixes every field with
 * its input argument passes that name); the last segment is never dropped.
 * Non-string, non-number segments are ignored; an empty result is `undefined`.
 */
export declare function joinFieldSegments(segments: readonly unknown[], dropLeading?: readonly string[]): string | undefined;
/**
 * The GraphQL response envelope (`{ errors?, data? }`, per the GraphQL spec)
 * inside `input`: the response itself, or a client error that carries it on
 * `.response` (graphql-request's `ClientError` and similar wrappers).
 */
export declare function graphQLResponseOf(input: unknown): Record<string, unknown> | undefined;
/**
 * The backend-neutral default: ONE form-level issue carrying the server's own
 * words. Reads, in order, the first `errors[].message` of a GraphQL response
 * (the spec's shape — field locations are NOT read, that is a convention), then
 * a thrown Error's (or `{ message }` object's) `message`. Recognises nothing
 * else, so a clean payload maps to `undefined`.
 */
export declare const messageSource: ErrorSource;
/** What `mapErrors` tries when no `sources` are passed: the server's message, form-level. */
export declare const DEFAULT_ERROR_SOURCES: readonly ErrorSource[];
/**
 * Turn a server failure into a {@link SubmitError}, or `undefined` when no
 * source recognised it or it carried no issues (a clean payload).
 * Field issues go to `fields` (first message per path wins); form-level and
 * unmapped issues join into `message`. `code` = the first issue's code, or
 * `validation` when every issue landed on a field.
 *
 * In an `onSubmit`: `const err = mapErrors(res, { sources, paths }); if (err) throw err`.
 */
export declare function mapErrors<T = unknown>(input: unknown, opts?: MapErrorsOptions<T>): SubmitError<T> | undefined;
//#endregion