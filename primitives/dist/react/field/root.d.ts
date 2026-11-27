import { FieldValidate, FieldValidationMode } from "../../core/field.js";
import { PartProps } from "../componentProps.js";
import { FieldRootState } from "./context.js";
import * as React from "react";
//#region src/react/field/root.d.ts
/** `actionsRef` of a Field root: validate it from code. */
export interface FieldRootActions {
  /** Validate the field now. */
  validate: () => void;
}
export interface FieldRootProps extends Omit<PartProps<"div", FieldRootState>, "name"> {
  /** Whether the component should ignore user interaction. Wins over the control's own `disabled`. @default false */
  disabled?: boolean | undefined;
  /** Identifies the field when a form is submitted. Wins over the control's own `name`. */
  name?: string | undefined;
  /**
   * Custom validation: return a message or an array of messages when the value is invalid, `null` when it is valid.
   * Asynchronous functions are supported, but they do not block a submit in `onSubmit` mode.
   */
  validate?: FieldValidate | undefined;
  /**
   * When the field validates (wins over the Form's): `onSubmit` validates on submit and, after a submit was
   * attempted, on every change; `onBlur` when the control loses focus; `onChange` on every change.
   * @default "onSubmit"
   */
  validationMode?: FieldValidationMode | undefined;
  /** How long to wait between `validate` calls while `validationMode="onChange"`, in milliseconds. @default 0 */
  validationDebounceTime?: number | undefined;
  /** Whether the field is invalid: for state controlled by an external library. */
  invalid?: boolean | undefined;
  /** Whether the value changed from its initial value: for state controlled by an external library. */
  dirty?: boolean | undefined;
  /** Whether the field has been touched: for state controlled by an external library. */
  touched?: boolean | undefined;
  /** A ref to imperative actions (`validate`). */
  actionsRef?: React.Ref<FieldRootActions> | undefined;
}
/** Groups all parts of the field. Renders a `<div>`. */
export declare function FieldRoot(props: FieldRootProps): React.ReactElement;
export declare namespace FieldRoot {
  var displayName: string;
}
export declare namespace FieldRoot {
  type State = FieldRootState;
  type Props = FieldRootProps;
  type Actions = FieldRootActions;
}
//#endregion
export type { FieldRootState };