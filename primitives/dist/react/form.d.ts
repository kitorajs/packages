import { FieldValidationMode, FormErrors } from "../core/field.js";
import { PartProps } from "./componentProps.js";
import { GenericEventDetails } from "./eventDetails.js";
import * as React from "react";
//#region src/react/form.d.ts
/** Why the form submitted; always `none`. */
export type FormSubmitEventReason = "none";
/** What `onFormSubmit` hears: the submit event. */
export type FormSubmitEventDetails = GenericEventDetails<FormSubmitEventReason>;
/** When fields validate: `onSubmit`, `onBlur` or `onChange`. */
export type FormValidationMode = FieldValidationMode;
/** `actionsRef` of a form: validate its fields from code. */
export interface FormActions {
  /** Validate every field, or the one named. */
  validate: (fieldName?: string | undefined) => void;
}
/** The form's state; it has none. */
export interface FormState {}
export interface FormProps<FormValues extends Record<string, any> = Record<string, any>> extends Omit<PartProps<"form", FormState>, "onSubmit"> {
  /** When fields validate (a Field's own `validationMode` wins). @default "onSubmit" */
  validationMode?: FieldValidationMode | undefined;
  /** Errors from outside, typically a server after submit: keys are Field names, values the message(s). */
  errors?: FormErrors | undefined;
  /** Called with the named Fields' values when the form submits and every Field is valid; the native submit is prevented. */
  onFormSubmit?: ((formValues: FormValues, eventDetails: FormSubmitEventDetails) => void) | undefined;
  /** Called on the native submit event once every Field is valid (before `onFormSubmit`). */
  onSubmit?: React.FormEventHandler<HTMLFormElement> | undefined;
  /** A ref to imperative actions (`validate`). */
  actionsRef?: React.Ref<FormActions> | undefined;
}
/** A native form element with consolidated error handling. Renders a `<form>`. */
export declare function Form<FormValues extends Record<string, any> = Record<string, any>>(componentProps: FormProps<FormValues>): React.ReactElement;
export declare namespace Form {
  var displayName: string;
}
export declare namespace Form {
  type Props<FormValues extends Record<string, any> = Record<string, any>> = FormProps<FormValues>;
  type State = FormState;
  type Actions = FormActions;
  type ValidationMode = FieldValidationMode;
  type SubmitEventReason = FormSubmitEventReason;
  type SubmitEventDetails = FormSubmitEventDetails;
  type Values<FormValues extends Record<string, any> = Record<string, any>> = FormValues;
}
//#endregion