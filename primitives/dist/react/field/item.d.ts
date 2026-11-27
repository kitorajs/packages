import { PartProps } from "../componentProps.js";
import { FieldRootState } from "./context.js";
import * as React from "react";
//#region src/react/field/item.d.ts
export type FieldItemState = FieldRootState;
export interface FieldItemProps extends PartProps<"div", FieldItemState> {
  /** Whether this item ignores user interaction. @default false */
  disabled?: boolean | undefined;
}
/** Groups individual items in a checkbox group or radio group with a label and description. Renders a `<div>`. */
export declare function FieldItem(props: FieldItemProps): React.ReactElement;
export declare namespace FieldItem {
  var displayName: string;
}
export declare namespace FieldItem {
  type State = FieldItemState;
  type Props = FieldItemProps;
}
//#endregion