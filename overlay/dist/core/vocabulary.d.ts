//#region src/core/vocabulary.d.ts
/**
 * Behaviour and a11y role. Kind and surface are independent: an `alertdialog`
 * may render as a bottom sheet, a `dialog` centred or fullscreen. Menus and
 * tooltips are not kinds: Base UI owns them.
 */
export declare const OVERLAY_KINDS: readonly ["dialog", "alertdialog", "panel", "popover"];
/** An overlay's behaviour and a11y role: one of `OVERLAY_KINDS`. */
export type OverlayKind = (typeof OVERLAY_KINDS)[number];
/** Presentation. The core never reads it; it is vocabulary for the bindings and presets. */
export declare const OVERLAY_SURFACES: readonly ["center", "sheet", "bottom-sheet", "fullscreen", "anchored", "lightbox", "inline"];
/** How an overlay is presented on screen: one of `OVERLAY_SURFACES`. */
export type OverlaySurface = (typeof OVERLAY_SURFACES)[number];
/** How an entry was opened. All three drivers open and close the same entries. */
export declare const OVERLAY_DRIVERS: readonly ["jsx", "imperative", "route"];
/** Which driver opened an entry (JSX, an imperative call or a route): one of `OVERLAY_DRIVERS`. */
export type OverlayDriver = (typeof OVERLAY_DRIVERS)[number];
/**
 * Why an entry closed without a value. `parent` and `replaced` come from the
 * stack itself, `back`/`route` from the router adapter, the rest from Base UI's
 * `onOpenChange` reasons mapped by the binding. Kept separate from
 * `CLOSE_REASONS` so `OverlayResult`'s dismissed branch is a real tuple type,
 * not an `Exclude` nobody can iterate.
 */
export declare const DISMISS_REASONS: readonly ["escape", "outside", "close-button", "swipe", "back", "route", "parent", "replaced", "programmatic"];
/** Why an entry closed without a value: one of `DISMISS_REASONS`. */
export type DismissReason = (typeof DISMISS_REASONS)[number];
/** Every reason an entry can close: a dismissal, or `resolved` (the overlay produced its value). */
export declare const CLOSE_REASONS: readonly ["escape", "outside", "close-button", "swipe", "back", "route", "parent", "replaced", "programmatic", "resolved"];
/** Why an entry closed, a dismissal or `resolved`: one of `CLOSE_REASONS`. */
export type CloseReason = (typeof CLOSE_REASONS)[number];
/**
 * The user gestures a `DismissPolicy` can switch off. They are also the only
 * reasons that act on the TOP entry alone: an Escape, outside press, swipe or
 * Back belongs to whatever the user sees in front, never to an entry behind it.
 */
export declare const POLICY_REASONS: readonly ["escape", "outside", "swipe", "back"];
/** A user gesture a `DismissPolicy` can switch off: one of `POLICY_REASONS`. */
export type PolicyReason = (typeof POLICY_REASONS)[number];
/**
 * Lifecycle. `opening` → `open` is the binding's enter animation (`markOpen`);
 * `closing` starts the moment a close is decided (the result settles then);
 * `closed` is the terminal state after `settle` removed the entry.
 */
export declare const OVERLAY_STATUSES: readonly ["opening", "open", "closing", "closed"];
/** An entry's lifecycle state: one of `OVERLAY_STATUSES`. */
export type OverlayStatus = (typeof OVERLAY_STATUSES)[number];
/**
 * Paint-order bands, bottom first, named not numbered; the theme maps
 * each to a CSS variable. `windows` holds floating-window desktops
 * (`@kitora/windows`): it sits below `overlay`, so a menu
 * or dialog opened from inside a window paints above every window. The order of
 * windows inside the band is the windows kit's, not this stack's.
 */
export declare const OVERLAY_LAYERS: readonly ["windows", "overlay", "toast", "tooltip"];
/** A paint-order band an overlay renders in: one of `OVERLAY_LAYERS`. */
export type OverlayLayer = (typeof OVERLAY_LAYERS)[number];
/** True for the reasons a `DismissPolicy` gates. A type guard so callers narrow to `PolicyReason`. */
export declare function isPolicyReason(reason: DismissReason): reason is PolicyReason;
//#endregion