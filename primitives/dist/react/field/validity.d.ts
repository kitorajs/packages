import { FieldValidityData, FieldValidityState } from "../../core/field.js";
import { TransitionStatus } from "../transition-status.js";
import * as React from "react";
//#region src/react/field/validity.d.ts
export interface FieldValidityRenderState extends FieldValidityData {
  /** The `ValidityState` flags (the same object as `state`). */
  validity: FieldValidityState;
  /** `starting` on the first frame the field turns invalid, `ending` while it turns valid again, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface FieldValidityProps {
  /** Renders the message from the field's validity state. */
  children: (state: FieldValidityRenderState) => React.ReactNode;
}
/** Used to display a custom message based on the field's validity. Its child is a function of the validity state. */
export declare function FieldValidity(props: FieldValidityProps): React.ReactElement;
export declare namespace FieldValidity {
  var displayName: string;
}
export declare namespace FieldValidity {
  type State = FieldValidityRenderState;
  type Props = FieldValidityProps;
}
//#endregion