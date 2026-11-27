import { FilterCondition, SortRule } from "../../types.js";
//#region src/views/storage/view-storage.d.ts
/** A saved view as view storage keeps it: name, flags and the search, filters and sort it restores. */
export interface SavedView {
  id: string;
  name: string;
  /** Optional emoji or lucide icon name. */
  icon?: string;
  isDefault?: boolean;
  isFavorite?: boolean;
  /** Built-in views shipped via config — can't be deleted, can be duplicated. */
  isBuiltin?: boolean;
  state: {
    search: string;
    filters: FilterCondition[];
    sort: SortRule[];
    /** Hidden column ids. Empty = all visible. */
    hiddenColumns?: string[];
    /** Column display order. Empty = use the column array order. */
    columnOrder?: string[];
    /** Per-column user-resized widths in px. Empty = use the column's `size`. */
    columnSizes?: Record<string, number>;
  };
  createdAt: string;
  updatedAt: string;
}
/**
 * Pluggable storage for saved views.
 *
 * Default: `LocalStorageViewStorage` — per-browser, per-device.
 * Future: `ServerViewStorage` — per-user / per-workspace. All methods
 * are async so a server-backed impl is a drop-in swap.
 */
export interface ViewStorage {
  list(): Promise<SavedView[]>;
  get(id: string): Promise<SavedView | null>;
  save(view: SavedView): Promise<SavedView>;
  delete(id: string): Promise<void>;
  setDefault(id: string | null): Promise<void>;
  setFavorite(id: string, favorite: boolean): Promise<void>;
}
//#endregion