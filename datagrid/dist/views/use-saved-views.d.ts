import { SavedView, ViewStorage } from "./storage/view-storage.js";
//#region src/views/use-saved-views.d.ts
interface Options {
  /** Stable scope (typically the grid's queryKey / route id). */
  scope: string;
  /** Override default localStorage with a custom storage. */
  storage?: ViewStorage;
  /** Built-in views shipped via config (always present, can't be deleted). */
  builtinViews?: SavedView[];
}
/**
 * Manages saved views for one grid. The list is the union of:
 *   - `builtinViews` (read-only, can be duplicated by save-as)
 *   - storage views (created by the user)
 */
export declare function useSavedViews({ scope, storage, builtinViews }: Options): {
  views: SavedView[];
  defaultView: SavedView | null;
  loading: boolean;
  save: (view: SavedView) => Promise<SavedView>;
  remove: (id: string) => Promise<void>;
  setDefault: (id: string | null) => Promise<void>;
  setFavorite: (id: string, favorite: boolean) => Promise<void>;
  reload: () => Promise<void>;
};
//#endregion
export {};