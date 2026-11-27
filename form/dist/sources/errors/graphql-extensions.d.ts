import { SubmitError } from "../../core/submit-error.js";
import { ErrorSource, MapErrorsOptions } from "../../core/map-errors.js";
import "../../core/index.js";
//#region src/sources/errors/graphql-extensions.d.ts
/**
 * Top-level GraphQL `errors[]`. The field comes from `extensions.field`
 * (string or segments), then `extensions.path`; the response `path` names a
 * RESPONSE field (`["sharingUpdate"]`), so it is not used — an error without
 * an explicit field is form-level. `extensions.code` becomes the code.
 */
export declare const graphQLErrorsSource: ErrorSource;
/** Both example GraphQL conventions: resolver errors with `extensions.field` first, then mutation `userErrors`. */
export declare const GRAPHQL_ERROR_SOURCES: readonly ErrorSource[];
/** {@link mapErrors} with {@link GRAPHQL_ERROR_SOURCES} — for a backend that follows those conventions. */
export declare function submitErrorFromGraphQL<T = unknown>(input: unknown, opts?: Omit<MapErrorsOptions<T>, "sources">): SubmitError<T> | undefined;
//#endregion