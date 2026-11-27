import * as React from "react";
//#region src/react/field/labelable.d.ts
/** What a Field shares with its label, control and messages: the control and label ids and the ids that describe the control. */
export interface LabelableContextValue {
  /** The id the label's `htmlFor` points at; `null` when the control is inside its own `<label>`. */
  controlId: string | null | undefined;
  registerControlId: (source: symbol, id: string | null | undefined) => void;
  labelId: string | undefined;
  setLabelId: (id: string | undefined) => void;
  /** The ids of the descriptions and errors that describe the control. */
  messageIds: string[];
  setMessageIds: React.Dispatch<React.SetStateAction<string[]>>;
  /** True while a group (a radio group, a checkbox group) is the control: it has no id a `<label for>` could point at. */
  groupControl: boolean;
  setGroupControl: (groupControl: boolean) => void;
  /** Merges `aria-describedby` (the enclosing fields' messages, then these) into a control's props. */
  getDescriptionProps: (externalProps?: Record<string, unknown>) => Record<string, unknown>;
}
/** The enclosing Field's label and description wiring (inert defaults outside a Field). */
export declare function useLabelableContext(): LabelableContextValue;
export interface UseLabelableIdParameters {
  /** The control's own id; wins over the generated one. */
  id?: string | undefined;
  /** The control sits inside its `<label>` (found through `controlRef`): then the label needs no `htmlFor`. */
  implicit?: boolean | undefined;
  controlRef?: React.RefObject<Element | null> | undefined;
}
/** Register the control's id with the enclosing provider and return the id to put on it. */
export declare function useLabelableId(params?: UseLabelableIdParameters): string | null | undefined;
export interface UseLabelParameters {
  id?: string | undefined;
  /** The control to focus when none is registered. */
  fallbackControlId?: string | undefined;
  /** The label is a native `<label>` (it points at the control with `htmlFor`). @default false */
  native?: boolean | undefined;
  setLabelId?: ((id: string | undefined) => void) | undefined;
  /** Focus the control yourself (a slider focuses its one thumb). */
  focusControl?: ((event: React.MouseEvent<HTMLElement>, controlId: string | null | undefined) => void) | undefined;
  /** Focus the group's first enabled item (a native label of a group control presses through to it). */
  focusGroup?: (() => void) | undefined;
}
/** The props of a label: its registered id, `htmlFor` (native), and a press that focuses the control (not native). */
export declare function useLabel(params?: UseLabelParameters): Record<string, unknown>;
//#endregion