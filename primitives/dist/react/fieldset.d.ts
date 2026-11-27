import { PartProps } from "./componentProps.js";
import * as React from "react";
//#region src/react/fieldset.d.ts
export interface FieldsetRootState {
  /** Whether the fieldset ignores user interaction. */
  disabled: boolean;
}
export interface FieldsetRootProps extends PartProps<"fieldset", FieldsetRootState> {
  /** Whether the fieldset, and every Field inside it, ignores user interaction. @default false */
  disabled?: boolean | undefined;
}
/** Groups a shared legend with related controls. Renders a `<fieldset>`. */
export declare function FieldsetRoot(props: FieldsetRootProps): React.ReactElement;
export declare namespace FieldsetRoot {
  var displayName: string;
}
export declare namespace FieldsetRoot {
  type State = FieldsetRootState;
  type Props = FieldsetRootProps;
}
export type FieldsetLegendState = FieldsetRootState;
/** The legend's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface FieldsetLegendProps extends PartProps<"div", FieldsetLegendState> {}
/** An accessible label that is automatically associated with the fieldset. Renders a `<div>`. */
export declare function FieldsetLegend(props: FieldsetLegendProps): React.ReactElement;
export declare namespace FieldsetLegend {
  var displayName: string;
}
export declare namespace FieldsetLegend {
  type State = FieldsetLegendState;
  type Props = FieldsetLegendProps;
}
//#endregion