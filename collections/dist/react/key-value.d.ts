import { KeyValuePair, KeyValueRow, KeyValueRules, RowIdFactory } from "../core/key-value.js";
import "../core/index.js";
//#region src/react/key-value.d.ts
/** `useKeyValueEditor` options. */
export interface UseKeyValueEditorOptions<V = string> extends KeyValueRules<V> {
  /** Controlled pairs; pair with `onValueChange`. */
  readonly value?: readonly KeyValuePair<V>[];
  /** Uncontrolled starting pairs. */
  readonly defaultValue?: readonly KeyValuePair<V>[];
  /** Every change, as the trimmed pairs (see `trimEmpty`). Not called when an edit leaves the output unchanged. */
  readonly onValueChange?: (pairs: KeyValuePair<V>[]) => void;
  /** The value a new row starts with (a string editor: `""`; a select: its default id). */
  readonly emptyValue: V;
  /** Row ids; default a counter per editor. Pass one for ids that must be unique across editors or match a server. */
  readonly createId?: RowIdFactory;
  /** Whether to show one blank row when the list is empty, so there is always somewhere to type. @default false */
  readonly keepOneRow?: boolean;
}
/** What `useKeyValueEditor` returns. */
export interface KeyValueEditorState<V = string> {
  /** The rows with their stable ids, blank ones included. */
  readonly rows: readonly KeyValueRow<V>[];
  /** The trimmed pairs, as last reported. */
  readonly pairs: readonly KeyValuePair<V>[];
  /** Ids of rows whose key clashes with another row's. */
  readonly duplicates: ReadonlySet<string>;
  /** Whether the row with `id` has a key another row also has. */
  readonly isDuplicate: (id: string) => boolean;
  /** Adds a row (default empty, at the end) and returns its id. */
  readonly add: (pair?: Partial<KeyValuePair<V>>, index?: number) => string;
  /** Removes the row with `id`. */
  readonly remove: (id: string) => void;
  /** Changes the key or value of the row with `id`. */
  readonly update: (id: string, patch: Partial<KeyValuePair<V>>) => void;
  /** Moves the row at `from` to index `to`. */
  readonly move: (from: number, to: number) => void;
  /** Replaces the row list (a sortable list's new order); ids are kept as given. */
  readonly setRows: (rows: readonly KeyValueRow<V>[]) => void;
  /** Replaces every pair (an import, a reset). */
  readonly replace: (pairs: readonly KeyValuePair<V>[]) => void;
  /** Inserts pairs at `index` (default the end) and returns their ids. */
  readonly insert: (pairs: readonly KeyValuePair<V>[], index?: number) => string[];
}
/** See the file header. */
export declare function useKeyValueEditor<V = string>(options: UseKeyValueEditorOptions<V>): KeyValueEditorState<V>;
/**
 * Splits pasted `.env` text into rows at `rowId`'s place: the first pair fills
 * that row when it is empty (otherwise it is inserted after it) and the rest
 * follow. Returns the ids of the rows it wrote, or an empty list when the text
 * holds no pairs (the paste then lands in the input as typed text).
 */
export declare function pasteEnvAt(editor: Pick<KeyValueEditorState, "rows" | "update" | "insert">, rowId: string, text: string): string[];
//#endregion