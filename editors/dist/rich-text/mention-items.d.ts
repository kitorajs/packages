//#region src/rich-text/mention-items.d.ts
/** Something a user can mention. */
export interface MentionItem {
  readonly id: string;
  readonly label: string;
  /** A second line in the menu (a role, an email). */
  readonly description?: string;
  readonly avatarUrl?: string;
}
/** Answers the menu's query: the items to offer for what follows "@". */
export type MentionSource = (query: string) => readonly MentionItem[] | Promise<readonly MentionItem[]>;
/** The CSS class a mention chip gets in the document. */
export declare const MENTION_CLASS = "rounded bg-primary/10 px-0.5 font-medium text-primary";
//#endregion