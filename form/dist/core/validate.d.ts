import { Issue } from "./types.js";
import { StandardIssue } from "./standard-schema.js";
//#region src/core/validate.d.ts
/**
 * Normalize a Standard Schema issue path into the canonical dot-index string.
 * Segments may be bare `PropertyKey` or `{ key }` objects (vendor-dependent);
 * an empty/absent path → "" = the form-level bucket.
 */
export declare function normalizeIssuePath(path?: ReadonlyArray<PropertyKey | {
  key: PropertyKey;
}>): string;
/** Map raw Standard Schema issues to engine `Issue`s with normalized paths. */
export declare function toIssues(raw: ReadonlyArray<StandardIssue>): Issue[];
/** Is `path` within the validation `scope` prefix? (subset-by-prefix, K4) */
export declare function inScope(path: string, scope: string): boolean;
//#endregion