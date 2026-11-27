import { FormDef } from "../core/model/types.js";
import { ValueKind } from "../core/value-types.js";
import "../core/index.js";
//#region src/server/decode.d.ts
/** Why {@link decodeFormData} dropped a posted key. Canonical list. */
export declare const DECODE_DROP_REASONS: readonly ["unsafe-key", "index-too-large", "too-deep", "too-many-keys", "unknown-key"];
/** One of {@link DECODE_DROP_REASONS}: why a posted key was dropped. */
export type DecodeDropReason = (typeof DECODE_DROP_REASONS)[number];
/** Default cap on an array index in a posted key. */
export declare const DEFAULT_MAX_INDEX = 1000;
/** Default cap on the number of segments in a posted key. */
export declare const DEFAULT_MAX_DEPTH = 32;
/** Default cap on the number of posted entries read. */
export declare const DEFAULT_MAX_KEYS = 10000;
/** A posted key starting with this is reserved (`$intent`, React's `$ACTION_*` fields), never a value. */
export declare const RESERVED_KEY_PREFIX = "$";
/** Limits and hooks for {@link decodeFormData}. */
export interface DecodeOptions {
  /** Largest array index accepted in a posted key (falls back to {@link DEFAULT_MAX_INDEX}). */
  maxIndex?: number;
  /** Most segments accepted in a posted key (falls back to {@link DEFAULT_MAX_DEPTH}). */
  maxDepth?: number;
  /** Most posted entries read (falls back to {@link DEFAULT_MAX_KEYS}). */
  maxKeys?: number;
  /** Value kinds of third-party widget types (merged over {@link FIELD_VALUE_KINDS}). */
  valueTypes?: Readonly<Record<string, ValueKind>>;
  /** Called for every key that is not decoded, with the reason. */
  onDrop?: (key: string, reason: DecodeDropReason) => void;
}
/**
 * Decode a posted `FormData` into the nested value a form holds.
 *
 * - Paths: `items.0.qty`, `items[0].qty`, `items[].qty` (append order), `m['k']`.
 * - Without a definition every value stays a string (files stay `File`s); a
 *   repeated key becomes a list.
 * - With a definition each leaf is coerced by its node's widget type (numbers,
 *   booleans — absent → `false`, lists — absent → `[]`), and keys the
 *   definition does not declare are dropped.
 * - Reserved keys (`$intent`, `$ACTION_*`) are skipped; read `$intent` with `formIntent`.
 */
export declare function decodeFormData(formData: FormData, def?: FormDef, opts?: DecodeOptions): Record<string, unknown>;
//#endregion