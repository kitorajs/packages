//#region src/keyboard/shortcuts-help.d.ts
/** One line of the shortcuts help: the keys and what they do. */
export interface ShortcutRow {
  /** Keys in the keyboard kit's binding grammar (`ArrowUp`, `Escape`, `t`); for a `command` row, the default binding(s). */
  keys: string[];
  /** What the keys do, as the help lists it. */
  label: string;
  /**
   * A `@kitora/keyboard` command id: the row then shows the command's
   * CURRENT keys from the host's `KeyboardProvider` (a remap in the shortcuts
   * editor shows here), drawn per platform; `keys` is the fallback without one.
   */
  command?: string;
}
/** A titled group of rows in the shortcuts help. */
export interface ShortcutSection {
  /** The section's heading. */
  title: string;
  /** The section's rows. */
  rows: ShortcutRow[];
}
/** The grid's built-in shortcut sections: navigation, cells, toolbar, lists and the boolean filter. */
export declare const defaultShortcuts: ShortcutSection[];
export interface DataGridShortcutsHelpProps {
  /**
   * Override or extend the default sections.
   * @default `defaultShortcuts`
   */
  sections?: ShortcutSection[];
  /**
   * The dialog's heading.
   * @default "Keyboard shortcuts"
   */
  title?: string;
  /**
   * Text under the heading.
   * @default "Speed-up shortcuts available across the grid."
   */
  description?: string;
}
/**
 * Shortcuts help dialog (the overlay kit's `Modal`) wired to
 * `useDataGridUI().shortcutsHelpOpen`. Triggered by `?` via `useShortcuts({ onQuestion })`.
 * Rows that name a `command` read their keys from the host's keyboard kit
 * provider (the kit's cheatsheet, K107, lists the same commands); the
 * widget-local rows (lists, the boolean filter) are static text.
 */
export declare function DataGridShortcutsHelp({ sections, title, description }: DataGridShortcutsHelpProps): import("react/jsx-runtime").JSX.Element;
//#endregion