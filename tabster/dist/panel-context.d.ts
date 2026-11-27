import { TabsterPanelParams, TabsterPanelRenderProps } from "./types.js";
import "react";
import { DockApi, PanelHandle } from "@kitora/dock";
//#region src/panel-context.d.ts
/** What the per-panel context holds: the panel's render props (id, title, params, isActive, the dock's api). */
export type TabsterPanelContextValue<P extends TabsterPanelParams = TabsterPanelParams> = TabsterPanelRenderProps<P>;
/**
 * Read the panel's render props (id / title / params / isActive / api).
 * Throws if used outside a Tabster panel.
 */
export declare function useTabsterPanel<P extends TabsterPanelParams = TabsterPanelParams>(): TabsterPanelContextValue<P>;
/** Returns null instead of throwing — handy for shared components. */
export declare function useOptionalTabsterPanel<P extends TabsterPanelParams = TabsterPanelParams>(): TabsterPanelContextValue<P> | null;
/**
 * The panel's own handle from the dock (`id`, `isActive`, `isVisible`,
 * `close()`, `setTitle()`). It was dockview's panel api before the move to
 * `@kitora/dock`.
 */
export declare function useTabsterPanelApi(): PanelHandle;
/** The dock's api — open a sibling tab from inside a panel without threading refs. */
export declare function useTabsterContainerApi(): DockApi;
/** The current panel's params, typed as `P`; throws outside a Tabster panel. */
export declare function useTabsterPanelParams<P extends TabsterPanelParams = TabsterPanelParams>(): P | undefined;
/**
 * Run a callback when this panel is closed.
 *
 * Implementation: the dock unmounts the panel component on close, so we
 * piggy-back on React's `useEffect` cleanup. Use this when you don't
 * want to scatter `useEffect(() => () => …, [])` everywhere — the
 * latest-handler-ref pattern is built in so closure freshness is safe.
 *
 *   useTabsterPanelClose(() => {
 *     terminal.session.close()
 *     ws.close()
 *   })
 *
 * Note: with `renderer: 'onlyWhenVisible'` (Tabster's default) this
 * also fires on tab switch. Use `renderer: 'always'` for long-lived
 * panels (terminals, websockets) so this only runs on real close.
 */
export declare function useTabsterPanelClose(handler: () => void): void;
/** Subscribe to visibility (active tab vs hidden behind another tab or a maximised group). */
export declare function useTabsterPanelVisible(handler: (visible: boolean) => void): void;
/** Subscribe to the active state of just this panel (its group's visible tab or not). */
export declare function useTabsterPanelActive(handler: (active: boolean) => void): void;
//#endregion