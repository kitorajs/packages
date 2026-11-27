//#region src/core/json.d.ts
/** A JSON leaf value: a string, number, boolean or `null`. */
export type JsonPrimitive = string | number | boolean | null;
/** Any JSON value: a primitive, an array or an object, read-only all the way down. */
export type JsonValue = JsonPrimitive | readonly JsonValue[] | {
  readonly [key: string]: JsonValue;
};
/** A JSON object: string keys to JSON values. */
export type JsonObject = {
  readonly [key: string]: JsonValue;
};
/** One step of a path: an object key or an array index. */
export type JsonPathSegment = string | number;
/** Where a node sits in a JSON value: the keys and indexes from the root, in order (the root is `[]`). */
export type JsonPath = readonly JsonPathSegment[];
/** The kind of a JSON value, as the viewer labels and colours it. */
export type JsonKind = "object" | "array" | "string" | "number" | "boolean" | "null";
/** The kind of a JSON value (`array` and `null` told apart from `object`). */
export declare function jsonKind(value: JsonValue): JsonKind;
/** Whether a JSON value is an object (not an array, not `null`). */
export declare function isJsonObject(value: JsonValue): value is JsonObject;
/** The children of a container as `[segment, value]` pairs; a primitive has none. */
export declare function jsonEntries(value: JsonValue): ReadonlyArray<readonly [JsonPathSegment, JsonValue]>;
/** Path styles for "Copy path": JS accessor (`$.users[0].name`), JSON Pointer (`/users/0/name`) or jq (`.users[0].name`). */
export declare const JSON_PATH_FORMATS: readonly ["js", "pointer", "jq"];
/** A path style for "Copy path": one of `JSON_PATH_FORMATS`. */
export type JsonPathFormat = (typeof JSON_PATH_FORMATS)[number];
/** Formats a path for copying. Keys that are not identifiers use bracket-quoted form; pointer escapes `~` and `/` (RFC 6901). */
export declare function formatJsonPath(path: JsonPath, format?: JsonPathFormat): string;
/** A stable string key for a path (used for open-state and match sets). */
export declare function pathKey(path: JsonPath): string;
/** A one-line preview of a value, for a collapsed node or a primitive: `{3 keys}`, `[12 items]`, `"text"`. */
export declare function jsonPreview(value: JsonValue): string;
/** What `searchJson` found: the matching nodes, the containers to open, and the matches in order. */
export interface JsonSearchResult {
  /** Keys of nodes whose key or primitive value contains the query. */
  readonly matches: ReadonlySet<string>;
  /** Keys of every ancestor of a match: the containers to open so each match shows. */
  readonly open: ReadonlySet<string>;
  /** Matches in document order, for "next match" navigation. */
  readonly ordered: readonly string[];
}
/** Case-insensitive search over keys and primitive values. An empty query matches nothing. */
export declare function searchJson(root: JsonValue, query: string): JsonSearchResult;
/** Keys of every container down to `depth` (root = depth 0), the default-open set. */
export declare function openToDepth(root: JsonValue, depth: number): Set<string>;
/** Reads a value at a path; undefined when the path does not exist. */
export declare function jsonAt(root: JsonValue, path: JsonPath): JsonValue | undefined;
/** One line of a flattened JSON tree, in document order. */
export interface JsonLine {
  readonly path: JsonPath;
  /** `pathKey(path)`, or `pathKey(path) + ":close"` for a closing bracket line. */
  readonly key: string;
  readonly value: JsonValue;
  /** Nesting depth; the root is 0. */
  readonly depth: number;
  /** True for a non-empty object or array (a node that can fold). */
  readonly container: boolean;
  readonly open: boolean;
  /** Last entry of its parent (no trailing comma). */
  readonly last: boolean;
  /** The closing bracket line of an open container: presentational, skipped by keyboard navigation. */
  readonly closing: boolean;
}
/**
 * The visible lines of a tree whose open containers are the keys in `open`: each node, and
 * after an open container's children its closing-bracket line. A renderer draws them in order;
 * keyboard navigation walks the ones that are not `closing`.
 */
export declare function flattenJson(root: JsonValue, open: ReadonlySet<string>): JsonLine[];
//#endregion