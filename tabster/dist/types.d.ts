import { ComponentType, LazyExoticComponent, ReactNode } from "react";
import { DockApi, DockLayout, GroupNode, PanelProps, PanelState } from "@kitora/dock";
//#region src/types.d.ts
/** Helper — adapter mutators can be sync or async. */
export type MaybePromise<T> = T | Promise<T>;
/**
 * Default params shape for a panel. `unknown` values force callers to
 * narrow at the use site instead of trusting an `any`. Pass a tighter
 * shape as the generic when you want type-safe `props.params` access.
 */
export type TabsterPanelParams = Record<string, unknown>;
/**
 * What a panel component receives: the dock's `PanelProps` — `id`,
 * `title`, `isActive`, the dock's `api` — with `params`
 * typed by the caller. Before the move off dockview this was dockview's
 * `IDockviewPanelProps` (`props.api.title` is now `props.title`; the dock's
 * `api` is the container api dockview called `containerApi`).
 */
export type TabsterPanelRenderProps<P extends TabsterPanelParams = TabsterPanelParams> = Omit<PanelProps, 'params'> & {
  /** The panel's params as the caller declared them; stored as JSON, so non-JSON values do not survive a save. */
  readonly params: P;
};
/**
 * A panel component — the body rendered inside a tab. Receives
 * `TabsterPanelRenderProps`. Use the `useTabsterPanel*` hooks for ergonomic
 * access from deep children.
 *
 *   function EditorPanel(props: TabsterPanelRenderProps<{ path: string }>) {
 *     return <pre>{props.params?.path}</pre>
 *   }
 */
export type TabsterPanelComponent<P extends TabsterPanelParams = TabsterPanelParams> = ComponentType<TabsterPanelRenderProps<P>>;
/**
 * Value type for entries in `Tabster.panels`. Either an eager component
 * or a `React.lazy()` wrapper — Tabster mounts every panel inside
 * `<Suspense>` so lazy panels just work:
 *
 *   panels: {
 *     editor: EditorPanel,
 *     notes: lazy(() => import('./notes')),
 *   }
 *
 * We deliberately don't support bare `() => import(...)` factories —
 * a zero-arg React component would have the same shape and crash on
 * render when wrapped in `React.lazy()`. Wrap explicitly.
 */
export type TabsterPanelEntry = TabsterPanelComponent | LazyExoticComponent<TabsterPanelComponent>;
/**
 * Render strategy controlling when a panel is mounted vs unmounted.
 *
 *   - `'always'`           Mount on add, keep mounted across tab
 *                          switches. Use for terminals, websockets,
 *                          video, iframes — anything that owns long-
 *                          lived state you don't want to recreate.
 *                          (The dock's `eager` lifecycle.)
 *   - `'onlyWhenVisible'`  Mount on activation, unmount when hidden.
 *                          Tabster's default. Cheap for stateless tabs.
 *                          (The dock's `unmount-when-hidden`.)
 *
 * Closing a panel (`api.removePanel`) always unmounts, regardless. Use
 * `useTabsterPanelClose` or a `useEffect` cleanup to tear down the
 * underlying session / connection / subscription.
 */
export type TabsterPanelRenderer = 'always' | 'onlyWhenVisible';
/**
 * Descriptor for a single panel to add via `initialPanels` or
 * `api.addPanel`.
 *
 * Generics:
 *   - `P`  Narrows `params` per panel type.
 *   - `C`  Narrows the `component` field to a union of valid keys —
 *          pass `keyof typeof PANELS & string` (or use the
 *          `defineTabsterPanels` helper) to get autocomplete + catch
 *          typos at compile time. Default `string` keeps the loose
 *          backwards-compatible shape.
 */
