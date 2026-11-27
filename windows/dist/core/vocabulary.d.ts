//#region src/core/vocabulary.d.ts
/**
 * Where a window is in its lifecycle (W17). Ordered by restore rank: `restore`
 * walks back down this order through the window's restore stack (states.ts),
 * which is what makes maximised → minimised → restore → restore land on
 * maximised, then normal (W27).
 */
export declare const WINDOW_STATES: readonly ["normal", "snapped", "maximized", "fullscreen", "minimized"];
/** A window lifecycle state, one of `WINDOW_STATES`. */
export type WindowState = (typeof WINDOW_STATES)[number];
/** The rank of each state in the restore stack; ranks strictly increase from bottom to top. */
export declare const STATE_RANK: { readonly [S in WindowState]: number; };
/**
 * Paint tier, applied above the activation order (W56, W57): `below` for desktop
 * widgets, `above` for inspectors and pickers. An owned window paints at least
 * at its owner's tier, so a palette of an always-on-top window stays on top.
 */
export declare const WINDOW_TIERS: readonly ["below", "normal", "above"];
/** A paint tier, one of `WINDOW_TIERS`. */
export type WindowTier = (typeof WINDOW_TIERS)[number];
/** Paint rank per tier; a higher rank paints above every window of a lower one. */
export declare const TIER_RANK: { readonly [T in WindowTier]: number; };
/** The eight resize grips (W6): compass names, so `includes("w")` reads as "touches the west edge". */
export declare const RESIZE_EDGES: readonly ["n", "e", "s", "w", "ne", "nw", "se", "sw"];
/** A resize grip, one of `RESIZE_EDGES`. */
export type ResizeEdge = (typeof RESIZE_EDGES)[number];
/**
 * How much of a window must stay inside the work area (W45). `full`: all of it;
 * `title`: the title bar stays reachable (the OS behaviour, so a window can hang
 * off the side); `none`: no limit (a canvas that scrolls).
 */
export declare const KEEP_POLICIES: readonly ["full", "title", "none"];
/** How much of a window must stay in the work area, one of `KEEP_POLICIES`. */
export type KeepPolicy = (typeof KEEP_POLICIES)[number];
/** Tile arrangements (W71): a near-square grid, side by side, or stacked. */
export declare const TILE_MODES: readonly ["grid", "columns", "rows"];
/** A tile arrangement, one of `TILE_MODES`. */
export type TileMode = (typeof TILE_MODES)[number];
/** What a title-bar double-click does (W22): macOS lets the user choose between the first two. Read by the dom layer. */
export declare const DOUBLE_CLICK_ACTIONS: readonly ["maximize", "minimize", "none"];
/** What a title-bar double-click does, one of `DOUBLE_CLICK_ACTIONS`. */
export type DoubleClickAction = (typeof DOUBLE_CLICK_ACTIONS)[number];
/**
 * Lifecycle events a manager emits (W132). `order` = the paint order changed; `flags` = collapsed, hidden or
 * attention changed; `mode` = a keyboard move or size mode started, committed or was cancelled (W88, W89).
 */
export declare const WINDOW_EVENT_TYPES: readonly ["open", "close", "focus", "rect", "state", "order", "flags", "mode"];
/** A manager lifecycle event type, one of `WINDOW_EVENT_TYPES`. */
export type WindowEventType = (typeof WINDOW_EVENT_TYPES)[number];
/** The snap target that maximises instead of filling a zone (the top edge, W34). Not a zone id, so a zone set cannot shadow it. */
export declare const MAXIMIZE_TARGET: "maximize";
/**
 * Reading direction of a desktop (W108). `rtl` cascades new windows from the
 * top-right; snap zone ids stay physical (`left` is the screen's left), and the
 * ui layer mirrors the title-bar controls through CSS logical order.
 */
export declare const TEXT_DIRECTIONS: readonly ["ltr", "rtl"];
/** A desktop reading direction, one of `TEXT_DIRECTIONS`. */
export type TextDirection = (typeof TEXT_DIRECTIONS)[number];
/**
 * Modality (W58, W59). `none`: an ordinary modeless window. `app`: blocks every
 * window outside its own owned subtree until it closes (an app-modal dialog).
 * `owner`: window-modal, blocks its owner only (a sheet on a document window);
 * without an owner it behaves as `app`. Blocked windows cannot be focused (focus goes to
 * the blocker), moved or resized; the bindings make them inert.
 */
export declare const WINDOW_MODALITIES: readonly ["none", "owner", "app"];
/** A window modality, one of `WINDOW_MODALITIES`. */
export type WindowModality = (typeof WINDOW_MODALITIES)[number];
/** Keyboard gestures (W88, W89): Windows' system-menu Move and Size, GNOME and KDE Alt+F7 and Alt+F8. */
export declare const KEYBOARD_MODES: readonly ["move", "size"];
/** A keyboard gesture, one of `KEYBOARD_MODES`: move or size. */
export type KeyboardMode = (typeof KEYBOARD_MODES)[number];
/** How a keyboard mode event ends up: it started, was committed (Enter, a click, focus moving on) or cancelled (Escape restores the start). */
export declare const KEYBOARD_MODE_PHASES: readonly ["start", "commit", "cancel"];
/** How a keyboard mode event ends up, one of `KEYBOARD_MODE_PHASES`. */
export type KeyboardModePhase = (typeof KEYBOARD_MODE_PHASES)[number];
/**
 * The keyboard kit's region attribute (K69, its `REGION_ATTR`). Every window
 * and the taskbar carry it, so F6 / Shift+F6 cycle through them when the host
 * installs the keyboard kit's region navigation (W98). A plain string here, not
 * an import, so no layer but `keyboard` depends on the keyboard kit; the plugin
 * test pins it to the kit's own constant.
 */
export declare const KEYBOARD_REGION_ATTR = "data-kb-region";
/** The taskbar's region name: what `window.focusTaskbar` and F6 navigation look for. */
export declare const TASKBAR_REGION = "taskbar";
/** Narrows a string to a member of a closed set (parsing persisted layouts, data attributes). */
export declare function isMember<const T extends string>(set: readonly T[], value: string): value is T;
//#endregion