//#region src/react/nav.d.ts
/** What `useOverlayNav(initial)` returns. `V` is any value that names a view (a string union, a tagged object). */
export interface OverlayNav<V> {
  /** The view on top, the one to render. */
  readonly view: V;
  /** Views on the stack: 1 at the first view. */
  readonly depth: number;
  /** True when `back()` would go back (depth > 1). */
  readonly canGoBack: boolean;
  /** Shows `view` on top of the current one. */
  push(view: V): void;
  /** Goes back one view; false (and nothing changes) at the first view. */
  back(): boolean;
  /** Drops every view and starts again at `view`. */
  reset(view: V): void;
}
/**
 * A view stack for the enclosing overlay, starting at `initial`. Every open
 * starts at `initial` again because the body mounts per open. Throws outside an
 * overlay's content.
 */
export declare function useOverlayNav<V>(initial: V): OverlayNav<V>;
//#endregion