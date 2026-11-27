import * as React from "react";
//#region src/choice-label.d.ts
/** The label / description props every choice control accepts. */
export interface ChoiceLabelProps {
  /** Visible label text rendered in a `<label htmlFor>` next to the control. */
  label?: React.ReactNode;
  /** More about the choice, rendered under the label and announced with the control (`aria-describedby`). */
  description?: React.ReactNode;
  /** Classes for the wrapper `<span>` that holds the control, label and description (only with `label` or `description`). */
  wrapperClassName?: string;
  /** Classes for the rendered `<label>` (only with `label`). */
  labelClassName?: string;
  /** Classes for the description `<span>` (only with `description`). */
  descriptionClassName?: string;
}
/** Which side of the control the label sits on: `end` (after it, the default) or `start` (before it, by flex order). */
export type ChoiceLabelPosition = "start" | "end";
interface ChoiceIds {
  /** The id to put on the control (its hidden input): the caller's, else a generated one when a label needs it. */
  controlId: string | undefined;
  /** The description's id, when there is a description. */
  descriptionId: string | undefined;
  /** The merged `aria-describedby` to pass to the control, or `undefined` to leave the control's own wiring alone. */
  describedBy: string | undefined;
  /** The rendered label's id for the control's `aria-labelledby`, or `undefined` (no label, inside a Field, or the caller's own). */
  labelledBy: string | undefined;
}
/** Ids for a choice control with an optional label and description. */
export declare function useChoiceIds(id: string | undefined, hasLabel: boolean, hasDescription: boolean, ownDescribedBy: string | undefined, ownLabelledBy?: string): ChoiceIds;
interface RenderChoiceLabelArgs extends ChoiceLabelProps {
  /** The `data-slot` prefix (`checkbox`, `switch`, `radio-group-item`): parts are `<slot>-field`, `-label`, `-content`, `-description`. */
  slot: string;
  control: React.ReactNode;
  controlId: string | undefined;
  descriptionId: string | undefined;
  /** The label's id when the control is labelled by it (`useChoiceIds().labelledBy`). */
  labelledBy?: string | undefined;
  labelPosition?: ChoiceLabelPosition;
}
/** The wrapper with the control, its label and its description. */
export declare function renderChoiceLabel(args: RenderChoiceLabelArgs): React.ReactElement;
//#endregion
export {};