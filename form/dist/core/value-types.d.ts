//#region src/core/value-types.d.ts
/** Kinds of value a field node holds. Canonical list for registries and decoders. */
export declare const VALUE_KINDS: readonly ["string", "number", "boolean", "date", "object", "array", "unknown"];
/** A kind of value a field node holds (see {@link VALUE_KINDS}). */
export type ValueKind = (typeof VALUE_KINDS)[number];
/** Value kind of every shipped widget type. A type missing here decodes as text. */
export declare const FIELD_VALUE_KINDS: Readonly<Record<string, ValueKind>>;
/**
 * Kinds of the leaves INSIDE an object/array-valued widget that are not text
 * (`price.amount` is a number, `files.0.size` too); every other leaf is text.
 * Keyed by widget type, then by the leaf's last key.
 */
export declare const FIELD_LEAF_KINDS: Readonly<Record<string, Readonly<Record<string, ValueKind>>>>;
//#endregion