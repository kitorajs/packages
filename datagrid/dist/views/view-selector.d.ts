import { SavedView, ViewStorage } from "./storage/view-storage.js";
//#region src/views/view-selector.d.ts
export interface DataGridViewSelectorProps {
  /** Stable scope key — typically the grid's queryKey. */
  scope: string;
  /** Override default localStorage with custom storage. */
  storage?: ViewStorage;
  /** Built-in views shipped via config. */
  builtinViews?: SavedView[];
  /**
   * Auto-apply default view on mount.
   * @default true
   */
  applyDefaultOnMount?: boolean;
  /**
   * Whether the trigger shows its keyboard shortcut hint.
   * @default true
   */
  showShortcut?: boolean;
}
/**
 * Saved-views dropdown wired to the UI provider. Captures search +
 * filters + sort + hidden columns + column order + column sizes when you
 * "Save as new view…" and replays them on select.
 */
export declare function DataGridViewSelector({ scope, storage, builtinViews, applyDefaultOnMount, showShortcut }: DataGridViewSelectorProps): import("react/jsx-runtime").JSX.Element;
//#endregion