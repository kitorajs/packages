import { TabsterApi } from "../types.js";
import { TabsterGroupNamesStore } from "../group-names.js";
import { LucideIcon } from "lucide-react";
//#region src/ui/outliner.d.ts
/**
 * A panel type available in the outliner's per-group `+` menu. The
 * outliner uses this catalog both to render the picker and to mint
 * new ids when the user adds a panel.
 */
export interface TabsterOutlinerPanelType {
  /** Component name — must match a key in `Tabster.panels`. */
  type: string;
  /** Label shown in the add-panel popover. */
  label: string;
  /** Icon shown next to the label + on every rendered panel row of this type. */
  Icon?: LucideIcon;
  /** Title for newly added panels of this type. Defaults to `label`. */
  defaultTitle?: string;
}
/**
 * Outliner display mode.
 *   - `'dock'`   Inline 280px aside docked on the right.
 *   - `'float'`  Draggable floating panel, portaled to `<body>`.
 *
 * `'hidden'` is represented in the caller's state — pass it to
 * `onModeChange`, and conditionally unmount the outliner yourself.
 */
export type TabsterOutlinerMode = 'dock' | 'float';
export interface TabsterOutlinerProps {
  /**
   * Live Tabster api. Optional — falls back to the api published by
   * an ancestor `<TabsterProvider>`. Pass explicitly to override.
   */
  api?: TabsterApi | null;
  /**
   * Shared group-naming store. Optional — falls back to the store
   * owned by an ancestor `<TabsterProvider>`. Throws if neither
   * source is available.
   */
  namesStore?: TabsterGroupNamesStore;
  /**
   * Panel types shown in the per-group `+` menu. Order matters — the
   * first entry is used as the default when the user clicks the
   * outliner header's "Add group" button.
   */
  panelCatalog: TabsterOutlinerPanelType[];
  /** Current display mode. */
  mode: TabsterOutlinerMode;
  /**
   * Fires when the user clicks the header's pin / hide button.
   * Receives the next state including `'hidden'` — caller decides
   * whether to unmount the outliner on hidden.
   */
  onModeChange: (next: TabsterOutlinerMode | 'hidden') => void;
  /**
   * Icon overrides keyed by panel component-id. Used by the panel
   * rows to show a per-type icon. Falls back to a generic file icon.
   */
  panelIcons?: Record<string, LucideIcon>;
  /**
   * Heading label.
   * @default "Layout"
   */
  title?: string;
  /** Additional className on the dock-mode aside element. */
  className?: string;
}
/**
 * F2 renames the focused row, the platform's rename key (Windows Explorer,
 * VS Code, the sidebar kit's NavTree): the keyboard twin of double-clicking a
 * name. It is a `@kitora/keyboard` command, so it shows
 * in a host's cheatsheet and can be rebound, and it fires only while focus is
 * inside this outliner (a `data-kb-scope` plus the rule's `when`) and never
 * from a text field (the rename input keeps F2).
 */
export declare const TABSTER_OUTLINER_RENAME_COMMAND = "tabster.outliner.rename";
/** A tree of the live dock (groups and their panels) with rename, add, delete, focus, drag-move and maximize; shown docked or floating. */
export declare function TabsterOutliner({ api: apiProp, namesStore: namesStoreProp, panelCatalog, mode, onModeChange, panelIcons, title, className }: TabsterOutlinerProps): import("react/jsx-runtime").JSX.Element;
//#endregion