import { FieldPath, FieldValue } from "../core/paths.js";
import { ArrayElement, FormStore } from "../core/store.js";
import "../core/index.js";
import { FieldArrayApi, FieldArrayProps } from "./field-array.js";
import { FieldApi, UseFormConfig } from "./hooks.js";
import { FormProps } from "./components.js";
import { ReactNode } from "react";
//#region src/react/create-form.d.ts
interface TypedField<T> {
  <P extends FieldPath<T>>(props: {
    name: P;
    children: (f: FieldApi<FieldValue<T, P>>) => ReactNode;
  }): ReactNode;
  Text: (props: {
    name: FieldPath<T>;
    label?: string;
    placeholder?: string;
    type?: string;
  }) => ReactNode;
  Number: (props: {
    name: FieldPath<T>;
    label?: string;
    placeholder?: string;
  }) => ReactNode;
  Display: (props: {
    name: FieldPath<T>;
    label?: string;
  }) => ReactNode;
}
/** FieldArray props with the path typed and render-prop rows typed by the element type at that path. */
type TypedFieldArrayProps<T, P extends FieldPath<T>> = Omit<FieldArrayProps, "name" | "children"> & {
  name: P;
  children: ReactNode | ((api: FieldArrayApi<ArrayElement<FieldValue<T, P>>>) => ReactNode);
};
/**
 * The form API bound to one values type. `TResult` is what the submit handler
 * returns; it is threaded through `useForm` and `Form` so a bound form's result
 * reaches `<Form.Status success>` exactly like plain `<Form>` (the bound `Form`
 * once typed `onSubmit` as returning `void`, which forced authors back to the
 * unbound component — pinned by `__tests__/create-form.test.tsx`).
 */
export interface BoundForm<T extends object, TOut, TResult = unknown> {
  useForm: (config: UseFormConfig<T, TOut, TResult>) => FormStore<T, TOut, TResult>;
  useField: <P extends FieldPath<T>>(name: P) => FieldApi<FieldValue<T, P>>;
  /** The same `<Form>` with its props (`onSubmit`, `action`, `disableWhileSubmitting`…) bound to this form's types. */
  Form: (props: FormProps<T, TOut, TResult>) => ReactNode;
  Field: TypedField<T>;
  FieldArray: <P extends FieldPath<T>>(props: TypedFieldArrayProps<T, P>) => ReactNode;
  When: <P extends FieldPath<T>>(props: {
    path: P;
    is: FieldValue<T, P>;
    children: ReactNode;
  }) => ReactNode;
  Variant: ((props: {
    of: FieldPath<T>;
    children: ReactNode;
  }) => ReactNode) & {
    Case: (props: {
      is: unknown;
      children: ReactNode;
    }) => ReactNode;
  };
}
/** Bind the whole form API to a schema's inferred type `T` (submit payload `TOut`, handler result `TResult`). */
export declare function createForm<T extends object, TOut = T, TResult = unknown>(): BoundForm<T, TOut, TResult>;
//#endregion
export {};