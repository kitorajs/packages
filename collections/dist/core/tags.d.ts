//#region src/core/tags.d.ts
/** Characters that commit a tag while typing or in pasted text (default comma, newline and tab). */
export declare const DEFAULT_TAG_DELIMITERS: readonly string[];
/** Rules for turning typed or pasted text into tags. */
export interface TagRules {
  /** Characters that commit a tag (`DEFAULT_TAG_DELIMITERS`: comma, newline and tab). @default [",", "\n", "\t"] */
  readonly delimiters?: readonly string[];
  /** Whether case-insensitive duplicates are dropped. @default true */
  readonly unique?: boolean;
  /** No more tags than this. */
  readonly max?: number;
  /** Rejects a tag (an invalid email); return false to drop it. */
  readonly validate?: (tag: string) => boolean;
}
/** Splits text on the delimiters: every complete piece, and the unfinished tail left in the input. */
export declare function splitTags(text: string, delimiters?: readonly string[]): {
  readonly pieces: string[];
  readonly rest: string;
};
/** Adds `candidates` to `tags` under the rules; returns the new list and what was rejected. */
export declare function addTags(tags: readonly string[], candidates: readonly string[], rules?: TagRules): {
  readonly tags: string[];
  readonly rejected: string[];
};
//#endregion