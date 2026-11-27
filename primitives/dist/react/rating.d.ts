import { RatingFill } from "../core/rating.js";
import { PartProps } from "./componentProps.js";
import { ChangeEventDetails } from "./eventDetails.js";
import * as React from "react";
//#region src/react/rating.d.ts
/** Why a rating changed: a press (or Space) on an item, or a key that steps the value. */
export type RatingChangeReason = "item-press" | "keyboard";
/** What `onValueChange` gets as its second argument; `cancel()` refuses the change. */
export type RatingChangeEventDetails = ChangeEventDetails<RatingChangeReason>;
/** The default accessible name of the item standing for `value`: "1 star", "2.5 stars". English; pass `getItemLabel` to translate. */
export declare function defaultRatingItemLabel(value: number): string;
export interface RatingRootState {
  /** The chosen value (0 when nothing is rated). */
  value: number;
  /** Whether the user cannot change the value. */
  disabled: boolean;
  /** Whether the value is shown but cannot be changed. */
  readOnly: boolean;
  /** Whether a pointer over an item is previewing a value. */
  hovering: boolean;
}
export interface RatingRootProps extends Omit<PartProps<"div", RatingRootState>, "defaultValue" | "onChange"> {
  /** The chosen value (controlled); 0 means not rated. Snapped to the step and kept inside `[0, max]`. */
  value?: number | undefined;
  /** The value at first (uncontrolled). @default 0 */
  defaultValue?: number | undefined;
  /** Called when the user changes the value, with the new value and the change details (`details.cancel()` vetoes). */
  onValueChange?: ((value: number, eventDetails: RatingChangeEventDetails) => void) | undefined;
  /** The number of items, and the largest value. @default 5 */
  max?: number | undefined;
  /** Whether half values (2.5) can be chosen. @default false */
  allowHalf?: boolean | undefined;
  /** Whether a press on the chosen value clears the rating to 0. @default false */
  clearable?: boolean | undefined;
  /** Whether the value is shown, focusable and named, but cannot be changed. @default false */
  readOnly?: boolean | undefined;
  /** Whether the rating ignores the user and leaves the tab order. @default false */
  disabled?: boolean | undefined;
  /** The form field name: a hidden input submits the value under it. */
  name?: string | undefined;
  /** The `form` the hidden input belongs to. */
  form?: string | undefined;
  /** The accessible name of the item standing for a value. @default `defaultRatingItemLabel` ("3 stars") */
  getItemLabel?: ((value: number) => string) | undefined;
}
/** A row of items that chooses a value from 0 to `max`. Renders a `<div role="radiogroup">`. */
export declare function RatingRoot(props: RatingRoot.Props): React.ReactElement;
export declare namespace RatingRoot {
  type Props = RatingRootProps;
  type State = RatingRootState;
  type ChangeEventReason = RatingChangeReason;
  type ChangeEventDetails = RatingChangeEventDetails;
}
export interface RatingItemState {
  /** The value this item stands for (1-based). */
  index: number;
  /** Whether this item is the checked radio (the one the value ends in). */
  checked: boolean;
  /** How full the item is drawn for the shown value (the preview while hovering). */
  fill: RatingFill;
  /** Whether the pointer's preview reaches this item. */
  highlighted: boolean;
  /** Whether the rating ignores user interaction. */
  disabled: boolean;
  /** Whether the user cannot change the rating. */
  readOnly: boolean;
}
export interface RatingItemProps extends PartProps<"span", RatingItemState> {
  /** The value this item stands for, 1 to the root's `max`. */
  index: number;
}
/** One item (star) of a rating: a radio standing for the value `index`. Renders a `<span role="radio">`. */
export declare function RatingItem(props: RatingItem.Props): React.ReactElement;
export declare namespace RatingItem {
  type Props = RatingItemProps;
  type State = RatingItemState;
}
//#endregion