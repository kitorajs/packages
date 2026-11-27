//#region src/core/vocabulary.ts
/** What a node in the layout tree is. Borders and floats (popouts included) are not tree nodes: they live in the layout's `borders` and `floats`. */
const NODE_KINDS = ["split", "group"];
/** Split direction: `horizontal` lays children left to right (a row), `vertical` top to bottom (a column). */
const ORIENTATIONS = ["horizontal", "vertical"];
/** A side of a node: where a split places a new neighbour, or which edge of the root a panel docks to. */
const SIDES = [
	"top",
	"right",
	"bottom",
	"left"
];
/** Where a group's tab strip sits (DK23); `left` and `right` stack the tabs vertically. */
const TAB_POSITIONS = [
	"top",
	"bottom",
	"left",
	"right"
];
/** Document or tool panel (DK91): documents live in the editor area, tools in side and bottom areas. */
const PANEL_KINDS = ["document", "tool"];
/**
* When a panel's content mounts and unmounts (DK83–DK87).
* `lazy` (the default) mounts on first show and keeps the panel alive until it
* closes; `eager` mounts with the dock; `unmount-when-hidden` mounts only while
* the panel is the active tab of its group.
*/
const LIFECYCLES = [
	"lazy",
	"eager",
	"unmount-when-hidden"
];
/**
* Who absorbs the change when a split's container grows or shrinks (DK9, VS
* Code's LayoutPriority): `high` panes take the delta first, then `normal`, then
* `low`, so a `low` side bar keeps its width while a `high` editor stretches.
*/
const PRIORITIES = [
	"high",
	"normal",
	"low"
];
/**
* Every change to the layout (DK119): the reducer is the only writer, and each
* member here is one `DockAction` variant, among them `maximize`,
* `restore-size`, `set-border`, `set-view-mode`,
* `set-layout-locked` (edit mode, DK80), and `float`, `popout`, `dock`
* and `set-float-bounds` (DK55–DK64).
*/
const ACTION_TYPES = [
	"add-panel",
	"close-panel",
	"move-panel",
	"move-group",
	"split",
	"resize",
	"activate",
	"rename",
	"collapse",
	"expand",
	"set-locked",
	"set-params",
	"load",
	"reset",
	"maximize",
	"restore-size",
	"set-border",
	"set-view-mode",
	"set-layout-locked",
	"float",
	"popout",
	"dock",
	"set-float-bounds"
];
/**
* The result of loading saved JSON (DK73, DK74): `ok`; `ok-with-placeholders`
* when some panel names a component the host no longer registers (it restores
* as an `UnknownPanel` placeholder); `migrated` when a migrator chain lifted an
* older schema; `rejected` when the JSON is unusable, in which case the
* previous layout stays live.
*/
const RESTORE_OUTCOMES = [
	"ok",
	"ok-with-placeholders",
	"migrated",
	"rejected"
];
/** The schema version this build writes. Bump it with a `DockMigrator` from the previous value. */
const DOCK_SCHEMA_VERSION = 1;
/**
* Where a drop lands (DK30–DK34, DK41, DK51): a group's centre
* (join), one of its four edges (split), its tab strip at an index, one of the
* dock's outer edges (a full-width or full-height split), a border, or
* `float` (dropped outside the dock: a new floating window, DK41).
*/
const DROP_ZONES = [
	"center",
	"top",
	"right",
	"bottom",
	"left",
	"tab-strip",
	"root-top",
	"root-right",
	"root-bottom",
	"root-left",
	"border",
	"float"
];
/** The zones of one group body: its centre and its four edges (what `hitZone` returns). */
const GROUP_ZONES = [
	"center",
	"top",
	"right",
	"bottom",
	"left"
];
/**
* Where a tool panel lives (DK54, JetBrains' taxonomy): `docked` (a tab in a
* group or a pinned border view that pushes the content aside) or `unpinned`
* (a border view that overlays the content and hides when focus leaves, DK50).
* A panel in a floating window or a popout has no view mode of its own: it lives in the layout's `floats`.
*/
const VIEW_MODES = ["docked", "unpinned"];
/** How a maximised node fills the dock (DK44, DK45): with its tab strip, or `zen` (the active panel alone). */
const MAXIMIZE_MODES = ["group", "zen"];
/**
* How a popout opens (DK59, DK60): a plain browser window (`window.open`) or a
* Document Picture-in-Picture window (always on top, no popup blocker; Chromium
* only, feature-detected, falls back to `window`).
*/
const POPOUT_KINDS = ["window", "picture-in-picture"];
/**
* Keys that step a keyboard docking cursor (DK104): the four arrows move
* between a group's zones and on to the next group in that direction (visual
* directions, mirrored to logical sides under RTL by the caller); `next` and
* `previous` (Tab / Shift+Tab) jump between groups in reading order.
*/
const KEYBOARD_DOCK_KEYS = [
	"left",
	"right",
	"up",
	"down",
	"next",
	"previous"
];
//#endregion
export { ACTION_TYPES, DOCK_SCHEMA_VERSION, DROP_ZONES, GROUP_ZONES, KEYBOARD_DOCK_KEYS, LIFECYCLES, MAXIMIZE_MODES, NODE_KINDS, ORIENTATIONS, PANEL_KINDS, POPOUT_KINDS, PRIORITIES, RESTORE_OUTCOMES, SIDES, TAB_POSITIONS, VIEW_MODES };
