//#region src/core/open-change.d.ts
/** Every reason an open change carries. */
export declare const OPEN_CHANGE_REASONS: readonly ["trigger-press", "trigger-hover", "trigger-focus", "outside-press", "escape-key", "close-press", "focus-out", "imperative-action", "disabled", "swipe", "close-watcher", "item-press", "list-navigation", "sibling-open", "cancel-open", "input-press", "input-change", "input-clear", "clear-press", "chip-remove-press", "link-press", "none"];
/** Why a popup opened or closed: one of `OPEN_CHANGE_REASONS`, passed to `onOpenChange`. */
export type OpenChangeReason = (typeof OPEN_CHANGE_REASONS)[number];
/** The reasons only a menu emits: an item pressed, an arrow key on a trigger, a sibling submenu opening, a press-and-drag let go outside. */
type MenuOnlyReason = "item-press" | "list-navigation" | "sibling-open" | "cancel-open";
/** The reason only a navigation menu emits: a link pressed with `closeOnClick`. */
type NavigationOnlyReason = "link-press";
/** What a dialog, alert dialog or drawer emits: no hover, focus-open, disabled or menu reasons. */
export type DialogChangeReason = Exclude<OpenChangeReason, "trigger-hover" | "trigger-focus" | "disabled" | MenuOnlyReason | NavigationOnlyReason | NotComboboxReason>;
/** What a popover, tooltip or preview card emits: no swipe, no close watcher and no menu reasons. */
export type PopupChangeReason = Exclude<OpenChangeReason, "swipe" | "close-watcher" | MenuOnlyReason | NavigationOnlyReason | NotComboboxReason>;
/** What a menu (and a context menu, and a submenu) emits: the popup reasons without a Close part, plus its own. */
export type MenuChangeReason = Exclude<OpenChangeReason, "swipe" | "close-watcher" | "close-press" | NavigationOnlyReason | NotComboboxReason>;
/**
 * What a navigation menu emits (Base UI's `NavigationMenuRoot.ChangeEventReason`): a trigger pressed or hovered, an outside press, an arrow key
 * on a trigger, focus leaving, Escape, a link pressed (`closeOnClick`), or `none` (a close the host asked for).
 */
export type NavigationMenuChangeReason = Extract<OpenChangeReason, "trigger-press" | "trigger-hover" | "outside-press" | "list-navigation" | "focus-out" | "escape-key" | "link-press" | "none">;
/**
 * What a select emits besides the one reason only it has, `"window-resize"` (the viewport changed while its popup was laid over the trigger; the type is
 * `SelectChangeReason` in the react layer, which owns the part): a press or Escape, an item pressed, an arrow key on its trigger, a press-drag let go outside,
 * focus leaving. No hover, no Close part, no sibling menus.
 */
export type SelectCoreChangeReason = Exclude<OpenChangeReason, "swipe" | "close-watcher" | "close-press" | "trigger-hover" | "trigger-focus" | "sibling-open" | NavigationOnlyReason | NotComboboxReason>;
/** The reasons only a combobox or autocomplete emits: the text input pressed, typed in or emptied, the clear button, a chip's remove button. */
type ComboboxOnlyReason = "input-press" | "input-change" | "input-clear" | "clear-press" | "chip-remove-press";
/** What a popup, menu or select never emits: the combobox's own reasons. */
type NotComboboxReason = ComboboxOnlyReason;
/**
 * What a combobox and an autocomplete emit (Base UI 1.4.1's `AriaCombobox.ChangeEventReason` and the reasons its input and trigger use): a press or Escape,
 * an item pressed, an arrow key, focus leaving, the Close part, the text input pressed, typed in or emptied, the clear button and a chip's remove button.
 * No hover, no focus-open, no sibling menus.
 */
export type ComboboxCoreChangeReason = Exclude<OpenChangeReason, "swipe" | "close-watcher" | "trigger-hover" | "trigger-focus" | "sibling-open" | NavigationOnlyReason>;
/** The values `data-instant` takes: which kind of change must skip its transition. */
export declare const INSTANT_TYPES: readonly ["delay", "focus", "dismiss", "click", "trigger-change", "tracking-cursor"];
/** One of `INSTANT_TYPES`: the kind of change whose transition is skipped. */
export type InstantType = (typeof INSTANT_TYPES)[number];
/**
 * How a layer was opened or closed, for focus decisions: a touch-opened popup focuses the popup itself (no virtual
 * keyboard). Base UI's `''` ("nobody pressed": a controlled prop, `defaultOpen`) is `OpenMethod | ""` where it applies.
 */
export type OpenMethod = "mouse" | "touch" | "pen" | "keyboard";
/** The open method of a trigger activation: a pointer's type, else the keyboard when the click carries no pointer (`detail` 0). */
export declare function openMethodOf(pointerType: string | undefined, clickDetail: number): OpenMethod;
/** The popup families that share the open-change machinery. */
export type PopupKind = "popover" | "tooltip" | "preview-card" | "menu" | "select" | "navigation-menu" | "combobox";
/**
 * The transition a change skips, as Base UI sets `data-instant`: a keyboard click (Enter or Space on a trigger,
 * a press with `detail === 0`) is `click`; a popover closed by Escape or by nothing in particular, and a tooltip
 * closed by a press or Escape, is `dismiss`; focus leaving a popover and focus opening a tooltip are `focus`. A menu
 * is the popover's rule without the focus case: a keyboard click (on the trigger or an item) is `click`, Escape or
 * nothing in particular is `dismiss`. Anything else keeps its animation (`undefined`).
 */
export declare function instantTypeFor(kind: PopupKind, reason: OpenChangeReason | null, open: boolean, keyboardClick: boolean): InstantType | undefined;
/**
 * A click on a trigger within this long (ms) of the popup opening by hover keeps it open instead of closing it: the click is the user
 * confirming what the pointer just opened (Base UI's patient click, `PATIENT_CLICK_THRESHOLD`). A later click closes it, as it would a click-opened popup.
 */
export declare const PATIENT_CLICK_THRESHOLD_MS = 500;
//#endregion
export {};