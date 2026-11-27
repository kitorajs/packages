import { WindowState, WindowTier } from "./vocabulary.js";
import { Rect } from "./geometry.js";
//#region src/core/persist.d.ts
/** The layout format this code writes and reads. A different version is rejected, never guessed at. */
export declare const LAYOUT_VERSION = 1;
/** One window as saved. `rect` is the normal rect; the state and zone say what is shown. */
export interface SavedWindow {
  readonly id: string;
  /** The single-instance key (W134); a layout re-matches by key first, because ids may be generated per session. */
  readonly key: string | null;
  readonly rect: Rect;
  readonly state: WindowState;
  readonly restoreStack: readonly WindowState[];
  readonly zone: string | null;
  readonly tier: WindowTier;
  readonly collapsed: boolean;
  readonly hidden: boolean;
}
/** A whole desktop as saved (W81). `stack` is the activation order bottom first; `mru` most recent first. */
export interface Layout {
  readonly version: typeof LAYOUT_VERSION;
  readonly windows: readonly SavedWindow[];
  readonly stack: readonly string[];
  readonly mru: readonly string[];
  readonly focused: string | null;
}
/** `parseLayout`'s answer: the layout, or every reason it was rejected. */
export type ParseLayoutResult = {
  readonly ok: true;
  readonly layout: Layout;
} | {
  readonly ok: false;
  readonly errors: readonly string[];
};
/**
 * `value` as a layout, or every reason it is not one (W82). Checks the version,
 * every window field, duplicate ids, and that `stack`, `mru` and `focused` are
 * strings; ids they name that no saved window has are dropped later by
 * `applyLayout`, not rejected here, so an edited layout still loads.
 */
export declare function parseLayout(value: unknown): ParseLayoutResult;
/**
 * Where layouts live (W84, W86). Keyed by name, so a host keeps several named
 * layouts. `load` returns the raw stored value: callers run it through
 * `parseLayout`, because a store holds whatever an older version wrote.
 */
export interface LayoutStore {
  load(name: string): Promise<unknown>;
  save(name: string, layout: Layout): Promise<void>;
  remove(name: string): Promise<void>;
  list(): Promise<readonly string[]>;
}
/**
 * The default store: memory only, gone on reload. Values are kept as JSON text,
 * so a saved layout cannot be changed through a reference the caller kept, and
 * a round trip behaves like the `localStorage` store's.
 */
export declare function createMemoryLayoutStore(): LayoutStore;
//#endregion