//#region src/core/contract.d.ts
/**
 * Every `data-*` attribute a Kitora primitive may write. Boolean states are present-or-absent
 * (`data-open=""`); the others carry a value (`data-side="top"`, `data-orientation="vertical"`).
 * `data-readonly` / `data-required` sit on form controls (switch, checkbox, radio group), `data-pressed` on a pressed
 * toggle and `data-multiple` on a toggle group that allows several pressed items.
 * `data-progressing` / `data-complete` (with `data-indeterminate`) are a progress bar's status.
 * `data-anchor-hidden` sits on a positioner while its anchor is clipped out of view.
 * `data-valid` / `data-invalid` (one of them, none while the field is not validated), `data-touched`, `data-dirty`, `data-filled`
 * and `data-focused` are a Field's state, written by every Field part and by every form control inside a `Field.Root`; they are
 * styled with Tailwind's own `data-invalid:` variants (no `STATE_VARIANTS` entry: a custom variant would change the specificity
 * of the `data-invalid:` classes the form kit already uses). `data-parent` marks the parent checkbox of a `CheckboxGroup`.
 * `data-activation-direction` says which way a tab selection moved (`left`, `right`, `up`, `down`, `none`) or, on a popup `Viewport`, where
 * the popup was activated from (`right down`, `left `, ` up`: the horizontal then the vertical word of the move from the previous trigger),
 * and `data-hidden` marks a tab panel that is not shown.
 * `data-current` / `data-previous` mark the containers of a popup `Viewport` (the content now, and the content leaving while it animates),
 * `data-transitioning` the viewport while the two are shown, and `data-instant` a popup whose animations should be skipped (`delay`, `dismiss`, `click`, `focus`, `group`).
 * `data-starting-style` / `data-ending-style` mark the first and last frame of an enter or exit
 * transition (presence); `data-popup-open` sits on a trigger while its popup is open.
 * `data-modal` sits on a menubar that blocks the page behind an open menu, `data-has-submenu-open` on one with a menu open, and `data-focusable`
 * on a toolbar button or input that stays focusable while disabled.
 * `data-placeholder` sits on a select's trigger and value while nothing is chosen, and a select's scroll arrow writes `data-direction`
 * (`up` or `down`) and `data-visible` while it can scroll that way. `data-nested` sits on the root of a navigation menu that is inside the
 * content of another one.
 * A combobox's input, input group and trigger write `data-popup-side` (the side of the anchor the popup is on, while it is mounted) and `data-list-empty` while the list has
 * no items; its popup, positioner and list write `data-empty` in the same case.
 * `data-inactive` is the other half of `data-active` on a `Drawer.Indent` and `Drawer.IndentBackground` (no drawer is open),
 * `data-expanded` sits on a drawer popup at its full snap point, `data-nested-drawer-open` on one with a drawer open in it and
 * `data-nested-drawer-swiping` while that nested drawer is being swiped, and `data-swipe-dismiss` on a drawer popup and backdrop whose release
 * decided to dismiss.
 * A toast writes `data-expanded` (the viewport, its toasts and their content while the stack is laid out in full), `data-limited` (a toast closed to
 * make room for newer ones), `data-type` (the toast's type) and `data-behind` (a toast content that is not the frontmost); its swipe writes
 * `data-swiping` and `data-swipe-direction`.
 */
export declare const STATE_ATTRIBUTES: readonly ["data-open", "data-closed", "data-checked", "data-unchecked", "data-indeterminate", "data-progressing", "data-complete", "data-disabled", "data-readonly", "data-required", "data-pressed", "data-multiple", "data-highlighted", "data-selected", "data-active", "data-orientation", "data-side", "data-align", "data-anchor-hidden", "data-starting-style", "data-ending-style", "data-popup-open", "data-swipe-direction", "data-swiping", "data-panel-open", "data-index", "data-dragging", "data-scrolling", "data-hovering", "data-has-overflow-x", "data-has-overflow-y", "data-overflow-x-start", "data-overflow-x-end", "data-overflow-y-start", "data-overflow-y-end", "data-activation-direction", "data-hidden", "data-valid", "data-invalid", "data-touched", "data-dirty", "data-filled", "data-focused", "data-parent", "data-current", "data-previous", "data-transitioning", "data-instant", "data-modal", "data-focusable", "data-has-submenu-open", "data-placeholder", "data-direction", "data-visible", "data-nested", "data-inactive", "data-expanded", "data-nested-drawer-open", "data-nested-drawer-swiping", "data-swipe-dismiss", "data-popup-side", "data-list-empty", "data-empty", "data-limited", "data-type", "data-behind"];
/** One state attribute name from the contract. */
export type StateAttribute = (typeof STATE_ATTRIBUTES)[number];
/**
 * The Tailwind custom variants `@kitora/primitives/styles.css` defines (written `data-open:` before a utility). Each
 * matches the attribute of the same name when present and not `"false"`, except `data-horizontal` / `data-vertical`,
 * which match `data-orientation`. They match Kitora's own attributes only, never Radix's `data-state`.
 * Tailwind's own `data-[side=top]:` arbitrary variants cover the valued attributes, so they need none.
 */
export declare const STATE_VARIANTS: readonly ["data-open", "data-closed", "data-checked", "data-unchecked", "data-selected", "data-disabled", "data-active", "data-horizontal", "data-vertical"];
/** One Tailwind variant name `styles.css` defines. */
export type StateVariant = (typeof STATE_VARIANTS)[number];
/**
 * CSS custom properties a Kitora primitive writes on its elements for styles to read: the anchored
 * popup's room and anchor size (`--available-height` caps a long menu), the transform origin facing the
 * anchor (scale-in animations grow from it), a disclosure panel's measured height (the accordion and
 * collapsible keyframes animate to it), a drawer's live swipe offset, snap point, swipe progress, height and the number of drawers open in it, and the active tab's position
 * inside its tab list (`--active-tab-left`, `-right`, `-top`, `-bottom`, `-width`, `-height`), and the size a popup `Viewport` animates:
 * `--popup-width` / `--popup-height` on the popup (and, frozen, on the leaving content's container) and `--positioner-width` /
 * `--positioner-height` on the positioner, and a toast's `--toast-index`, `--toast-offset-y`, `--toast-height`, `--toast-swipe-movement-x`, `--toast-swipe-movement-y`
 * (on the toast) and `--toast-frontmost-height` (on the viewport).
 */
export declare const CSS_VARIABLES: readonly ["--available-height", "--available-width", "--anchor-width", "--anchor-height", "--transform-origin", "--accordion-panel-height", "--collapsible-panel-height", "--drawer-swipe-movement-x", "--drawer-swipe-movement-y", "--drawer-snap-point-offset", "--drawer-swipe-progress", "--drawer-swipe-strength", "--drawer-height", "--drawer-frontmost-height", "--nested-drawers", "--scroll-area-corner-height", "--scroll-area-corner-width", "--scroll-area-thumb-height", "--scroll-area-thumb-width", "--scroll-area-overflow-x-start", "--scroll-area-overflow-x-end", "--scroll-area-overflow-y-start", "--scroll-area-overflow-y-end", "--active-tab-left", "--active-tab-right", "--active-tab-top", "--active-tab-bottom", "--active-tab-width", "--active-tab-height", "--popup-width", "--popup-height", "--positioner-width", "--positioner-height", "--toast-index", "--toast-offset-y", "--toast-height", "--toast-swipe-movement-x", "--toast-swipe-movement-y", "--toast-frontmost-height"];
/** One CSS variable name from the contract. */
export type CssVariable = (typeof CSS_VARIABLES)[number];
//#endregion