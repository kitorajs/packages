import { Lifecycle, MaximizeMode, Orientation, PanelKind, PopoutKind, Priority, Side, TabPosition, ViewMode } from "./vocabulary.js";
//#region src/core/types.d.ts
/** The id of a split or group node in `DockLayout.nodes`. */
export type NodeId = string;
/** The id of a panel in `DockLayout.panels`. */
export type PanelId = string;
/** Any JSON value: panel params must survive `JSON.stringify` → `JSON.parse` unchanged (DK77). */
export type JsonValue = string | number | boolean | null | readonly JsonValue[] | {
  readonly [key: string]: JsonValue;
};
/** A JSON object: the shape of panel params. */
export type JsonObject = {
  readonly [key: string]: JsonValue;
};
/**
 * How a node behaves as one pane of its parent split (DK4–DK9). Every field is
 * optional; absent means "no limit" or the default. Pixel values, because a
 * side bar's useful width does not scale with the window, while the stored
 * size stays a fraction (DK5).
 */
export interface PaneConstraints {
  /** Smallest size in px while expanded; default 0. */
  readonly minPx?: number;
  /** Largest size in px; default unbounded. */
  readonly maxPx?: number;
  /** Who absorbs container growth and shrink first (DK9); default `normal`. */
  readonly priority?: Priority;
  /** A sash drag past half of `minPx` snaps the pane closed (DK6); default false. */
  readonly collapsible?: boolean;
  /** Size kept while collapsed, e.g. a rail of icons (DK7); default 0. */
  readonly collapsedPx?: number;
}
/** Fields every node carries as a child of a split. */
interface PaneFields {
  readonly id: NodeId;
  readonly pane?: PaneConstraints;
  /** Collapsed panes render at `pane.collapsedPx`; their size fraction is kept to expand back to (DK6). */
  readonly collapsed?: boolean;
}
/** A row (`horizontal`) or column (`vertical`) of two or more children (after normalisation). */
export interface SplitNode extends PaneFields {
  readonly kind: "split";
  readonly orientation: Orientation;
  readonly children: readonly NodeId[];
  /** One fraction per child, summing to 1. A collapsed child's entry is the size it expands back to. */
  readonly sizes: readonly number[];
  /**
   * The container size in px when `sizes` were last committed. With it the
   * solver keeps `low`-priority panes at their committed px when the container
   * resizes (DK9); without it every pane scales with the container.
   */
  readonly basisPx?: number;
}
/** A stack of panels with a tab strip (DK14). */
export interface GroupNode extends PaneFields {
  readonly kind: "group";
  readonly panels: readonly PanelId[];
  /** The visible panel; null only while the group is empty. */
  readonly active: PanelId | null;
  /** No reorder, no drops, no closing and no splitting from this group (DK28). */
  readonly locked?: boolean;
  /** Keep the group (showing its watermark) after its last panel closes, instead of removing it (DK27). */
  readonly keepWhenEmpty?: boolean;
  /** Default `top` (DK23). */
  readonly tabPosition?: TabPosition;
}
/** A node of the layout tree: a split or a group. */
export type DockNode = SplitNode | GroupNode;
/** One panel: what renders it, its title and its saved params (DK77). */
export interface PanelState {
  /** The panel's id, unique in the layout. */
  readonly id: PanelId;
  /** The registry key of the component that renders it; an unregistered key renders the `UnknownPanel` placeholder (DK73). */
  readonly component: string;
  /** The text on the panel's tab. */
  readonly title: string;
  /** Saved, JSON-safe data the panel's component reads; kept across moves and saves (DK77). */
  readonly params?: JsonObject;
  /** Document or tool panel (DK91). */
  readonly kind?: PanelKind;
  /** When the panel's content mounts and unmounts; absent means `lazy` (mount on first show, keep alive). */
  readonly lifecycle?: Lifecycle;
  /** DK28: false hides the close control and refuses `close-panel`. */
  readonly closable?: boolean;
  /** DK28: false keeps the tab where it is. */
  readonly draggable?: boolean;
  /** DK54: where a tool panel lives; absent means `docked`. Read by borders: an `unpinned` view overlays the content (DK50). */
  readonly viewMode?: ViewMode;
}
/**
 * A border (DK46–DK50): a docked strip along one side of the dock holding
 * collapsible views, e.g. VS Code's activity bar with its side bar (left), a
 * secondary side bar (right) or the bottom panel. Its panels live in
 * `DockLayout.panels` like any other; the border only orders them and says
 * which one is open. Borders sit outside the split tree, so maximising or
 * re-splitting the main area never moves them.
 */