export interface TabsterPanelSpec<P = unknown, C extends string = string> {
  /**
   * Stable, unique identifier. Used by every imperative api call
   * (`movePanel`, `removePanel`, `focusPanel`, …) and as the React
   * reconciliation key. Must be globally unique within the dock.
   */
  id: string;
  /**
   * Component name — must match a key in `Tabster.panels`. Multiple
   * panels can share the same `component` (multiple "editor" tabs etc).
   *
   * For typesafe autocomplete, parameterize the spec:
   *
   *   const PANELS = defineTabsterPanels({ editor, terminal })
   *   const INITIAL: TabsterPanelSpec<MyParams, TabsterPanelKey<typeof PANELS>>[] = [...]
   *
   * — or use the spec factory from `defineTabsterPanels(...).spec(...)`.
   */
  component: C;
  /** Display title in the tab strip. Editable later via `panel.api.setTitle`. */
  title: string;
  /**
   * Initial params handed to the panel component as `props.params`.
   * Treat as the panel's "constructor arguments" — file path, session id,
   * url, etc. Read inside the panel via `useTabsterPanelParams<T>()`.
   */
  params?: P;
  /**
   * Where to place the panel relative to an existing one:
   *   `{ referencePanel: 'editor.1', direction: 'right' }`
   *   `{ referenceGroup: 'group1', direction: 'within' }`
   *   `{ direction: 'left' }` — along one edge of the whole dock
   * Omit for "add to the current focused group".
   */
  position?: TabsterPanelPosition;
  /**
   * Open the panel as an in-page floating window rather than docked
   * into the grid. Floating panels can be dragged + resized inside the
   * dock host. Use `popoutPanel(id)` later to tear off into a real
   * OS window.
   */
  floating?: boolean;
  /** Override `TabsterProps.defaultRenderer` for just this panel. */
  renderer?: TabsterPanelRenderer;
}
/**
 * Where a new panel goes, relative to a panel's group, a group, or the whole
 * dock (the shape dockview's `position` had, so specs written for it still
 * place panels the same way). `within` joins the group as a tab; a side opens
 * a new group beside it.
 */
export type TabsterDirection = 'within' | 'left' | 'right' | 'above' | 'below';
/** Where to open a panel: beside or inside a reference panel or group (`direction`, tab `index`), or at an edge of the whole dock. */
export type TabsterPanelPosition = {
  referencePanel: string;
  direction?: TabsterDirection;
  index?: number;
} | {
  referenceGroup: string;
  direction?: TabsterDirection;
  index?: number;
} | {
  direction: Exclude<TabsterDirection, 'within'>;
};
/** Light / dark / auto theme switch. Auto follows the parent Kitora theme. */
export interface TabsterTheme {
  name?: 'light' | 'dark' | 'auto';
}
/**
 * Keyboard map overrides — pass one shortcut or an array of equivalents
 * per action (combine ctrl + cmd keys for cross-platform), in
 * `@kitora/keyboard`'s grammar (`Mod+K W`, `Ctrl+PageDown`); the old
 * react-hotkeys-hook spelling (`ctrl+k+w`) is still read.
 *
 * Pass `keyboard={false}` to `<Tabster>` to disable every shortcut
 * (e.g. when embedding inside another keyboard-heavy UI).
 */
export interface TabsterKeyboardMap {
  /** Close active tab. Default: `['Ctrl+W', 'Meta+W']`. */
  closeTab?: string | string[];
  /** Cycle tabs forward. Default: `'Ctrl+Tab'`. */
  cycleTabs?: string | string[];
  /** Cycle tabs back. Default: `'Ctrl+Shift+Tab'`. */
  cycleTabsBack?: string | string[];
  /** Next tab in linear order. Default: `'Ctrl+PageDown'`. */
  nextTab?: string | string[];
  /** Previous tab in linear order. Default: `'Ctrl+PageUp'`. */
  prevTab?: string | string[];
  /** Reserved hook for callers' sidebar toggle. Default: `'Ctrl+B'`. */
  toggleSidebar?: string | string[];
  /** Reserved hook for splitting the active group right. Default: `'Ctrl+\\'`. */
  splitRight?: string | string[];
  /** Popout active tab into an OS window. Default: `'Ctrl+Shift+O'`. */
  popoutActive?: string | string[];
  /** Close every tab. Default: `'Mod+K W'`, a chord: Mod+K, then W. */
  closeAll?: string | string[];
}
/** Event payload for `<Tabster onReady>`. */
export interface TabsterReadyEvent {
  api: TabsterApi;
}
/**
 * Serializable snapshot that travels between Tabster and its storage
 * adapter. Bump `version` on schema-breaking changes; register a
 * matching `TabsterMigrator` so old saves keep working.
 */
