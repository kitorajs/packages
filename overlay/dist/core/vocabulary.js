//#region src/core/vocabulary.ts
/**
* Behaviour and a11y role. Kind and surface are independent: an `alertdialog`
* may render as a bottom sheet, a `dialog` centred or fullscreen. Menus and
* tooltips are not kinds: Base UI owns them.
*/
const OVERLAY_KINDS = [
	"dialog",
	"alertdialog",
	"panel",
	"popover"
];
/** Presentation. The core never reads it; it is vocabulary for the bindings and presets. */
const OVERLAY_SURFACES = [
	"center",
	"sheet",
	"bottom-sheet",
	"fullscreen",
	"anchored",
	"lightbox",
	"inline"
];
/** How an entry was opened. All three drivers open and close the same entries. */
const OVERLAY_DRIVERS = [
	"jsx",
	"imperative",
	"route"
];
/**
* Why an entry closed without a value. `parent` and `replaced` come from the
* stack itself, `back`/`route` from the router adapter, the rest from Base UI's
* `onOpenChange` reasons mapped by the binding. Kept separate from
* `CLOSE_REASONS` so `OverlayResult`'s dismissed branch is a real tuple type,
* not an `Exclude` nobody can iterate.
*/
const DISMISS_REASONS = [
	"escape",
	"outside",
	"close-button",
	"swipe",
	"back",
	"route",
	"parent",
	"replaced",
	"programmatic"
];
/** Every reason an entry can close: a dismissal, or `resolved` (the overlay produced its value). */
const CLOSE_REASONS = [...DISMISS_REASONS, "resolved"];
/**
* The user gestures a `DismissPolicy` can switch off. They are also the only
* reasons that act on the TOP entry alone: an Escape, outside press, swipe or
* Back belongs to whatever the user sees in front, never to an entry behind it.
*/
const POLICY_REASONS = [
	"escape",
	"outside",
	"swipe",
	"back"
];
/**
* Lifecycle. `opening` → `open` is the binding's enter animation (`markOpen`);
* `closing` starts the moment a close is decided (the result settles then);
* `closed` is the terminal state after `settle` removed the entry.
*/
const OVERLAY_STATUSES = [
	"opening",
	"open",
	"closing",
	"closed"
];
/**
* Paint-order bands, bottom first, named not numbered; the theme maps
* each to a CSS variable. `windows` holds floating-window desktops
* (`@kitora/windows`): it sits below `overlay`, so a menu
* or dialog opened from inside a window paints above every window. The order of
* windows inside the band is the windows kit's, not this stack's.
*/
const OVERLAY_LAYERS = [
	"windows",
	"overlay",
	"toast",
	"tooltip"
];
/** True for the reasons a `DismissPolicy` gates. A type guard so callers narrow to `PolicyReason`. */
function isPolicyReason(reason) {
	return POLICY_REASONS.some((r) => r === reason);
}
//#endregion
export { CLOSE_REASONS, DISMISS_REASONS, OVERLAY_DRIVERS, OVERLAY_KINDS, OVERLAY_LAYERS, OVERLAY_STATUSES, OVERLAY_SURFACES, POLICY_REASONS, isPolicyReason };
