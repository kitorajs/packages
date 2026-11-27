//#region src/core/model/composite.d.ts
/** Marks the composite segment of a key. */
export declare const COMPOSITE_KEY_MARK = "@";
/** The instance key of composite `id` in the innermost scope of `scopes` (or the root). */
export declare function compositeKey(scopes: readonly string[], id: string): string;
/** Is `key` a composite key (its last segment starts with the mark)? */
export declare function isCompositeKey(key: string): boolean;
/** Composite control types whose value is a boolean (a native post reads `"true"` / `"on"` as true). */
export declare const COMPOSITE_CONTROLS_BOOLEAN: ReadonlySet<string>;
//#endregion