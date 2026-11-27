import { FieldPath, FieldValue } from "./paths.js";
import { FormStore } from "./store.js";
//#region src/core/sub-form.d.ts
/** One typed parent write: `{ path: "setupConfirmed", value: true }` (the value type follows the path). */
export type SubFormWrite<T> = { [P in FieldPath<T>]: {
  path: P;
  value: FieldValue<T, P>;
}; }[FieldPath<T>];
/** The sub-form's value type: the parent's (non-null) value at `scope`, which must be an object. */
export type SubFormValues<T, P extends FieldPath<T>> = Extract<NonNullable<FieldValue<T, P>>, object>;
/**
 * The scratch store's starting values: the parent's value at `scope` now, or
 * `fallback` when the parent has none there yet (a first-time setup).
 */
export declare function subFormSeed<T extends object, P extends FieldPath<T>>(parent: FormStore<T>, scope: P, fallback: SubFormValues<T, P>): SubFormValues<T, P>;
/**
 * {@link subFormSeed} for a slice addressed at runtime (a repeater row the
 * dialog was opened from, where the path carries a row index the types cannot
 * know): `current` when it is an object, else `fallback`.
 */
export declare function subFormSeedFrom<C extends object>(current: unknown, fallback: C): C;
/**
 * Write a finished sub-form into the parent: the slice at `scope` plus every
 * `also` write, as one user batch (one undo step, one change event).
 */
export declare function commitSubForm<T extends object, P extends FieldPath<T>>(parent: FormStore<T>, scope: P, values: FieldValue<T, P>, also?: readonly SubFormWrite<T>[]): void;
/**
 * The scratch values of a pick sub-form: exactly the picked keys, each typed by
 * the parent's value there. Keys are TOP-LEVEL paths (no dots): the scratch
 * store would read a dotted key as a nested path; {@link assertTopLevel} refuses one.
 */
export type SubFormPick<T, K extends FieldPath<T>> = { [P in K]: FieldValue<T, P>; };
/**
 * The scratch store's starting values for a pick sub-form: each picked key's
 * current parent value, or its `fallback` value when the parent has none there.
 */
export declare function subFormSeedPick<T extends object, K extends FieldPath<T>>(parent: FormStore<T>, keys: readonly K[], fallback: SubFormPick<T, K>): SubFormPick<T, K>;
/**
 * Write a finished pick sub-form into the parent: every picked key the parent
 * holds, plus every `also` write, as ONE user batch (one undo step, one change
 * event listing each written path). A picked key the parent does not hold is
 * skipped, never created.
 */
export declare function commitSubFormPick<T extends object, K extends FieldPath<T>>(parent: FormStore<T>, keys: readonly K[], values: SubFormPick<T, K>, also?: readonly SubFormWrite<T>[]): void;
//#endregion