export interface BorderState {
  /** The border's views in bar order. */
  readonly panels: readonly PanelId[];
  /** The open view; null while the border is collapsed to its bar (DK47). */
  readonly open: PanelId | null;
  /** The open view's size in px across the border (width for left / right, height for top / bottom). */
  readonly sizePx: number;
  /** The view that was open last, reopened by a toggle (Mod+B / Mod+J in VS Code). */
  readonly last?: PanelId | null;
}
/** The four borders, each optional (DK49: primary side bar, secondary side bar, bottom panel, and top). */
export type Borders = { readonly [S in Side]?: BorderState; };
/** A rectangle in px: dock-relative for an in-page float, screen coordinates for a popout (DK64). */
export interface FloatBounds {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
/**
 * A floating sub-layout (DK55, DK58): its own tree of splits and groups
 * (`root`, nodes in `DockLayout.nodes` like the main tree's), shown in a
 * `@kitora/windows` window over the dock, or in a real browser window when
 * `popout` is set (DK59, DK60). Floats sit outside the main tree,
 * like borders, so maximising or re-splitting the main area never moves them.
 */
export interface FloatState {
  /** The float's own tree: a group, or a split of groups. */
  readonly root: NodeId;
  /** The window's position and size: dock-relative in the page, screen coordinates for a popout (DK64). */
  readonly bounds: FloatBounds;
  /** Set while the float lives in a real browser window; absent for an in-page window. */
  readonly popout?: PopoutKind;
  /** The group the content came from; docking back without a target returns there when it still exists (DK63). */
  readonly home?: NodeId;
}
/** The whole layout as plain JSON. */
export interface DockLayout {
  readonly version: number;
  /** The main tree; null when every panel has closed (the dock shows its watermark, DK27). */
  readonly root: NodeId | null;
  readonly nodes: {
    readonly [id: NodeId]: DockNode;
  };
  readonly panels: {
    readonly [id: PanelId]: PanelState;
  };
  /** The group that last took focus or activation; new panels open here by default. */
  readonly activeGroup: NodeId | null;
  /** A group or split shown alone over the whole main area (DK44); absent or null when none is. */
  readonly maximized?: NodeId | null;
  /** How `maximized` shows (DK45): `group` keeps its tab strip, `zen` shows the active panel alone. */
  readonly maximizeMode?: MaximizeMode;
  /** Docked strips around the main area (DK47–DK51). */
  readonly borders?: Borders;
  /**
   * The whole layout is locked (DK80, edit mode): no move, split, close, add or
   * border change applies until it is unlocked; activating, renaming, resizing
   * and params still work.
   */
  readonly locked?: boolean;
  /** Floating windows and popouts by id (DK55–DK64); absent when there are none. */
  readonly floats?: {
    readonly [id: string]: FloatState;
  };
}
/**
 * Where an added or moved panel lands.
 * - `group`: into a group's tabs at `index` (default: after the active tab).
 * - `split`: into a new group beside `node` on `side` (a node is a group or a split).
 * - `root`: into a new group along one edge of the whole dock.
 * - `border`: into the border on `side` at `index` (default the end), opened (DK51).
 * - `float`: into a new floating window (DK41, DK55), or a real browser window with `popout` (DK59).
 */
export type DropTarget = {
  readonly type: "group";
  readonly group: NodeId;
  readonly index?: number;
} | {
  readonly type: "split";
  readonly node: NodeId;
  readonly side: Side;
  readonly size?: number;
} | {
  readonly type: "root";
  readonly side: Side;
  readonly size?: number;
} | {
  readonly type: "border";
  readonly side: Side;
  readonly index?: number;
} | {
  readonly type: "float";
  readonly bounds?: FloatBounds;
  readonly popout?: PopoutKind;
};
/** A panel to add: everything but the id is optional except the component. */
export interface PanelInit {
  readonly id: PanelId;
  readonly component: string;
  readonly title?: string;
  readonly params?: JsonObject;
  readonly kind?: PanelKind;
  readonly lifecycle?: Lifecycle;
  readonly closable?: boolean;
  readonly draggable?: boolean;
  readonly viewMode?: ViewMode;
}
/**
 * Every change to the layout, one variant per `ACTION_TYPES` entry (DK119).
 * Hosts may veto any of them before it applies (DK122) through the React
 * layer's `onAction`; `reduce` itself never refuses a well-formed action except
 * where the layout forbids it (a locked group, a non-closable panel), and then
 * returns the same object (DK134).
 */
export type DockAction = {
  readonly type: "add-panel";
  readonly panel: PanelInit;
  readonly to?: DropTarget;
  readonly activate?: boolean;
} | {
  readonly type: "close-panel";
  readonly panel: PanelId;
} | {
  readonly type: "move-panel";
  readonly panel: PanelId;
  readonly to: DropTarget;
} | {
  readonly type: "move-group";
  readonly group: NodeId;
  readonly to: DropTarget;
} | {
  readonly type: "split";
  readonly panel: PanelId;
  readonly side: Side;
} | {
  readonly type: "resize";
  readonly split: NodeId;
  readonly sizes: readonly number[];
  readonly collapsed?: readonly boolean[];
  readonly basisPx?: number;
} | {
  readonly type: "activate";
  readonly panel: PanelId;
} | {
  readonly type: "rename";
  readonly panel: PanelId;
  readonly title: string;
} | {
  readonly type: "collapse";
  readonly node: NodeId;
} | {
  readonly type: "expand";
  readonly node: NodeId;
} | {
  readonly type: "set-locked";
  readonly group: NodeId;
  readonly locked: boolean;
} | {
  readonly type: "set-params";
  readonly panel: PanelId;
  readonly params: JsonObject;
} | {
  readonly type: "load";
  readonly layout: DockLayout;
} | {
  readonly type: "reset";
  readonly layout: DockLayout;
} | {
  readonly type: "maximize";
  readonly node: NodeId;
  readonly mode?: MaximizeMode;
} | {
  readonly type: "restore-size";
} | {
  readonly type: "set-border";
  readonly side: Side;
  readonly open?: PanelId | null;
  readonly sizePx?: number;
} | {
  readonly type: "set-view-mode";
  readonly panel: PanelId;
  readonly mode: ViewMode;
} | {
  readonly type: "set-layout-locked";
  readonly locked: boolean;
} |
/** Floats a panel into a new in-page window (DK55): `move-panel` to a `float` target. */
{
  readonly type: "float";
  readonly panel: PanelId;
  readonly bounds?: FloatBounds;
} |
/** Moves a panel into a new popout (DK59, DK60): `move-panel` to a `float` target with `popout`. */
{
  readonly type: "popout";
  readonly panel: PanelId;
  readonly kind?: PopoutKind;
  readonly bounds?: FloatBounds;
} |
/** Docks float `float` back (DK57, DK63): at `to`, else its home group, else the main area's right edge. */
{
  readonly type: "dock";
  readonly float: string;
  readonly to?: DropTarget;
} |
/** Records where a float's window is (DK64); bounds are rounded and clamped to a positive size. */
{
  readonly type: "set-float-bounds";
  readonly float: string;
  readonly bounds: FloatBounds;
};
//#endregion
export {};