export interface TabsterSnapshot {
  /** Schema version this snapshot was written at. Matches `TabsterProps.version`. */
  version: number;
  /**
   * The dock's serialized layout — opaque to callers. Snapshots saved before
   * the move off dockview hold dockview's layout here; Tabster converts them
   * on load (`DOCKVIEW_MIGRATOR`).
   */
  layout: SerializedLayout;
  /** Caller-defined meta — anything not in the layout tree (e.g. group names). */
  meta?: Record<string, unknown>;
}
/**
 * Storage backend contract — implement to plug Tabster into:
 *
 *   - localStorage   (use `createLocalStorageAdapter`)
 *   - in-memory      (use `createInMemoryAdapter` for tests)
 *   - IndexedDB, OPFS, REST, GraphQL — write your own
 *
 * Async is fine. Tabster catches throw/reject and falls back to
 * `initialPanels` — `load` cannot crash the dock.
 */
export interface TabsterAdapter {
  /** Return the most recent snapshot, or `null` if none exists. */
  load(): MaybePromise<TabsterSnapshot | null>;
  /** Persist a snapshot. Called on every layout change (debounced via `persistDebounceMs`). */
  save(snapshot: TabsterSnapshot): MaybePromise<void>;
  /** Clear stored state — used by `<Tabster>` consumers' "Reset layout" actions. */
  clear?(): MaybePromise<void>;
}
/**
 * Migrator for moving a snapshot from version `from` to `from + 1`.
 * Tabster chains migrators in order from the stored version up to
 * `TabsterProps.version`. Returning `null` or throwing aborts the
 * chain and Tabster falls back to `initialPanels`.
 */
export type TabsterMigrator = (snapshot: TabsterSnapshot) => TabsterSnapshot | null;
/** Migrator map keyed by `from` version. */
export type TabsterMigratorMap = Record<number, TabsterMigrator>;
/**
 * Imperative handle Tabster hands you via `onReady`. Stable for the
 * lifetime of the `<Tabster>` instance.
 *
 * The bits we promise to keep working when internals change. Reach for
 * `api.raw()` (the dock's `DockApi`) only when you need something not yet
 * wrapped.
 */
export interface TabsterApi {
  /** Mount a new tab. No-op if `spec.id` already exists. */
  addPanel: <P = unknown>(spec: TabsterPanelSpec<P>) => void;
  /** Close a tab by id. No-op if the id doesn't exist. */
  removePanel: (id: string) => void;
  /** Move a tab to another group / index. */
  movePanel: (id: string, target: {
    groupId?: string;
    index?: number;
  }) => void;
  /** Programmatic focus — equivalent to clicking the tab. */
  focusPanel: (id: string) => void;
  /** Tear off a tab into a real OS window via `window.open` (floats in the page when the browser blocks it). */
  popoutPanel: (id: string) => void;
  /** Convert a tab into an in-page floating window. */
  floatPanel: (id: string) => void;
  /** Dock a floating / popped-out tab back into the main grid. */
  dockPanel: (id: string) => void;
  /** Close the currently active tab. */
  closeActive: () => void;
  /** Close every tab. */
  closeAll: () => void;
  /** The focused tab's id (the active panel of the active group), or `null` when the dock is empty. */
  activePanel: () => string | null;
  /** Return the raw layout JSON. Prefer `snapshot()` for adapter use. */
  saveLayout: () => SerializedLayout;
  /** Apply a raw layout JSON (a dockview-era layout is converted). Prefer `restore()` for adapter use. */
  loadLayout: (state: SerializedLayout) => void;
  /** Remove every tab. Same as `closeAll`. */
  resetLayout: () => void;
  /** Build a versioned snapshot ready to hand to an adapter. */
  snapshot: () => TabsterSnapshot;
  /** Apply a snapshot. Returns `true` on success, `false` if the layout was rejected (the live layout stays). */
  restore: (snapshot: TabsterSnapshot) => boolean;
  /** Snapshot current state + pause auto-persist. Discard rolls back to this. */
  enterEditMode: () => void;
  /** Commit the current state, persist to the adapter, exit edit mode. */
  saveEditMode: () => MaybePromise<void>;
  /** Roll back to the pre-edit snapshot and exit edit mode. */
  discardEditMode: () => void;
  /** Read whether edit mode is currently active. */
  isEditing: () => boolean;
  /** Force a save through the current adapter (if one is wired). */
  persist: () => MaybePromise<void>;
  /** Re-read from the adapter and reapply. */
  reload: () => MaybePromise<void>;
  /**
   * Escape hatch — the underlying dock's `DockApi` (since the move off
   * dockview; it was dockview's `DockviewApi`). Use only for behaviors not yet
   * wrapped; the wrap is the contract.
   */
  raw: () => DockApi | null;
}
/** Opaque type — the dock's serialized layout (`@kitora/dock` schema). */
export type SerializedLayout = DockLayout;
/**
 * Props for the main `<Tabster>` component.
 *
 * Minimum viable mount:
 *
 *   <Tabster
 *     panels={{ editor: EditorPanel }}
 *     initialPanels={[{ id: 'a', component: 'editor', title: 'a.tsx' }]}
 *   />
 *
 * Common additions:
 *   - `adapter={createLocalStorageAdapter({ key: 'my-app:dock' })}`
 *   - `<TabsterProvider>` wrapper for outliner / arrange overlay siblings
 *   - `onReady={({ api }) => apiRef.current = api}` for imperative access
 *   - `persistDebounceMs={300}` for server-backed adapters
 */
