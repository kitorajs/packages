//#region src/core/form-data.d.ts
/** One posted pair. The value is text or a file blob, like a real `FormData` entry. */
export type FormEntry = readonly [key: string, value: string | Blob];
/** Separator between path segments in a posted key (the canonical path spelling, `items.0.qty`). */
export declare const FORM_KEY_SEPARATOR = ".";
/** The text a `true` boolean posts (what a checked checkbox's hidden input carries). */
export declare const FORM_TRUE = "true";
/**
 * The entries `value` posts under `name` (see the module comment for the rules).
 * `name` is a canonical dot path; `""` spreads an object's keys at the top level.
 */
export declare function formEntries(name: string, value: unknown): FormEntry[];
/** Append every entry of `values` to `target` (a new `FormData` by default) and return it. */
export declare function toFormData(values: object, target?: FormData): FormData;
//#endregion