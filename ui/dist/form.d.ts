import { Form as Form$1 } from "@kitora/primitives/react";
//#region src/form.d.ts
/**
 * A native form with consolidated error handling: it blocks a submit while a `Field` is invalid and focuses the first
 * invalid control, hands the values of every named field to `onFormSubmit`, and shows `errors` (for example from a
 * server) under the matching field. `validationMode` is the fields' default.
 */
declare function Form<FormValues extends Record<string, any> = Record<string, any>>({ className, ...props }: Form$1.Props<FormValues>): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Form };