import { Lifecycle, MaximizeMode, PanelKind, PopoutKind, Side, ViewMode } from "../core/vocabulary.js";
import { DockAction, DockLayout, DropTarget, FloatBounds, JsonObject, NodeId, PanelId, PanelInit, PanelState } from "../core/types.js";
import { RestoreResult } from "../core/persist.js";
import { ReactNode } from "react";
//#region src/react/panels.d.ts
/** What a panel component receives. */
export interface PanelProps<P extends JsonObject = JsonObject> {
  /** The panel's id. */
  readonly id: PanelId;
  /** The panel's saved params. */
  readonly params: P;
  /** The panel's tab title. */
  readonly title: string;
  /** The panel is its group's visible tab. Kept-alive hidden panels stay mounted with this false. */
  readonly isActive: boolean;
  /** The dock's imperative API, e.g. to rename or close this panel. */
  readonly api: DockApi;
}
/** One registry entry. */
export interface DockPanelDef<P extends JsonObject = JsonObject> {
  /**
   * The component that renders the panel (a function component). Declared as
   * a method so registries mixing different params types still fit one
   * `PanelRegistry` (method parameters are bivariant; the typed API re-checks
   * params per key, DK123).
   */
  component(props: PanelProps<P>): ReactNode;
  readonly kind?: PanelKind;
  readonly lifecycle?: Lifecycle;
  /** Default tab title when a panel is added without one. */
  readonly title?: string;
  /** Icon for activity-bar and border buttons (DK48); default the title's first letter. */
  readonly icon?: ReactNode;
}
/** Every component a dock can show, keyed by the name `PanelState.component` stores; build it with `defineDockPanels`. */
export type PanelRegistry = {
  readonly [component: string]: DockPanelDef<JsonObject>;
};
/** The params type of one registry entry. */
export type ParamsOf<D> = D extends DockPanelDef<infer P> ? P : JsonObject;
/** Identity at runtime; keeps each entry's params type for the typed API (DK123). */
export declare function defineDockPanels<const R extends PanelRegistry>(registry: R): R;
/** A panel to add through the typed API: `params` must match the component's own params type. */
export type TypedPanelInit<R extends PanelRegistry, K extends keyof R & string> = {
  readonly id: PanelId;
  readonly component: K;
  readonly title?: string;
  readonly kind?: PanelKind;
  readonly lifecycle?: Lifecycle;
  readonly closable?: boolean;
  readonly draggable?: boolean;
  readonly viewMode?: ViewMode;
} & ({} extends ParamsOf<R[K]> ? {
  readonly params?: ParamsOf<R[K]>;
} : {
  readonly params: ParamsOf<R[K]>;
});
/** One command in a tab, group or overflow menu; the ui layer renders the list. */
export interface DockCommand {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
  /** A separator goes above this item. */
  readonly separatorBefore?: boolean;
  /** Shown as a hint ("Del", "F2"); the key itself is handled by the strip. */
  readonly shortcut?: string;
  run(): void;
}
/**
 * The imperative API (DK121), from `useDock()` inside a dock or the `ref` of
 * `<Dock>`. Every method goes through the same `dispatch`, so `onAction` vetoes
 * (DK122) and `onLayoutChange` events (DK78) see API calls and gestures alike.
 * Methods return false when the action was vetoed or changed nothing.
 */
export interface DockApi {
  /** The live layout (always the latest, also between renders). */
  getLayout(): DockLayout;
  dispatch(action: DockAction): boolean;
  /** Adds a panel (or activates it when the id is open); default target the active group. */
  addPanel(panel: PanelInit, to?: DropTarget): boolean;
  /** Asks `beforeClose` first (DK22); resolves false when it refused. */
  closePanel(id: PanelId): Promise<boolean>;
  movePanel(id: PanelId, to: DropTarget): boolean;
  activate(id: PanelId): boolean;
  split(id: PanelId, side: Side): boolean;
  rename(id: PanelId, title: string): boolean;
  setParams(id: PanelId, params: JsonObject): boolean;
  /** The layout as JSON (DK68). */
  save(): DockLayout;
  /** Restores saved JSON (DK69, DK73, DK74); a `rejected` result leaves the live layout untouched. */
  load(json: unknown): RestoreResult;
  /** Back to the dock's default layout. */
  reset(): void;
  /** The panel's state, or undefined. */
  panel(id: PanelId): PanelState | undefined;
  /** Shows group or split `node` alone over the main area (DK44), or only its active panel in `zen` mode (DK45). */
  maximize(node: NodeId, mode?: MaximizeMode): boolean;
  /** Ends a maximise (DK44). */
  restoreSize(): boolean;
  /** Maximises `node`, or restores when it already is. */
  toggleMaximize(node: NodeId, mode?: MaximizeMode): boolean;
  /** Opens view `open` of the border on `side` (null collapses it) and / or sets its size (DK47). */
  setBorder(side: Side, change: {
    readonly open?: PanelId | null;
    readonly sizePx?: number;
  }): boolean;
  /** Collapses the border on `side`, or reopens its last view (VS Code's Mod+B / Mod+J). */
  toggleBorder(side: Side): boolean;
  /** A tool panel's view mode (DK54): `unpinned` overlays the content and hides on blur (DK50). */
  setViewMode(id: PanelId, mode: ViewMode): boolean;
  /** Locks or unlocks the whole layout (DK80). */
  setLayoutLocked(locked: boolean): boolean;
  /** Floats a panel into a new `@kitora/windows` window over the dock (DK55). */
  float(id: PanelId, bounds?: FloatBounds): boolean;
  /**
   * Pops a panel out into a real browser window through `<Dock popoutHost>`
   * (DK59, DK60), rendered by portal so it never remounts (DK61). With no host,
   * or when the browser blocks the window, it floats in the page instead and
   * the dock says why (DK67). Resolves to where it went, or null when nothing moved.
   */
  popout(id: PanelId, kind?: PopoutKind): Promise<"popout" | "float" | null>;
  /** Docks float or popout `float` back (DK57, DK63): at `to`, else its home group, else the main area's right edge. */
  dockFloat(float: string, to?: DropTarget): boolean;
  /** Picks a panel up for keyboard docking (DK104): arrows choose a zone, Tab a group, Enter drops, Escape cancels. */
  startKeyboardDock(id: PanelId): boolean;
  /** Moves focus to the panel's tab, or its border button (DK103). */
  focusPanel(id: PanelId): boolean;
  /** The dock's root element; null on the server and before mount. */
  element(): HTMLElement | null;
  /** Speaks through the dock's polite live region (DK102). */
  announce(message: string): void;
  /** Every applied change with its action, like `onLayoutChange`, for tools that attach later (the devtools, DK127). */
  subscribe(listener: (next: DockLayout, action: DockAction) => void): () => void;
}
/**
 * The API as `<Dock ref>` hands it out (DK123): the same object, with
 * `addPanel` checking `params` against the registry entry's own params type.
 */
export type TypedDockApi<R extends PanelRegistry> = Omit<DockApi, "addPanel"> & {
  addPanel<K extends keyof R & string>(panel: TypedPanelInit<R, K>, to?: DropTarget): boolean;
};
//#endregion