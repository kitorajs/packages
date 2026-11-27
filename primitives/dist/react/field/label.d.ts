import { PartProps } from "../componentProps.js";
import { FieldRootState } from "./context.js";
import * as React from "react";
//#region src/react/field/label.d.ts
export type FieldLabelState = FieldRootState;
export interface FieldLabelProps extends PartProps<"label", FieldLabelState> {
  /** Whether the rendered element is a native `<label>`. Set it false when `render` gives another element. @default true */
  nativeLabel?: boolean | undefined;
}
/** An accessible label that is automatically associated with the field control. Renders a `<label>`. */
export declare function FieldLabel(props: FieldLabelProps): React.ReactElement;
export declare namespace FieldLabel {
  var displayName: string;
}
export declare namespace FieldLabel {
  type State = FieldLabelState;
  type Props = FieldLabelProps;
}
//#endregion