//#region src/keyboard/use-history-shortcuts.d.ts
export interface UseDataGridHistoryShortcutsOptions {
  /**
   * The grid's root element (state from a callback ref, not a ref object): the keys answer only while focus
   * is inside it, and they register when it mounts, so a grid that first renders a loading placeholder still
   * gets them.
   */
  host: HTMLElement | null;
  /** Whether the keys are registered; they also need an edit history. */
  enabled?: boolean;
}
/** Registers Mod+Z undo and Mod+Shift+Z / Ctrl+Y redo of the grid's edits as keyboard kit commands that fire only while focus is inside the grid. */
export declare function useDataGridHistoryShortcuts({ host, enabled }: UseDataGridHistoryShortcutsOptions): void;
//#endregion