export interface TabsterProps {
  /**
   * Map of `component` name → React component (or lazy wrapper). Lookup
   * happens when a panel mounts: the `component` field on each
   * `TabsterPanelSpec` indexes into this map.
   *
   * Memoize this object if you build it in a parent render — a new
   * identity tears down + remounts every panel.
   */
  panels: Record<string, TabsterPanelEntry>;
  /**
   * Panels to mount on first render. Used when:
   *   - no adapter is wired
   *   - the adapter returned `null` (no saved snapshot)
   *   - the adapter snapshot failed schema migration / restore
   */
  initialPanels?: TabsterPanelSpec[];
  /**
   * Pre-baked layout JSON to restore on mount. Useful for routes that
   * receive a layout from props / URL. Falls back to `initialPanels`
   * on parse failure. Adapter snapshots take precedence when both are
   * present.
   */
  initialLayout?: SerializedLayout;
  /**
   * Persistence backend. When provided, Tabster:
   *   - loads on boot (and runs migrators if `version` differs)
   *   - auto-saves on every layout change (debounced if `persistDebounceMs > 0`)
   *
   * Adapter is optional — Tabster works fine without one.
   */
  adapter?: TabsterAdapter;
  /**
   * Current schema version Tabster writes. Bump when you make a
   * breaking change to the layout shape. Snapshots loaded at a lower
   * version are routed through `migrators[from]` chain by chain up to
   * this number.
   */
  version?: number;
  /**
   * Map of `from-version` → migrator function. Each migrator takes
   * the snapshot at version N and returns version N + 1. Tabster
   * chains them automatically.
   */
  migrators?: TabsterMigratorMap;
  /**
   * Auto-persist to the adapter on every layout change. Defaults to
   * `true` when an adapter is provided. Set to `false` for explicit
   * Save / Discard semantics — use `api.enterEditMode()` + friends.
   */
  autoPersist?: boolean;
  /**
   * `<Suspense>` fallback shown while a `lazy()` panel resolves its
   * dynamic import. Default: `null` (blank). Tabster also wraps each
   * panel in an error boundary; `panelErrorFallback` covers the
   * "import failed / threw at render" cases.
   */
  panelFallback?: ReactNode;
  /**
   * Render override for the per-panel error boundary. One panel's
   * render-time throw is caught here and won't crash the rest of the
   * dock. Receives `{ error, reset, panelId }` — call `reset()` to
   * remount the panel subtree.
   *
   * Default ships a small error card with a Reset button.
   */
  panelErrorFallback?: (info: {
    error: Error;
    reset: () => void;
    panelId: string;
  }) => ReactNode;
  /**
   * Coalesce a burst of layout changes into a single adapter save.
   * Useful for server-backed adapters where every drag-resize tick
   * shouldn't hit the network. Default `0` = save immediately.
   *
   * In-flight debounced saves flush on unmount so nothing is lost.
   */
  persistDebounceMs?: number;
  /**
   * Called once the dock has booted and the imperative API is
   * usable. Store `event.api` in a ref for later imperative work.
   * Tabster's `<TabsterProvider>` auto-publishes the api too, so the
   * outliner / arrange overlay receive it without a ref.
   */
  onReady?: (event: TabsterReadyEvent) => void;
  /**
   * Fires on every structural change (add / remove / move / resize).
   * Wire to URL state, breadcrumb, dirty indicator. Tabster also
   * routes this to the adapter — you don't need to save manually.
   */
  onLayoutChange?: (layout: SerializedLayout) => void;
  /**
   * Fires when a different tab gains focus. `null` when the dock
   * becomes empty. Use for breadcrumb, URL, analytics, "now editing X".
   */
  onActiveChange?: (panelId: string | null) => void;
  /**
   * App-level hook for panel close. Fires AFTER the dock removes the
   * panel — by this point the panel React tree is already unmounted,
   * so use this for telemetry / breadcrumbs / persisting list state.
   *
   * For per-panel teardown (closing a terminal session etc) prefer
   * `useTabsterPanelClose` inside the panel component — no id-prefix
   * dispatch needed.
   */
  onPanelClose?: (panelId: string) => void;
  /**
   * Fires after a snapshot is loaded from the adapter (boot, or
   * `api.reload()`). Use for toast notifications ("layout restored")
   * or to read `snapshot.meta`.
   */
  onRestore?: (snapshot: TabsterSnapshot) => void;
  /**
   * Default `TabsterPanelRenderer` strategy for every panel. Override
   * per-panel via `TabsterPanelSpec.renderer`. Default:
   * `'onlyWhenVisible'`. Set to `'always'` if most
   * of your panels are session-owners (terminals etc).
   */
  defaultRenderer?: TabsterPanelRenderer;
  /**
   * Light / dark / auto. The dock reads Kitora tokens through its
   * `--dock-*` variables; `dark` scopes the dark tokens to Tabster's root.
   * Override any `--dock-*` variable in your own stylesheet.
   */
  theme?: TabsterTheme;
  /**
   * Custom keyboard shortcuts. Pass `false` to disable all shortcuts
   * (useful when embedded inside another keyboard-heavy UI). Partial
   * overrides merge with defaults — pass just `{ closeTab: 'mod+x' }`
   * to remap one action.
   */
  keyboard?: TabsterKeyboardMap | false;
  /** Additional className on Tabster's root element. */
  className?: string;
  /**
   * Slot rendered below the dock area. Use for status bars, sticky
   * "save layout" indicators, edit-mode toolbars, etc.
   */
  footer?: ReactNode;
  /**
   * Renders BEFORE the tab strip of every group. Use for colored
   * group labels, pin / lock indicators, drag handles. Tabster ships
   * `createTabsterGroupLabel(store)` for the common case; under a
   * `<TabsterProvider>` this is auto-bound and you can omit the prop.
   */
  groupHeaderPrefix?: ComponentType<TabsterGroupHeaderProps>;
  /**
   * Renders AFTER the tab strip — right-side actions. Use for a
   * per-group split / settings button.
   */
  groupHeaderSuffix?: ComponentType<TabsterGroupHeaderProps>;
}
/**
 * What `groupHeaderPrefix` / `groupHeaderSuffix` components receive: the
 * group (with `api.id`, as dockview's header props had), its panels, the
 * active one, whether it is the dock's active group, and the dock's api.
 */
export interface TabsterGroupHeaderProps {
  /** The group's id under `api.id` (dockview's header-props shape, so existing headers keep working). */
  api: {
    readonly id: string;
  };
  /** The group's node in the dock layout. */
  group: GroupNode;
  /** The group's panels, in tab order. */
  panels: readonly PanelState[];
  /** The group's active panel, if any. */
  activePanel: PanelState | undefined;
  /** Whether this group is the dock's active group. */
  isGroupActive: boolean;
  /** The dock's api, for actions such as opening or splitting panels. */
  containerApi: DockApi;
}
//#endregion