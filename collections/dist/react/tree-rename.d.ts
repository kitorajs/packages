import { CollectionItem } from "../core/model.js";
import "../core/index.js";
import { ChangeEvent, FocusEvent, KeyboardEvent } from "react";
//#region src/react/tree-rename.d.ts
/** The rename options of `useTreeView` (and `TreeView.Root`). */
export interface TreeRenameOptions<T> {
  /** Which rows can be renamed: all, or a predicate; default none. */
  readonly renamable?: boolean | ((item: T) => boolean);
  /** Saves a new name. Return (or resolve to) a string to refuse it with that message; throw or reject for a failure (its message is shown). */
  readonly onRename?: (item: T, label: string) => void | string | Promise<void | string>;
  /** Refuses a name before `onRename` runs: return the message, or null when the name is fine. */
  readonly validateName?: (item: T, label: string) => string | null;
}
/** The labels the rename needs; the styled TreeView passes the `collections` catalog's. */
export interface TreeRenameLabels {
  /** The input's name: "Rename report.pdf". */
  readonly rename: (label: string) => string;
  /** The message for an empty name. */
  readonly nameRequired: string;
  /** The message for a failed save with no message of its own. */
  readonly renameFailed: string;
}
/** English labels, for `useTreeView` without the styled parts. */
export declare const TREE_RENAME_LABELS: TreeRenameLabels;
/** The open rename: which row, the draft, the message and whether a save is running. */
export interface TreeRenameState {
  /** The id of the row being renamed. */
  readonly id: string;
  /** The name being typed. */
  readonly draft: string;
  /** Why the name was refused (empty, `validateName`, a message from `onRename`, a failed save); null while it is fine. */
  readonly error: string | null;
  /** An async `onRename` is running; the input is read-only meanwhile. */
  readonly pending: boolean;
}
/** Props for the rename input. */
export interface TreeRenameInputProps {
  /** The name being typed. */
  readonly value: string;
  /** The input's name: "Rename report.pdf". */
  readonly "aria-label": string;
  /** True while the name is refused. */
  readonly "aria-invalid": true | undefined;
  /** The id of the message element while the name is refused. */
  readonly "aria-describedby": string | undefined;
  /** True while an async save runs. */
  readonly readOnly: boolean;
  /** Updates the draft (and clears the message). */
  readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Enter saves, Escape cancels; every key stays in the input. */
  readonly onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** Leaving the input saves. */
  readonly onBlur: (event: FocusEvent<HTMLInputElement>) => void;
  /** Stops a click in the input from reaching the row (which would select it). */
  readonly onClick: (event: {
    stopPropagation: () => void;
  }) => void;
  /** Stops a double-click in the input from reaching the row (which would open it). */
  readonly onDoubleClick: (event: {
    stopPropagation: () => void;
  }) => void;
}
/** What the rename hands back to `useTreeView`. */
export interface TreeRenameApi {
  /** The open rename, or null. */
  readonly state: TreeRenameState | null;
  /** Whether row `id` can be renamed. */
  readonly canRename: (id: string) => boolean;
  /** Opens the editor on row `id` (F2, a menu command, a toolbar button); does nothing when it cannot be renamed. */
  readonly start: (id: string) => void;
  /** Props for the input that replaces the label of row `id` (undefined when that row is not being renamed). */
  readonly inputProps: (id: string) => TreeRenameInputProps | undefined;
  /** Id of the element showing the message, for `aria-describedby`. */
  readonly errorId: string;
}
/** What `useTreeRename` reads from `useTreeView`. */
export interface TreeRenameInput<T extends CollectionItem<T>> extends TreeRenameOptions<T> {
  /** Finds an item of the tree by id. */
  readonly itemOf: (id: string) => T | undefined;
  /** Puts the focus back on row `id` (after a commit or a cancel). */
  readonly focusRow: (id: string) => void;
  readonly labels?: TreeRenameLabels;
}
/** The rename half of `useTreeView`. */
export declare function useTreeRename<T extends CollectionItem<T>>(input: TreeRenameInput<T>): TreeRenameApi;
//#endregion