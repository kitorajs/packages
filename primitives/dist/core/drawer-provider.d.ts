//#region src/core/drawer-provider.d.ts
/** What the frontmost swipe looks like from outside the drawer. */
export interface DrawerVisualState {
  /** 0 (at rest) to 1 (fully swiped away). */
  readonly swipeProgress: number;
  /** The height in px of the frontmost drawer while it swipes, else 0. */
  readonly frontmostHeight: number;
}
/** The live visual state of the frontmost swipe: a store `Drawer.Indent` reads with `useSyncExternalStore`. */
export interface DrawerVisualStore {
  /** The current visual state. */
  getSnapshot(): DrawerVisualState;
  /** Changes either member; a number that is not finite becomes 0. Listeners hear only a real change. */
  set(next: Partial<DrawerVisualState>): void;
  /** Calls `listener` when the state changes. Returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
}
/** Which drawers under a `Drawer.Provider` are open, so the page behind can indent while any is. */
export interface DrawerProviderStore {
  /** Registers drawer `id` as open (`on`) or not. Unknown ids are added. Listeners hear only a change of `active()`. */
  set(id: string, on: boolean): void;
  /** Forgets drawer `id` (it unmounted). */
  remove(id: string): void;
  /** True while any registered drawer is open: the page behind is indented. */
  active(): boolean;
  /** Called when `active()` changes. Returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
  readonly visual: DrawerVisualStore;
}
/** Creates the store a `Drawer.Provider` holds. */
export declare function createDrawerProviderStore(): DrawerProviderStore;
//#endregion