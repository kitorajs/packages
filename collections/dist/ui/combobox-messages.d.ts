//#region src/ui/combobox-messages.d.ts
/** The English defaults; `{label}` and `{query}` are filled when rendered. */
export declare const COMBOBOX_MESSAGES: import("@kitora/i18n/core").MessageNamespace<import("@kitora/i18n/core").CatalogShape<{
  placeholder: "Search…";
  searching: "Searching…";
  loadFailed: "Could not load";
  retry: "Retry";
  empty: "No matches";
  showOptions: "Show options";
  hideOptions: "Close options";
  clear: "Clear {label}";
  create: "Create “{query}”";
}>>;
/** Every key of the namespace, each a plain string. */
export type ComboboxMessages = { readonly [K in keyof typeof COMBOBOX_MESSAGES.defaults]: string; };
//#endregion