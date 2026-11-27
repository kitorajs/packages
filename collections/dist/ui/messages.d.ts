//#region src/ui/messages.d.ts
/** English defaults; `{label}` / `{query}` are filled with `interpolate`, `{n}` plurals with `formatMessage`. */
export declare const COLLECTIONS_MESSAGES: import("@kitora/i18n/core").MessageNamespace<import("@kitora/i18n/core").CatalogShape<{
  /** Placeholder of Select, TreeSelect and Cascader while nothing is chosen. */
  selectPlaceholder: "Select…";
  /** `Select.Clear`'s name, `{label}` = the chosen option. */
  clearValue: "Clear {label}";
  /** TreeSelect / Cascader clear button. */
  clearSelection: "Clear selection";
  noOptions: "No options";
  noItems: "No items";
  noMatches: "No matches";
  noSuggestions: "No suggestions";
  options: "Options";
  filter: "Filter";
  filterPlaceholder: "Filter…";
  addPlaceholder: "Add…";
  addTagPlaceholder: "Add a tag…";
  /** Name of a chip's × button, `{label}` = the chip. */
  removeItem: "Remove {label}";
  /** MultiSelect's "create" row, `{query}` = the typed text. */
  createItem: "Create “{query}”";
  /** TagsInput's "add" row, `{query}` = the typed text. */
  addItem: "Add “{query}”";
  /** ItemList's selection checkbox, `{label}` = the row. */
  selectRow: "Select {label}";
  contextMenu: "Context menu";
  /** Name of an unlabelled option group. */
  group: "Group";
  empty: "Empty";
  /** TreeView branch status rows and the MultiSelect / TagsInput popup's load states. */
  loading: "Loading…";
  couldNotLoad: "Could not load";
  searching: "Searching…";
  retry: "Retry";
  /** A tree row's context menu: the "Move to…" submenu and its moves (`{label}` = the folder or the parent). */
  moveTo: "Move to…";
  moveUp: "Move up";
  moveDown: "Move down";
  moveToTop: "Move to the top level";
  moveOutOf: "Move out of {label}";
  moveInto: "Move into {label}";
  /** A tree row's "Rename" command, the rename input's name (`{label}` = the old name) and its messages. */
  rename: "Rename";
  renameItem: "Rename {label}";
  nameRequired: "Enter a name";
  renameFailed: "Could not rename";
  /** A FileTree name with the path separator in it, `{separator}` = the separator. */
  nameHasSeparator: "A name cannot contain {separator}";
  /** A FileTree name a sibling already has, `{label}` = the name. */
  nameTaken: "{label} already exists here";
  /** A context menu with nothing to offer. */
  noActions: "No actions";
  /** Where a dragged tree row lands, for the announcements: `{label}` = the new parent, `{index}` of `{total}` among its siblings. */
  placedInto: "into {label}, position {index} of {total}";
  placedAtTop: "at the top level, position {index} of {total}";
  /** A drag of several rows: `{label}` = the pressed row, `{more}` = how many others. */
  dragItems: "{label} and {more} more";
  /** The announcements: `{items}` = the dragged rows, `{placement}` = where they land. */
  movedTo: "Moved {items} {placement}.";
  overAt: "{items}: {placement}.";
  /** MultiSelect's screen-reader count, plural on `{n}`. */
  selectedCount: {
    one: string;
    other: string;
  };
}>>;
/** The resolved `collections` strings for the nearest `I18nProvider` (English without one). */
export type CollectionsMessages = ReturnType<typeof useCollectionsMessages>;
/** The `collections` catalog for the current locale; parts fall back to it when a prop is unset. */
export declare function useCollectionsMessages(): import("@kitora/i18n/core").CatalogShape<{
  /** Placeholder of Select, TreeSelect and Cascader while nothing is chosen. */
  selectPlaceholder: "Select…";
  /** `Select.Clear`'s name, `{label}` = the chosen option. */
  clearValue: "Clear {label}";
  /** TreeSelect / Cascader clear button. */
  clearSelection: "Clear selection";
  noOptions: "No options";
  noItems: "No items";
  noMatches: "No matches";
  noSuggestions: "No suggestions";
  options: "Options";
  filter: "Filter";
  filterPlaceholder: "Filter…";
  addPlaceholder: "Add…";
  addTagPlaceholder: "Add a tag…";
  /** Name of a chip's × button, `{label}` = the chip. */
  removeItem: "Remove {label}";
  /** MultiSelect's "create" row, `{query}` = the typed text. */
  createItem: "Create “{query}”";
  /** TagsInput's "add" row, `{query}` = the typed text. */
  addItem: "Add “{query}”";
  /** ItemList's selection checkbox, `{label}` = the row. */
  selectRow: "Select {label}";
  contextMenu: "Context menu";
  /** Name of an unlabelled option group. */
  group: "Group";
  empty: "Empty";
  /** TreeView branch status rows and the MultiSelect / TagsInput popup's load states. */
  loading: "Loading…";
  couldNotLoad: "Could not load";
  searching: "Searching…";
  retry: "Retry";
  /** A tree row's context menu: the "Move to…" submenu and its moves (`{label}` = the folder or the parent). */
  moveTo: "Move to…";
  moveUp: "Move up";
  moveDown: "Move down";
  moveToTop: "Move to the top level";
  moveOutOf: "Move out of {label}";
  moveInto: "Move into {label}";
  /** A tree row's "Rename" command, the rename input's name (`{label}` = the old name) and its messages. */
  rename: "Rename";
  renameItem: "Rename {label}";
  nameRequired: "Enter a name";
  renameFailed: "Could not rename";
  /** A FileTree name with the path separator in it, `{separator}` = the separator. */
  nameHasSeparator: "A name cannot contain {separator}";
  /** A FileTree name a sibling already has, `{label}` = the name. */
  nameTaken: "{label} already exists here";
  /** A context menu with nothing to offer. */
  noActions: "No actions";
  /** Where a dragged tree row lands, for the announcements: `{label}` = the new parent, `{index}` of `{total}` among its siblings. */
  placedInto: "into {label}, position {index} of {total}";
  placedAtTop: "at the top level, position {index} of {total}";
  /** A drag of several rows: `{label}` = the pressed row, `{more}` = how many others. */
  dragItems: "{label} and {more} more";
  /** The announcements: `{items}` = the dragged rows, `{placement}` = where they land. */
  movedTo: "Moved {items} {placement}.";
  overAt: "{items}: {placement}.";
  /** MultiSelect's screen-reader count, plural on `{n}`. */
  selectedCount: {
    one: string;
    other: string;
  };
}>;
//#endregion