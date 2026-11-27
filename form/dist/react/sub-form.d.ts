import { FieldPath } from "../core/paths.js";
import { FormStore } from "../core/store.js";
import { SubFormValues, SubFormWrite } from "../core/sub-form.js";
import "../core/index.js";
import { UseFormConfig } from "./hooks.js";
//#region src/react/sub-form.d.ts
/** Options of {@link useSubForm}: the scratch store's config plus the parent slice it edits. */
export interface UseSubFormOptions<T extends object, P extends FieldPath<T>> extends Omit<UseFormConfig<SubFormValues<T, P>>, "defaultValues"> {
  /** The parent path this sub-form edits; its value seeds the scratch store. */
  scope: P;
  /** Starting values when the parent has nothing at `scope` yet. */
  empty: SubFormValues<T, P>;
  /** Extra parent writes applied in the same commit (`[{ path: "setupConfirmed", value: true }]`). */
  set?: (values: SubFormValues<T, P>) => readonly SubFormWrite<T>[];
}
/** What {@link useSubForm} returns: the scratch store and the write-back. */
export interface SubFormApi<C extends object> {
  /** The scratch store: pass it to `<Form form>` inside the modal. */
  form: FormStore<C>;
  /** Write the values into the parent (one undo step, one event). Use as the inner `<Form onSubmit>`. */
  commit: (values: C) => void;
}
/** A scratch sub-form over `parent` at `opts.scope`; `commit` writes it back atomically. */
export declare function useSubForm<T extends object, P extends FieldPath<T>>(parent: FormStore<T>, opts: UseSubFormOptions<T, P>): SubFormApi<SubFormValues<T, P>>;
//#endregion