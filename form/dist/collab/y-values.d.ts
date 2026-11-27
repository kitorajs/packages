import "yjs";
//#region src/collab/y-values.d.ts
/** Decides which string paths are collaborative text (Y.Text). Receives the concrete path (`"items.0.note"`). */
export type TextPolicy = (path: string) => boolean;
/**
 * The `text` option: a predicate, or path patterns where a `*` segment matches
 * any key or index (`["title", "body", "items.*.note"]`).
 */
export type TextOption = TextPolicy | readonly string[];
/** Wildcard segment in a {@link TextOption} pattern. */
export declare const ANY_SEGMENT = "*";
/** Build a {@link TextPolicy} from the `text` option (no option = no string is text). */
export declare function textPolicy(option: TextOption | undefined): TextPolicy;
//#endregion