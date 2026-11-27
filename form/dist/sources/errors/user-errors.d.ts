import { ErrorSource } from "../../core/map-errors.js";
import "../../core/index.js";
//#region src/sources/errors/user-errors.d.ts
/**
 * Leading segments of a `userErrors[].field` that name the mutation's input
 * argument, not a form field (e.g. `["input", "title"]`). Dropped before
 * the path map sees the name.
 */
export declare const INPUT_ARG_SEGMENTS: readonly string[];
/** A field named as a string or a segment list, input-argument prefix dropped. */
export declare function userErrorFieldName(x: unknown): string | undefined;
/**
 * Mutation payload `userErrors: [{ field: string[] | null, message, code }]`.
 * Accepts the response, its `data`, a mutation payload, or a client error
 * carrying the response. An empty list is a recognised success (`[]`), not
 * "unknown shape".
 */
export declare const userErrorsSource: ErrorSource;
//#endregion