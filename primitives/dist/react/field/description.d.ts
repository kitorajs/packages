import { PartProps } from "../componentProps.js";
import { FieldRootState } from "./context.js";
import * as React from "react";
//#region src/react/field/description.d.ts
export type FieldDescriptionState = FieldRootState;
/** The description's props: a `<p>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface FieldDescriptionProps extends PartProps<"p", FieldDescriptionState> {}
/** A paragraph with additional information about the field. Renders a `<p>`. */
export declare function FieldDescription(props: FieldDescriptionProps): React.ReactElement;
export declare namespace FieldDescription {
  var displayName: string;
}
export declare namespace FieldDescription {
  type State = FieldDescriptionState;
  type Props = FieldDescriptionProps;
}
//#endregion