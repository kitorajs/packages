import { KeyValueRow } from "../core/key-value.js";
import "../core/index.js";
import { KeyValueEditorState, UseKeyValueEditorOptions } from "../react/key-value.js";
import "../react/index.js";
import { KeyboardEvent, ReactNode } from "react";
//#region src/ui/key-value-editor.d.ts
/** Every user-visible string, so the editor can be translated or reworded (`messages`). */
export interface KeyValueEditorMessages {
  readonly keyPlaceholder: string;
  readonly valuePlaceholder: string;
  /** Accessible name of row `n`'s key input (1-based). */
  readonly keyLabel: (n: number) => string;
  readonly valueLabel: (n: number) => string;
  /** Remove button name; `label` is the key, or "row n" when the key is blank. */
  readonly remove: (label: string) => string;
  /** Spoken name of a row while dragging. */
  readonly rowLabel: (key: string, n: number) => string;
  readonly duplicate: (key: string) => string;
  readonly add: string;
  readonly empty: string;
  readonly paste: string;
  readonly pastePlaceholder: string;
  readonly pasteImport: string;
  readonly pasteCancel: string;
}
/** The default (English) messages. */
export declare const DEFAULT_KEY_VALUE_MESSAGES: KeyValueEditorMessages;
/** Per-part classes (`classNames`), merged after each part's own. */
export interface KeyValueEditorClassNames {
  /** Class names for the labelled group around everything. */
  readonly root?: string;
  /** Class names for the list of rows (and the empty message). */
  readonly rows?: string;
  /** Class names for each list item that holds a row. */
  readonly item?: string;
  /** Class names for each row's layout. */
  readonly row?: string;
  /** Class names for each key input. */
  readonly key?: string;
  /** Class names for each value input. */
  readonly value?: string;
  /** Class names for each remove button. */
  readonly remove?: string;
  /** Class names for each duplicate-key message. */
  readonly message?: string;
  /** Class names for the add button. */
  readonly add?: string;
  /** Class names for the paste button and its panel. */
  readonly paste?: string;
}
/** The hook state and the current row, for parts written by the app. */
export declare function useKeyValueEditorContext(): {
  readonly editor: KeyValueEditorState;
  readonly row: KeyValueRow | null;
  readonly index: number;
};
/** `KeyValueEditor.Root` props. */
export interface KeyValueEditorRootProps extends Omit<UseKeyValueEditorOptions<string>, "emptyValue" | "isEmpty"> {
  /** Accessible name of the group (and of the sortable list). */
  readonly label: string;
  /** The value a new row starts with. @default "" */
  readonly emptyValue?: string;
  /** Overrides of the default English strings, by key. */
  readonly messages?: Partial<KeyValueEditorMessages>;
  /** Whether every input and button is disabled. @default false */
  readonly disabled?: boolean;
  /** Whether pasting `.env` text (several lines, or `KEY=value`) into a key input splits it into rows. @default true */
  readonly splitOnPaste?: boolean;
  /** Class names for the group, before `classNames.root`. */
  readonly className?: string;
  /** Class names for the parts, by name. @default {} */
  readonly classNames?: KeyValueEditorClassNames;
  /** The parts, or a function of the editor state that returns them. */
  readonly children: ReactNode | ((editor: KeyValueEditorState) => ReactNode);
}
/** The state and the labelled group of a `KeyValueEditor`; every other part goes inside it. */
declare function Root({ label, emptyValue, messages, disabled, splitOnPaste, className, classNames, children, ...options }: KeyValueEditorRootProps): import("react/jsx-runtime").JSX.Element;
/** What a custom row renderer gets. */
export interface KeyValueRowRenderState {
  /** Position of the row (0-based). */
  readonly index: number;
  /** Whether the row is being dragged. */
  readonly isDragging: boolean;
  /** Whether the row's key clashes with another row's. */
  readonly duplicate: boolean;
}
/** `KeyValueEditor.Rows` props. */
export interface KeyValueEditorRowsProps {
  /** Whether rows can be reordered by dragging the grip or from the keyboard. @default true */
  readonly sortable?: boolean;
  /** Class names for the list, before `classNames.rows`. */
  readonly className?: string;
  /** One row's content (default `<KeyValueEditor.Row />`). Rendered inside the row context, so Key / Value / Remove work in it. */
  readonly children?: (row: KeyValueRow, state: KeyValueRowRenderState) => ReactNode;
}
/** The rows of a `KeyValueEditor`, one per pair; sortable by drag or keyboard unless `sortable` is false. */
declare function Rows({ sortable, className, children }: KeyValueEditorRowsProps): import("react/jsx-runtime").JSX.Element;
/** `KeyValueEditor.Row` props. */
export interface KeyValueEditorRowProps {
  /** Class names for the row, before `classNames.row`. */
  readonly className?: string;
  /** The row's parts (default Key, Value, Remove and Message). */
  readonly children?: ReactNode;
}
/** One row's layout in a `KeyValueEditor`; Key, Value, Remove and Message go inside it. */
declare function Row({ className, children }: KeyValueEditorRowProps): import("react/jsx-runtime").JSX.Element;
/** `KeyValueEditor.Key` props. */
export interface KeyValueEditorKeyProps {
  /** Class names for the input, before `classNames.key`. */
  readonly className?: string;
  /** Text shown while the key is empty; default the `keyPlaceholder` message. */
  readonly placeholder?: string;
}
/** The key input of a `KeyValueEditor` row; a pasted `.env` block splits into rows. */
declare function Key({ className, placeholder }: KeyValueEditorKeyProps): import("react/jsx-runtime").JSX.Element;
/** What `KeyValueEditor.Value`'s `render` gets: the value, its setter and the props a text-like control should spread. */
export interface KeyValueValueSlot {
  /** The row's current value. */
  readonly value: string;
  /** Sets the row's value. */
  readonly setValue: (value: string) => void;
  /** The row being edited. */
  readonly row: KeyValueRow;
  /** Position of the row (0-based). */
  readonly index: number;
  /** Whether the editor is disabled. */
  readonly disabled: boolean;
  /** Spread on the control: its accessible name, `disabled`, and the Enter-adds-a-row key handler. */
  readonly inputProps: {
    readonly "aria-label": string;
    readonly disabled: boolean;
    readonly "data-part": "value";
    readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  };
}
/** `KeyValueEditor.Value` props. */
export interface KeyValueEditorValueProps {
  /** Class names for the input, before `classNames.value`. */
  readonly className?: string;
  /** Text shown while the value is empty; default the `valuePlaceholder` message. */
  readonly placeholder?: string;
  /** Render any control for the value (a Select, a masked secret input); default a text input. */
  readonly render?: (slot: KeyValueValueSlot) => ReactNode;
}
/** The value input of a `KeyValueEditor` row, or any control through `render`; Enter on the last row adds a row. */
declare function Value({ className, placeholder, render }: KeyValueEditorValueProps): import("react/jsx-runtime").JSX.Element;
/** `KeyValueEditor.Remove` props. */
export interface KeyValueEditorRemoveProps {
  /** Class names for the button, before `classNames.remove`. */
  readonly className?: string;
  /** The button's content instead of the × glyph. */
  readonly children?: ReactNode;
}
/** The remove button of a `KeyValueEditor` row; focus moves to a neighbouring row. */
declare function Remove({ className, children }: KeyValueEditorRemoveProps): import("react/jsx-runtime").JSX.Element;
/** `KeyValueEditor.Message` props. */
export interface KeyValueEditorMessageProps {
  /** Class names for the message, before `classNames.message`. */
  readonly className?: string;
}
/** The duplicate-key message of a `KeyValueEditor` row; renders only on a clash. */
declare function Message({ className }: KeyValueEditorMessageProps): import("react/jsx-runtime").JSX.Element | null;
/** `KeyValueEditor.Add` props. */
export interface KeyValueEditorAddProps {
  /** Class names for the button, before `classNames.add`. */
  readonly className?: string;
  /** The button's content instead of the plus glyph and the `add` message. */
  readonly children?: ReactNode;
}
/** The add button of a `KeyValueEditor`: adds a row and focuses its key. */
declare function Add({ className, children }: KeyValueEditorAddProps): import("react/jsx-runtime").JSX.Element;
/** `KeyValueEditor.Paste` props. */
export interface KeyValueEditorPasteProps {
  /** Class names for the button and the panel, before `classNames.paste`. */
  readonly className?: string;
  /** `append` adds the pasted pairs after the existing ones (blank rows dropped); `replace` swaps the whole list. @default "append" */
  readonly mode?: "append" | "replace";
}
/** The paste panel of a `KeyValueEditor`: a button that opens a textarea for a `.env` block and adds its pairs. */
declare function Paste({ className, mode }: KeyValueEditorPasteProps): import("react/jsx-runtime").JSX.Element;
/** The preset's props: the Root's, plus which extras to show. */
export interface KeyValueEditorProps extends Omit<KeyValueEditorRootProps, "children"> {
  /** Reorder rows (default true). */
  readonly sortable?: boolean;
  /** Show the "Paste .env" panel (default false). */
  readonly paste?: boolean;
  /** Custom value control for every row (see `KeyValueEditor.Value`'s `render`). */
  readonly renderValue?: (slot: KeyValueValueSlot) => ReactNode;
}
/** The ready-made editor, built only from the public parts above. */
declare function KeyValueEditorPreset({ sortable, paste, renderValue, ...root }: KeyValueEditorProps): import("react/jsx-runtime").JSX.Element;
/** See the file header. */
export declare const KeyValueEditor: typeof KeyValueEditorPreset & {
  Root: typeof Root;
  Rows: typeof Rows;
  Row: typeof Row;
  Key: typeof Key;
  Value: typeof Value;
  Remove: typeof Remove;
  Message: typeof Message;
  Add: typeof Add;
  Paste: typeof Paste;
};
//#endregion
export { Add as KeyValueEditorAdd, Key as KeyValueEditorKey, Message as KeyValueEditorMessage, Paste as KeyValueEditorPaste, Remove as KeyValueEditorRemove, Root as KeyValueEditorRoot, Row as KeyValueEditorRow, Rows as KeyValueEditorRows, Value as KeyValueEditorValue };