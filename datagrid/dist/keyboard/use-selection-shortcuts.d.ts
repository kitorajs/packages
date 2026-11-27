import * as React from "react";
//#region src/keyboard/use-selection-shortcuts.d.ts
/** Options of `useDataGridSelectionShortcuts`: the focus host and the handlers for Mod+A and Escape. */
export interface UseDataGridSelectionShortcutsOptions {
  /** Whether the shortcuts are registered. */
  enabled?: boolean;
  /** Focus scope — shortcuts only fire when `document.activeElement` is inside. */
  hostRef: React.RefObject<HTMLElement | null>;
  /** ⌘A handler. Omit to disable select-all. */
  onSelectAll?: () => void;
  /** Escape handler. Omit to disable clear. */
  onClear?: () => void;
}
/** Registers Mod+A (select all) and Escape (clear selection) as keyboard kit commands that fire only while focus is inside the host. */
export declare function useDataGridSelectionShortcuts({ enabled, hostRef, onSelectAll, onClear }: UseDataGridSelectionShortcutsOptions): void;
//#endregion