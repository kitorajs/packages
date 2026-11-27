import { FormEventOf, FormEventType, SubmitStatus, Unsubscribe } from "../core/types.js";
import { FieldPath, FieldValue } from "../core/paths.js";
import { FormStore, ScopeStatus } from "../core/store.js";
import "../core/index.js";
//#region src/react/observe.d.ts
/** The part of a store an event subscriber needs (any `FormStore<T, TOut, TResult>` fits). */
export type EventSource = Pick<FormStore<object>, "onEvent">;
/** The part of a store a snapshot reader needs. */
export type SnapshotSource = Pick<FormStore<object>, "onEvent" | "subscribe">;
/**
 * Subscribe to typed form events: `useFormEvent(form, "change", (e) => log(e.origin))`,
 * or without the store inside `<Form>`. Several types: `["change", "reset"]`.
 *
 * Invariant: subscribes once per store (StrictMode included) and unsubscribes on
 * unmount; the latest `handler` is always called (kept in a ref), so an inline
 * closure neither goes stale nor resubscribes on every render.
 */
export declare function useFormEvent<K extends FormEventType>(store: EventSource, type: K | readonly K[], handler: (e: FormEventOf<K>) => void): void;
export declare function useFormEvent<K extends FormEventType>(type: K | readonly K[], handler: (e: FormEventOf<K>) => void): void;
/**
 * Select a derived snapshot of the form: `useFormSnapshot(form, (f) => f.serialize({ redact: true }), deepEqual)`.
 * The result is cached by `isEqual`, so an object selector neither tears nor
 * loops. With `paths`, it re-runs only when one of those paths changes (a spy
 * on the selector proves keystrokes elsewhere do not run it); without, on
 * form-level aggregate events.
 */
export declare function useFormSnapshot<S extends SnapshotSource, R>(store: S, selector: (store: S) => R, isEqual?: (a: R, b: R) => boolean, opts?: {
  paths?: readonly string[];
}): R;
/** One value of a store, typed: `useFormValue(form, "total")` → `FieldValue<T, "total">`. Re-renders only when that path changes. */
export declare function useFormValue<T extends object, O, R, P extends FieldPath<T>>(store: FormStore<T, O, R>, path: P): FieldValue<T, P>;
/** Common form-level aggregates (see {@link useFormMeta}). */
export interface FormMeta {
  valid: boolean;
  dirty: boolean;
  submitting: boolean;
  status: SubmitStatus;
}
type MetaSource = Pick<FormStore<object>, "onEvent" | "subscribe" | "getIssues" | "isDirty" | "getStatus">;
/** `{ valid, dirty, submitting, status }`, shallow-equal, so it re-renders only when one of them flips. */
export declare function useFormMeta(store?: MetaSource): FormMeta;
type ScopeSource = Pick<FormStore<object>, "onEvent" | "subscribe" | "scopeStatus">;
/**
 * Per-scope rollup: `useScopeStatus(form, "integrations.0")` →
 * `{ filled, total, required, requiredFilled, valid, dirty, complete }` over the
 * scope's ACTIVE fields. Self-cleaning subscription; re-renders only when the
 * rollup changes.
 */
export declare function useScopeStatus(store: ScopeSource, scope: string): ScopeStatus;
export declare function useScopeStatus(scope: string): ScopeStatus;
/** A host document a form mirrors (see {@link bindExternal}). */
export interface ExternalSource<T> {
  get(): T;
  set(value: T): void;
  /** Call `cb` whenever the host value changes; return the unsubscribe. */
  subscribe(cb: () => void): Unsubscribe;
}
/**
 * Bind a form to a host-owned value (as in the
 * editor-embedded demo). Host changes apply with origin `"external"` and
 * are never written back (no echo loop); only USER edits call `set`. Host-owned
 * undo just pushes a new value in. Returns the unbind function.
 */
export declare function bindExternal<T extends object, O, R>(store: FormStore<T, O, R>, source: ExternalSource<T>): Unsubscribe;
//#endregion
export {};