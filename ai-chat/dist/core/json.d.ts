import { JsonValue } from "./types.js";
//#region src/core/json.d.ts
/** A JSON object: string keys to JSON values. */
export type JsonObject = {
  readonly [key: string]: JsonValue;
};
/** Type guard for arrays; `Array.isArray` alone does not narrow a readonly array type. */
export declare function isJsonArray(value: JsonValue): value is readonly JsonValue[];
/** The value as an object, or null for arrays, primitives and undefined. */
export declare function jsonObject(value: JsonValue | undefined): JsonObject | null;
//#endregion