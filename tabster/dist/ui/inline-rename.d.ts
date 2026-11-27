//#region src/ui/inline-rename.d.ts
export interface TabsterInlineRenameProps {
  /** Initial value loaded into the input on mount. */
  initial: string;
  /**
   * Called when the user presses Enter or blurs the input. Receives
   * the raw (untrimmed) value — caller decides what to do with empty
   * input.
   */
  onCommit: (next: string) => void;
  /** Called when the user presses Escape — no value passed. */
  onCancel: () => void;
  /** Extra className. Merged with the default `flex-1 rounded …`. */
  className?: string;
  /**
   * Whether to select the text on mount (so typing replaces it).
   * @default true
   */
  selectOnMount?: boolean;
  /**
   * Accessible name for the input. Defaults to `Rename <initial>`, naming
   * the tab or group being renamed (plain `Rename` when `initial` is empty),
   * so a screen reader announces what the field edits (axe `label`).
   */
  label?: string;
}
/** An autofocused rename input that commits on Enter or blur and cancels on Escape; used by the outliner rows. */
export declare function TabsterInlineRename({ initial, onCommit, onCancel, className, selectOnMount, label }: TabsterInlineRenameProps): import("react/jsx-runtime").JSX.Element;
//#endregion