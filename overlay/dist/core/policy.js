//#region src/core/policy.ts
/**
* `outside: "when-pristine"` lets an outside press close the entry only while
* no guard reports dirty; when dirty the press is ignored (no confirm), which is
* the right default for forms. `outside: true` on a dirty entry routes
* through the guard instead (dirty → confirm).
*/
const WHEN_PRISTINE = "when-pristine";
/**
* `outside: "resolve"` turns an outside press (or focus leaving an anchored
* entry) into the entry's own decision instead of a dismissal: the stack calls
* the commit the body registered (`useOutsideCommit`), which usually resolves
* with the draft, so "click away saves" (O12). Guards are not asked, because
* resolving is the overlay's decision; busy still refuses it. An entry with
* this policy and no commit registered fails loudly rather than guessing.
*/
const RESOLVE_ON_OUTSIDE = "resolve";
/**
* `escape: "back-first"`: while the body's view stack (`useOverlayNav`) can go
* back, Escape pops one view and the entry stays open; at the first view it
* closes as usual (O9). With no view stack registered it behaves like `true`.
*/
const BACK_FIRST = "back-first";
/**
* Defaults per kind.
* - `dialog`: every gesture except Back (Back for non-route overlays is opt-in).
* - `alertdialog`: no outside press: a blocking decision is never made by a stray click.
* - `popover`: like dialog; light dismiss is what a popover is.
* - `panel`: Escape only (the binding routes Escape to a non-modal panel only while focus is inside it).
*/
const DEFAULT_DISMISS = {
	dialog: {
		escape: true,
		outside: true,
		swipe: true,
		back: false
	},
	alertdialog: {
		escape: true,
		outside: false,
		swipe: true,
		back: false
	},
	popover: {
		escape: true,
		outside: true,
		swipe: true,
		back: false
	},
	panel: {
		escape: true,
		outside: false,
		swipe: false,
		back: false
	}
};
/** Dialogs block the page; popovers and panels do not. */
const DEFAULT_MODAL = {
	dialog: true,
	alertdialog: true,
	popover: false,
	panel: false
};
/**
* The kind's defaults with a caller's partial override on top. Key by key with
* `??` rather than a spread, so an explicit `{ escape: undefined }` (common when
* a preset forwards an optional prop) keeps the default instead of erasing it.
*/
function resolveDismissPolicy(kind, override) {
	const base = DEFAULT_DISMISS[kind];
	return {
		escape: override?.escape ?? base.escape,
		outside: override?.outside ?? base.outside,
		swipe: override?.swipe ?? base.swipe,
		back: override?.back ?? base.back
	};
}
//#endregion
export { BACK_FIRST, DEFAULT_DISMISS, DEFAULT_MODAL, RESOLVE_ON_OUTSIDE, WHEN_PRISTINE, resolveDismissPolicy };
