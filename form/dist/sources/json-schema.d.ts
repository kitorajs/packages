import { StandardSchemaV1 } from "../core/standard-schema.js";
import "../core/index.js";
import { SchemaSource, SourceOptions, SourceResult } from "./types.js";
import { UiSchema } from "./ui-schema.js";
//#region src/sources/json-schema.d.ts
/** JSON Schema instance types. Canonical list. */
export declare const JSON_SCHEMA_TYPES: readonly ["array", "boolean", "integer", "null", "number", "object", "string"];
/** One of {@link JSON_SCHEMA_TYPES}: a JSON Schema instance type. */
export type JSONSchemaType = (typeof JSON_SCHEMA_TYPES)[number];
/**
 * A JSON Schema object. Only the keywords this mapper reads are named; every
 * other keyword is kept (`unknown`) and still validated by the validator.
 */
export interface JSONSchema {
  type?: JSONSchemaType | JSONSchemaType[];
  title?: string;
  description?: string;
  default?: unknown;
  readOnly?: boolean;
  properties?: Record<string, JSONSchema | boolean>;
  required?: string[];
  enum?: unknown[];
  const?: unknown;
  format?: string;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number | boolean;
  exclusiveMaximum?: number | boolean;
  items?: JSONSchema | boolean;
  minItems?: number;
  maxItems?: number;
  oneOf?: JSONSchema[];
  anyOf?: JSONSchema[];
  discriminator?: {
    propertyName?: string;
  };
  if?: JSONSchema;
  then?: JSONSchema;
  else?: JSONSchema;
  $ref?: string;
  $defs?: Record<string, JSONSchema | boolean>;
  [keyword: string]: unknown;
}
/** The JSON Schema draft the validator applies. */
export declare const JSON_SCHEMA_DRAFT = "2020-12";
/** Vendor name of the Standard Schema wrapper (`~standard.vendor`). */
export declare const JSON_SCHEMA_VENDOR = "json-schema";
/** Options of {@link fromJSONSchema}: the per-path overrides plus a uiSchema. */
export interface JSONSchemaSourceOptions extends SourceOptions {
  /** Presentation beside the schema (our vocabulary, RJSF keys mapped). */
  ui?: UiSchema;
}
/** The tokens of a JSON Pointer or URI fragment (`#/a/0`, `/a/0`). */
export declare function pointerTokens(pointer: string): string[];
/**
 * Read a JSON Schema from JSON text (how schemas usually arrive: a file, a
 * response). Throws when the text is not JSON or not a schema object; every
 * keyword is narrowed again where the mapper reads it.
 */
export declare function parseJSONSchema(text: string): JSONSchema;
/** Options of {@link jsonSchemaStandard}. */
export interface JSONSchemaStandardOptions {
  /**
   * Stop at the first failing keyword (`@cfworker/json-schema`'s `shortCircuit`):
   * cheaper on huge documents, but an abort-early vendor — pair it with the
   * store's `schemaReports: "first"` (audit H11). Off, every issue is reported.
   * @default false
   */
  shortCircuit?: boolean;
}
/** Wrap a JSON Schema (draft 2020-12) as a Standard Schema validator, for a store's `schema` or any Standard Schema consumer. */
export declare function jsonSchemaStandard(schema: JSONSchema, opts?: JSONSchemaStandardOptions): StandardSchemaV1;
/**
 * Map a JSON Schema (+ uiSchema) to a model definition. `schema` in the result is
 * the whole-value validator to attach as the store's `schema`.
 */
export declare function fromJSONSchema<T = unknown>(schema: JSONSchema, opts?: JSONSchemaSourceOptions): SourceResult<T>;
/** The JSON Schema source under the one {@link SchemaSource} contract. */
export declare const jsonSchemaSource: SchemaSource<JSONSchema, JSONSchemaSourceOptions>;
//#endregion