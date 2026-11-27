//#region src/ui/transfer-list-messages.d.ts
/** The English defaults. */
export declare const TRANSFER_LIST_MESSAGES: import("@kitora/i18n/core").MessageNamespace<import("@kitora/i18n/core").CatalogShape<{
  /** The available side's title (it names its listbox). */
  source: "Available";
  /** The chosen side's title. */
  target: "Chosen";
  /** The select-all checkbox of a side. */
  selectAll: "Select all {title}";
  /** A side's count: selected of the enabled rows shown, over the side's total. */
  count: "{selected}/{total}";
  /** A side's search box name. */
  search: "Search {title}";
  searchPlaceholder: "Search…";
  /** The move buttons, `{title}` = the side they move to. */
  moveSelected: "Move selected to {title}";
  moveAll: "Move all to {title}";
  /** The group of move buttons. */
  actions: "Move items";
  empty: "No items";
  noMatches: "No matches";
}>>;
/** Every key of the namespace, each a plain string. */
export type TransferListMessages = { readonly [K in keyof typeof TRANSFER_LIST_MESSAGES.defaults]: string; };
//#endregion