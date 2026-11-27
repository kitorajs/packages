//#region src/core/vocabulary.ts
/**
* Where a window is in its lifecycle (W17). Ordered by restore rank: `restore`
* walks back down this order through the window's restore stack (states.ts),
* which is what makes maximised → minimised → restore → restore land on
* maximised, then normal (W27).
*/
const WINDOW_STATES = [
	"normal",
	"snapped",
	"maximized",
	"fullscreen",
	"minimized"
];
/** The rank of each state in the restore stack; ranks strictly increase from bottom to top. */
const STATE_RANK = {
	normal: 0,
	snapped: 1,
	maximized: 2,
	fullscreen: 3,
	minimized: 4
};
/**
* Paint tier, applied above the activation order (W56, W57): `below` for desktop
* widgets, `above` for inspectors and pickers. An owned window paints at least
* at its owner's tier, so a palette of an always-on-top window stays on top.
*/
const WINDOW_TIERS = [
	"below",
	"normal",
	"above"
];
/** Paint rank per tier; a higher rank paints above every window of a lower one. */
const TIER_RANK = {
	below: 0,
	normal: 1,
	above: 2
};
/** The eight resize grips (W6): compass names, so `includes("w")` reads as "touches the west edge". */
const RESIZE_EDGES = [
	"n",
	"e",
	"s",
	"w",
	"ne",
	"nw",
	"se",
	"sw"
];
/**
* How much of a window must stay inside the work area (W45). `full`: all of it;
* `title`: the title bar stays reachable (the OS behaviour, so a window can hang
* off the side); `none`: no limit (a canvas that scrolls).
*/
const KEEP_POLICIES = [
	"full",
	"title",
	"none"
];
/** Tile arrangements (W71): a near-square grid, side by side, or stacked. */
const TILE_MODES = [
	"grid",
	"columns",
	"rows"
];
/** What a title-bar double-click does (W22): macOS lets the user choose between the first two. Read by the dom layer. */
const DOUBLE_CLICK_ACTIONS = [
	"maximize",
	"minimize",
	"none"
];
/**
* Lifecycle events a manager emits (W132). `order` = the paint order changed; `flags` = collapsed, hidden or
* attention changed; `mode` = a keyboard move or size mode started, committed or was cancelled (W88, W89).
*/
const WINDOW_EVENT_TYPES = [
	"open",
	"close",
	"focus",
	"rect",
	"state",
	"order",
	"flags",
	"mode"
];
/** The snap target that maximises instead of filling a zone (the top edge, W34). Not a zone id, so a zone set cannot shadow it. */
const MAXIMIZE_TARGET = "maximize";
/**
* Reading direction of a desktop (W108). `rtl` cascades new windows from the
* top-right; snap zone ids stay physical (`left` is the screen's left), and the
* ui layer mirrors the title-bar controls through CSS logical order.
*/
const TEXT_DIRECTIONS = ["ltr", "rtl"];
/**
* Modality (W58, W59). `none`: an ordinary modeless window. `app`: blocks every
* window outside its own owned subtree until it closes (an app-modal dialog).
* `owner`: window-modal, blocks its owner only (a sheet on a document window);
* without an owner it behaves as `app`. Blocked windows cannot be focused (focus goes to
* the blocker), moved or resized; the bindings make them inert.
*/
const WINDOW_MODALITIES = [
	"none",
	"owner",
	"app"
];
/** Keyboard gestures (W88, W89): Windows' system-menu Move and Size, GNOME and KDE Alt+F7 and Alt+F8. */
const KEYBOARD_MODES = ["move", "size"];
/** How a keyboard mode event ends up: it started, was committed (Enter, a click, focus moving on) or cancelled (Escape restores the start). */
const KEYBOARD_MODE_PHASES = [
	"start",
	"commit",
	"cancel"
];
/**
* The keyboard kit's region attribute (K69, its `REGION_ATTR`). Every window
* and the taskbar carry it, so F6 / Shift+F6 cycle through them when the host
* installs the keyboard kit's region navigation (W98). A plain string here, not
* an import, so no layer but `keyboard` depends on the keyboard kit; the plugin
* test pins it to the kit's own constant.
*/
const KEYBOARD_REGION_ATTR = "data-kb-region";
/** The taskbar's region name: what `window.focusTaskbar` and F6 navigation look for. */
const TASKBAR_REGION = "taskbar";
/** Narrows a string to a member of a closed set (parsing persisted layouts, data attributes). */
function isMember(set, value) {
	return set.some((member) => member === value);
}
//#endregion
export { DOUBLE_CLICK_ACTIONS, KEEP_POLICIES, KEYBOARD_MODES, KEYBOARD_MODE_PHASES, KEYBOARD_REGION_ATTR, MAXIMIZE_TARGET, RESIZE_EDGES, STATE_RANK, TASKBAR_REGION, TEXT_DIRECTIONS, TIER_RANK, TILE_MODES, WINDOW_EVENT_TYPES, WINDOW_MODALITIES, WINDOW_STATES, WINDOW_TIERS, isMember };
