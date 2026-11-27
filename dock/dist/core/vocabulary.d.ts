//#region src/core/vocabulary.d.ts
/** What a node in the layout tree is. Borders and floats (popouts included) are not tree nodes: they live in the layout's `borders` and `floats`. */
export declare const NODE_KINDS: readonly ["split", "group"];
/** A layout node kind, one of `NODE_KINDS`. */
export type NodeKind = (typeof NODE_KINDS)[number];
/** Split direction: `horizontal` lays children left to right (a row), `vertical` top to bottom (a column). */
export declare const ORIENTATIONS: readonly ["horizontal", "vertical"];
/** A split direction, one of `ORIENTATIONS`. */
export type Orientation = (typeof ORIENTATIONS)[number];
/** A side of a node: where a split places a new neighbour, or which edge of the root a panel docks to. */
export declare const SIDES: readonly ["top", "right", "bottom", "left"];
/** A side of a node or of the dock, one of `SIDES`. */
export type Side = (typeof SIDES)[number];
/** Where a group's tab strip sits (DK23); `left` and `right` stack the tabs vertically. */
export declare const TAB_POSITIONS: readonly ["top", "bottom", "left", "right"];
/** Where a group's tab strip sits, one of `TAB_POSITIONS`. */
export type TabPosition = (typeof TAB_POSITIONS)[number];
/** Document or tool panel (DK91): documents live in the editor area, tools in side and bottom areas. */
export declare const PANEL_KINDS: readonly ["document", "tool"];
/** Document or tool panel, one of `PANEL_KINDS`. */
export type PanelKind = (typeof PANEL_KINDS)[number];
/**
 * When a panel's content mounts and unmounts (DK83–DK87).
 * `lazy` (the default) mounts on first show and keeps the panel alive until it
 * closes; `eager` mounts with the dock; `unmount-when-hidden` mounts only while
 * the panel is the active tab of its group.
 */
export declare const LIFECYCLES: readonly ["lazy", "eager", "unmount-when-hidden"];
/** When a panel's content mounts and unmounts, one of `LIFECYCLES`. */
export type Lifecycle = (typeof LIFECYCLES)[number];
/**
 * Who absorbs the change when a split's container grows or shrinks (DK9, VS
 * Code's LayoutPriority): `high` panes take the delta first, then `normal`, then
 * `low`, so a `low` side bar keeps its width while a `high` editor stretches.
 */
export declare const PRIORITIES: readonly ["high", "normal", "low"];
/** Who absorbs a split's container resize first, one of `PRIORITIES`. */
export type Priority = (typeof PRIORITIES)[number];
/**
 * Every change to the layout (DK119): the reducer is the only writer, and each
 * member here is one `DockAction` variant, among them `maximize`,
 * `restore-size`, `set-border`, `set-view-mode`,
 * `set-layout-locked` (edit mode, DK80), and `float`, `popout`, `dock`
 * and `set-float-bounds` (DK55–DK64).
 */
export declare const ACTION_TYPES: readonly ["add-panel", "close-panel", "move-panel", "move-group", "split", "resize", "activate", "rename", "collapse", "expand", "set-locked", "set-params", "load", "reset", "maximize", "restore-size", "set-border", "set-view-mode", "set-layout-locked", "float", "popout", "dock", "set-float-bounds"];
/** The `type` of a `DockAction`, one of `ACTION_TYPES`. */
export type ActionType = (typeof ACTION_TYPES)[number];
/**
 * The result of loading saved JSON (DK73, DK74): `ok`; `ok-with-placeholders`
 * when some panel names a component the host no longer registers (it restores
 * as an `UnknownPanel` placeholder); `migrated` when a migrator chain lifted an
 * older schema; `rejected` when the JSON is unusable, in which case the
 * previous layout stays live.
 */
export declare const RESTORE_OUTCOMES: readonly ["ok", "ok-with-placeholders", "migrated", "rejected"];
/** The result of loading saved JSON, one of `RESTORE_OUTCOMES`. */
export type RestoreOutcome = (typeof RESTORE_OUTCOMES)[number];
/** The schema version this build writes. Bump it with a `DockMigrator` from the previous value. */
export declare const DOCK_SCHEMA_VERSION = 1;
/**
 * Where a drop lands (DK30–DK34, DK41, DK51): a group's centre
 * (join), one of its four edges (split), its tab strip at an index, one of the
 * dock's outer edges (a full-width or full-height split), a border, or
 * `float` (dropped outside the dock: a new floating window, DK41).
 */
export declare const DROP_ZONES: readonly ["center", "top", "right", "bottom", "left", "tab-strip", "root-top", "root-right", "root-bottom", "root-left", "border", "float"];
/** Where a drop lands, one of `DROP_ZONES`. */
export type DropZone = (typeof DROP_ZONES)[number];
/** The zones of one group body: its centre and its four edges (what `hitZone` returns). */
export declare const GROUP_ZONES: readonly ["center", "top", "right", "bottom", "left"];
/** A zone of one group body, one of `GROUP_ZONES`. */
export type GroupZone = (typeof GROUP_ZONES)[number];
/**
 * Where a tool panel lives (DK54, JetBrains' taxonomy): `docked` (a tab in a
 * group or a pinned border view that pushes the content aside) or `unpinned`
 * (a border view that overlays the content and hides when focus leaves, DK50).
 * A panel in a floating window or a popout has no view mode of its own: it lives in the layout's `floats`.
 */
export declare const VIEW_MODES: readonly ["docked", "unpinned"];
/** Where a tool panel lives, one of `VIEW_MODES`. */
export type ViewMode = (typeof VIEW_MODES)[number];
/** How a maximised node fills the dock (DK44, DK45): with its tab strip, or `zen` (the active panel alone). */
export declare const MAXIMIZE_MODES: readonly ["group", "zen"];
/** How a maximised node fills the dock, one of `MAXIMIZE_MODES`. */
export type MaximizeMode = (typeof MAXIMIZE_MODES)[number];
/**
 * How a popout opens (DK59, DK60): a plain browser window (`window.open`) or a
 * Document Picture-in-Picture window (always on top, no popup blocker; Chromium
 * only, feature-detected, falls back to `window`).
 */
export declare const POPOUT_KINDS: readonly ["window", "picture-in-picture"];
/** How a popout opens, one of `POPOUT_KINDS`. */
export type PopoutKind = (typeof POPOUT_KINDS)[number];
/**
 * Keys that step a keyboard docking cursor (DK104): the four arrows move
 * between a group's zones and on to the next group in that direction (visual
 * directions, mirrored to logical sides under RTL by the caller); `next` and
 * `previous` (Tab / Shift+Tab) jump between groups in reading order.
 */
export declare const KEYBOARD_DOCK_KEYS: readonly ["left", "right", "up", "down", "next", "previous"];
/** A key that steps the keyboard docking cursor, one of `KEYBOARD_DOCK_KEYS`. */
export type KeyboardDockKey = (typeof KEYBOARD_DOCK_KEYS)[number];
//#endregion