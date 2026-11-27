//#region src/ui/mention-messages.d.ts
/** The English defaults. */
export declare const MENTION_MESSAGES: import("@kitora/i18n/core").MessageNamespace<import("@kitora/i18n/core").CatalogShape<{
  /** The popup listbox's name when the trigger has no `label`. */
  suggestions: "Suggestions";
  loading: "Searching…";
  loadFailed: "Could not load";
  retry: "Retry";
  empty: "No matches";
}>>;
/** Every key of the namespace, each a plain string. */
export type MentionMessages = { readonly [K in keyof typeof MENTION_MESSAGES.defaults]: string; };
//#endregion