import { ServerIssue } from "../core/types.js";
import "../core/index.js";
import { SourceResult } from "./types.js";
import { JSONSchemaSourceOptions } from "./json-schema.js";
//#region src/sources/openapi.d.ts
/** HTTP methods an OpenAPI path item may hold operations under. Canonical list. */
export declare const HTTP_METHODS: readonly ["get", "put", "post", "delete", "options", "head", "patch", "trace"];
/** One of {@link HTTP_METHODS}: an HTTP method an operation can use. */
export type HttpMethod = (typeof HTTP_METHODS)[number];
/** The media type whose schema becomes the form. */
export declare const JSON_MEDIA_TYPE = "application/json";
/** Where the operation submits. */
export interface OpenAPIEndpoint {
  method: HttpMethod;
  path: string;
}
/** Options of the OpenAPI source: the JSON Schema options plus which operation's request body becomes the form. */
export interface OpenAPISourceOptions extends JSONSchemaSourceOptions {
  /** The operation's `operationId`. */
  operation: string;
}
/**
 * The form of an OpenAPI operation's JSON request body. Throws when the
 * operation or its JSON body does not exist (a typo must not render an empty form).
 */
export declare function fromOpenAPI<T = unknown>(spec: Record<string, unknown>, opts: OpenAPISourceOptions): SourceResult<T> & {
  endpoint: OpenAPIEndpoint;
};
/** A JSON Pointer (`#/items/0/sku` or `/items/0/sku`) as a dot path (`items.0.sku`). */
export declare function pointerToPath(pointer: string): string;
/**
 * RFC 9457 problem details → field issues. Reads `errors[]` (`pointer` +
 * `detail`/`message`) and the RFC 7807 example's `invalid-params[]` (`name` +
 * `reason`); with neither, the problem's `detail` (or `title`) becomes one
 * form-level issue. Anything that is not a problem object yields none.
 */
export declare function problemDetailsToIssues(body: unknown): ServerIssue[];
//#endregion