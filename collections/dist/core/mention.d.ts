//#region src/core/mention.d.ts
/** The mention being typed: which trigger, the text after it up to the caret, and where it starts (the trigger's index) and ends (the caret). */
export interface MentionMatch {
  readonly trigger: string;
  readonly query: string;
  readonly start: number;
  readonly end: number;
}
/**
 * The mention the caret is in, or null. A trigger counts only at the start of the text or after whitespace or an opening bracket (so an email
 * address's `@` does not open the list), and the query runs from it to the caret with no whitespace in between. Of several triggers, the one
 * nearest the caret wins.
 */
export declare function mentionAt(text: string, caret: number, triggers: readonly string[]): MentionMatch | null;
/** Replaces the mention `match` covers with `insert` plus a trailing space, and returns the new text and where the caret goes (after the space). */
export declare function replaceMention(text: string, match: MentionMatch, insert: string): {
  readonly text: string;
  readonly caret: number;
};
/** The items to offer for `query`, best match first, through the shared ranking (label as the title, keywords as keywords). */
export declare function rankMentionItems<T extends {
  readonly label: string;
  readonly keywords?: readonly string[];
}>(items: readonly T[], query: string, limit: number): T[];
//#endregion