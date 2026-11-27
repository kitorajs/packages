import { TabsterApi } from "./types.js";
import { CreateGroupNamesStoreOptions, TabsterGroupNamesStore } from "./group-names.js";
import * as React from "react";
//#region src/context.d.ts
/**
 * Shape of the Tabster context. Sibling components (Outliner, Arrange
 * overlay, custom group header) read this through `useTabsterContext()`
 * or `useOptionalTabsterContext()` rather than receiving props from
 * the caller.
 */
export interface TabsterContextValue {
  /** Imperative api published by `<Tabster>` on `onReady`. `null` until ready. */
  api: TabsterApi | null;
  /** Internal — `<Tabster>` calls this to publish/clear the api. */
  setApi: (api: TabsterApi | null) => void;
  /** Shared group-naming registry. One store per provider instance. */
  namesStore: TabsterGroupNamesStore;
  /** Ref to the `<TabsterDockHost>` element — used by arrange overlay. */
  hostRef: React.RefObject<HTMLDivElement | null>;
  /**
   * Monotonic counter — bumps on every api swap so consumers can
   * trigger re-renders without subscribing to the dock directly.
   */
  version: number;
}
export interface TabsterProviderProps {
  /** The `<Tabster>`, `<TabsterDockHost>` and sibling tools (outliner, arrange overlay) that share this context. */
  children: React.ReactNode;
  /**
   * Inject your own group-naming store (e.g. one shared across routes,
   * or seeded from a server snapshot). Defaults to a fresh store
   * created on mount.
   */
  namesStore?: TabsterGroupNamesStore;
  /**
   * Options forwarded to `createGroupNamesStore` when no store is
   * injected. Tune the default-name pattern (`(n) => 'Editor ' + n`)
   * or seed initial names here.
   */
  namesStoreOptions?: CreateGroupNamesStoreOptions;
}
/** Context root that shares one Tabster api, group-names store and dock-host ref with `<Tabster>`, `<TabsterOutliner>` and `<TabsterArrangeOverlay>` below it. */
export declare function TabsterProvider({ children, namesStore: external, namesStoreOptions }: TabsterProviderProps): import("react/jsx-runtime").JSX.Element;
/** Read the live context. Throws if used outside a provider. */
export declare function useTabsterContext(): TabsterContextValue;
/** Same as `useTabsterContext` but returns null instead of throwing. */
export declare function useOptionalTabsterContext(): TabsterContextValue | null;
export interface TabsterDockHostProps {
  /** Tabster + any overlays (e.g. `<TabsterArrangeOverlay>`). */
  children: React.ReactNode;
  /** Additional className. Merged with the default `relative min-w-0 flex-1`. */
  className?: string;
}
/**
 * Positioned wrapper that registers itself as the provider's `hostRef`.
 * `<TabsterArrangeOverlay>` positions its tiles relative to this element.
 * Defaults to `relative min-w-0 flex-1` so callers can drop it inside
 * any flex row without further classes.
 */
export declare function TabsterDockHost({ children, className }: TabsterDockHostProps): import("react/jsx-runtime").JSX.Element;
//#endregion