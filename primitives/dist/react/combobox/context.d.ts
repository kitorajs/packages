import { ComboboxCoreChangeReason } from "../../core/open-change.js";
import "../dismiss-layer.js";
import { PopupChangeEventDetails } from "../popup/root.js";
import { ListHighlightReason } from "../useListboxHighlight.js";
import "react";
//#region src/react/combobox/context.d.ts
/** How the combobox remembers what was chosen: one value, several (chips), or none (an autocomplete: the text is the value). */
export type ComboboxSelectionMode = "single" | "multiple" | "none";
/** Why the open state, the input value or the value of a combobox changed. */
export type ComboboxChangeEventReason = ComboboxCoreChangeReason;
/** What `onOpenChange`, `onInputValueChange` and `onValueChange` get: the reason, the event, `cancel()`. */
export type ComboboxChangeEventDetails = PopupChangeEventDetails<ComboboxCoreChangeReason>;
/** Why the highlighted item changed. */
export type ComboboxHighlightEventReason = ListHighlightReason;
/** What `onItemHighlighted` gets besides the item: the reason, the event behind it (a synthetic one when the code moved it) and the index in the visible list (-1: none). */
export interface ComboboxHighlightEventDetails {
  readonly reason: ComboboxHighlightEventReason;
  readonly event: Event;
  readonly index: number;
}
//#endregion