import { Cond, DeriveSpec, Expr, FieldHelp, FormDef, Json, JsonObject, OnStale, OptionItem, OptionsSource, Validator, WhenDisabled, WhenHidden } from "../core/model/types.js";
import { SaveState } from "../core/autosave.js";
import { ChangeOrigin, EmptyPolicy, FormLoader, Issue, Sensitivity } from "../core/types.js";
import { FieldPath, FieldValue } from "../core/paths.js";
import { NodeEntry } from "../core/model/jsx.js";
import { CreateFormStoreConfig, FormStore } from "../core/store.js";
import { FormState } from "../core/form-state.js";
import "../core/index.js";
import { FocusRegion, useFormStore } from "./context.js";
import { ReactNode, useEffect } from "react";
//#region src/react/hooks.d.ts
/**
 * `useForm` config: the store config plus optional host control.
 * - `value` — a host-owned value; whenever its identity changes it is applied
 *   with origin `"external"` (identity, not deep compare)
 * - `onChange(next, { origin })` — called after USER edits only, so writing
 *   `next` back into `value` does not echo
 */
export interface UseFormConfig<T extends object, TOut = T, TResult = unknown> extends CreateFormStoreConfig<T, TOut> {
  value?: T;
  onChange?: (next: T, info: {
    origin: ChangeOrigin;
  }) => void;
  /**
   * The FormState a server action returned (`useActionState`). At
   * mount (a server-rendered page after a no-JS post) its values become the
   * current values and its outcome is restored; later states answer this form's
   * own `<Form action>` submit, or are merged in place when none is waiting.
   */
  serverState?: FormState<TResult>;
  /**
   * Server data the form edits. `defaultValues` are used until it is
   * defined; whenever it changes (identity by default) the form
   * rebases onto it: it becomes the clean baseline. Use for a record from a
   * query cache. Distinct from `value`, which is a host-owned live value.
   */
  values?: T;
  /** How `values` changes are detected: `"identity"` (default) or `"deep"` (content compare, for callers that rebuild an equal object every render). */
  valuesCompare?: ValuesCompare;
  /** On a `values` refresh, keep every field the user already edited (and its dirty state) instead of overwriting it. */
  keepDirtyOnRefresh?: boolean;
  /** Load the record asynchronously; the form is `loading` (`getLoadState()`) until it resolves. */
  load?: FormLoader<T>;
  /** Reload whenever this changes (the record id); the previous load is aborted. */
  loadKey?: unknown;
}
/** `values` change detection; canonical list. */
export declare const VALUES_COMPARE: readonly ["identity", "deep"];
/** One of {@link VALUES_COMPARE}: how changes of the `values` config are detected. */
export type ValuesCompare = (typeof VALUES_COMPARE)[number];
/** Create a form store once and keep it stable across renders; optionally controlled by a host (`value` / `onChange`). */
export declare function useForm<T extends object, TOut = T, TResult = unknown>(config: UseFormConfig<T, TOut, TResult>): FormStore<T, TOut, TResult>;
/** What `useField` returns: one field's live state and the handlers that change it. */
export interface FieldApi<V = unknown> {
  name: string;
  /** DOM id for this field's control, unique per <Form>. Use for `id`, `htmlFor` and describedby ids — never the bare name. */
  id: string;
  value: V;
  error?: string;
  warning?: string;
  touched: boolean;
  dirty: boolean;
  validating: boolean;
  /** Model rule state: false while hidden by `visibleIf`/an inactive branch — the field renders nothing. */
  active: boolean;
  /** `required`, or a `requiredIf` that currently holds (drives the asterisk). */
  required: boolean;
  /** Not editable and not sent (`disabledIf`). */
  disabled: boolean;
  /** Shown, not editable, still sent (`readOnlyIf`, or a mirror whose `when` holds). */
  readOnly: boolean;
  /** Static or computed options from the model, when the field has them. */
  options?: readonly OptionItem[];
  /** Gap H — what an empty value inherits (the field's `inherit` chain); absent when nothing is inherited. */
  inherited?: unknown;
  /**
   * Inside a table-layout repeater cell: ids for the control's `aria-labelledby`
   * (column header + row label). Undefined elsewhere — the field's
   * own `<label>` names it.
   */
  labelledBy?: string;
  setValue: (value: V) => void;
  /**
   * True while a user edit waits on an async `confirm` gate or an async view `set`
   * (a check against a server, a modal): the control should look busy, and further
   * edits are ignored until it settles (a second click would start a second gate).
   */
  confirming: boolean;
  onBlur: () => void;
  /** Spread on the control's `onFocus`: emits the `focus` event. */
  onFocus: () => void;
}
/** Node type registered by a plain `useField` binding that names no widget type. */
export declare const CUSTOM_FIELD_TYPE = "custom";
/**
 * Options for {@link useField}. The first three map onto the core `FieldMeta`;
 * the rest describe the field's node in the form's model, so a JSX
 * form and a `defineForm` definition produce the same model.
 */
/**
 * G1 — a gate on USER changes: return true to apply `next`, false to drop it,
 * or a promise (a confirm dialog) that decides later. Programmatic, external
 * and model writes (`setValue` from code, `rebase`, effects) never pass
 * through it, and the value is not written (nor autosaved) until it resolves true.
 */
export type ConfirmChange = (next: unknown, prev: unknown) => boolean | Promise<boolean>;
/** What a view's `set` resolves to when the change should not happen (a modal it opened was cancelled). */
export declare const VIEW_CANCEL: unique symbol;
/**
 * Gap E — a field-edge lens between the STORED
 * value (the wire shape the store keeps, dirties and serializes) and the value the
 * CONTROL works on. `get(stored)` is what the control shows; `set(control, prev)`
 * is what the store writes for a user edit — or a promise of it (a modal that asks
 * for the value), or {@link VIEW_CANCEL} to write nothing. Examples: a multi-select
 * over a comma-joined string, a radio of booleans, a switch over a non-boolean.
 * Values are `unknown` on purpose: one field's lens is chosen by its caller, and
 * each helper (`views.*` in fields/) narrows at runtime.
 */
export interface FieldView {
  get(stored: unknown): unknown;
  set(control: unknown, prev: unknown): unknown;
}
/** Options of `useField`: how the field registers, validates and treats its value. */
export interface UseFieldOptions {
  /** G1 — confirm-before-change gate on user edits (see {@link ConfirmChange}). */
  confirm?: ConfirmChange;
  sensitive?: Sensitivity;
  emptyPolicy?: EmptyPolicy;
  /** `true`, a message string, or a condition expression (`requiredIf`). Enforced while the field is active. */
  required?: boolean | string | CondObject;
  /**
   * Widget registry key of this field's node ({@link CUSTOM_FIELD_TYPE}).
   * @default "custom"
   */
  type?: string;
  /** Register a display node (read-only rendering of a value) instead of a field. */
  display?: boolean;
  /** Model label: only a string is serializable; a ReactNode label stays presentation-only. */
  label?: ReactNode;
  description?: ReactNode;
  /** The field's help as data (see `FieldHelp`); in the model, so a definition built from JSX keeps it. */
  help?: FieldHelp;
  placeholder?: string;
  requiredMessage?: string;
  default?: Json;
  rules?: Validator[];
  warn?: Validator[];
  visibleIf?: Cond;
  disabledIf?: Cond;
  readOnlyIf?: Cond;
  whenHidden?: WhenHidden;
  derive?: DeriveSpec;
  /** Static options (`label` kept only when it is a string) or a model options source. */
  options?: ReadonlyArray<{
    value: unknown;
    label: ReactNode;
    disabled?: boolean;
  }> | OptionsSource;
  /** Gap H — where an empty value is inherited from: a chain of expressions, the first non-empty wins (`[e.ref("base.label"), e.ctx("global")]`). */
  inherit?: readonly Expr[];
  dependsOn?: string[];
  onStale?: OnStale;
  local?: boolean;
  /** N6 — `"send"` keeps the field in the payload while it is disabled (default `"omit"`). */
  whenDisabled?: WhenDisabled;
  codec?: string;
  /** Gap E — a lens between the stored value and the control's value (see {@link FieldView}). Presentation only: not in the model. */
  view?: FieldView;
  /** Widget presentation props (JSON only), e.g. `{ rows: 4 }`. */
  props?: JsonObject;
  span?: Json;
}
/** A condition given as an expression object (a string `required` is a message, not a condition). */
export type CondObject = Exclude<Cond, string | number | boolean | null>;
/** `useLayoutEffect` in the browser, `useEffect` on the server (no warning, no-op there). */
export declare const useIsoLayoutEffect: typeof useEffect;
/**
 * `false` during the server render and hydration, `true` after (and from the first render of a tree that is not
 * hydrating): gate what needs the DOM at render (a portal host, an editor, a map, a widget script) so the server HTML
 * and the first client render agree.
 */
export declare function useIsClient(): boolean;
/**
 * Register the model node a component contributes and return its
 * registration id (children use it as their parent). `null` registers nothing.
 *
 * Registration runs in a layout effect, so a whole tree registers inside one
 * commit and `<Form>` rebuilds the model once, before paint. A changed entry
 * updates in place (its position among siblings is kept). Inside a composite
 * field ({@link ModelSuppressContext}) nothing is registered.
 */
export declare function useModelNode(entry: NodeEntry | null): string;
/** Subscribe to one path's value WITHOUT registering a field (for components that only read). Relative paths (`.x`) resolve against the enclosing scope. */
export declare function useValue<V = unknown>(name: string): V;
/**
 * Bind to one field. Subscribes to ONLY this path (re-renders in isolation),
 * registers it with the store on mount, and contributes its node to the
 * form's model: `visibleIf`, `requiredIf`, `rules` … run in the core.
 * Inside a <When>/<Variant> branch it registers as `conditional` (legacy
 * unmount-clears-value), and the model's `whenHidden` clears it on hide.
 */
export declare function useField<V = unknown>(rawName: string, opts?: UseFieldOptions): FieldApi<V>;
/**
 * Emit `abandon` when the page is hidden or unloaded while the form is dirty
 * and unsubmitted (analytics funnels). Opt-in: mount it once inside
 * `<Form>` (or pass the store).
 */
export declare function useAbandonTracking(store?: Pick<FormStore<object>, "abandon">): void;
/** What `useArrayRow` returns: one array row's current index and helpers keyed by its stable id. */
export interface ArrayRowApi {
  /** Current index of this id in the array (re-resolved reactively). -1 if removed. */
  index: number;
  /** Whether the id still exists in the array. */
  exists: boolean;
  /** Build a child field path for this row by sub-key, e.g. row.field("qty") → "items.2.qty". */
  field: (sub: string) => string;
}
/**
 * Bind to one FieldArray row by its STABLE id (H7 / K2). The store resolves
 * id → current index on every array change, so a row component that only knows
 * its id always points at the right data after move/insert/remove — no index
 * tearing. The array path comes from the enclosing <FieldArray> (or pass it
 * explicitly). Subscribes to the array path; the snapshot is the index (a
 * primitive), so it stays ref-stable for useSyncExternalStore.
 */
export declare function useArrayRow(id: string, path?: string): ArrayRowApi;
/**
 * Subscribe to a form-level aggregate slice (e.g. isValid / status / errorCount)
 * without re-rendering on every keystroke. The selector result is memoized by
 * `isEqual` (default `Object.is`) so object selectors don't tear or loop — pass
 * `shallowEqual` when selecting an object, e.g.
 *   useFormState((f) => ({ valid: f.getIssues().length === 0, submitting: f.getStatus() === "submitting" }), shallowEqual)
 */
export declare function useFormState<S>(selector: (store: ReturnType<typeof useFormStore>) => S, isEqual?: (a: S, b: S) => boolean): S;
/** What `useFormHistory` returns: undo and redo for the form's values, and whether each is possible. */
export interface FormHistoryApi {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}
/** Reactive undo/redo controls. Re-renders on form events so button enablement stays in sync. */
export declare function useFormHistory(): FormHistoryApi;
/**
 * Dirty-guard on navigate (B7). Installs a `beforeunload` prompt while the form
 * is dirty (or while `when` is true) so a tab-close / reload warns about unsaved
 * changes. For in-app TanStack Router navigation, pair with the router's
 * `useBlocker({ condition })` — pass `useNavigationGuard`'s reactive dirtiness.
 */
export declare function useNavigationGuard(opts?: {
  when?: boolean;
}): boolean;
/** Shallow value-equality for object selectors passed to {@link useFormState}. */
export declare function shallowEqual<T extends Record<string, unknown>>(a: T, b: T): boolean;
/** What `useFormErrors` returns: the current issues and helpers to move focus to them. */
export interface FormErrorsApi {
  /** All current issues (post-validation), in document order. */
  issues: Issue[];
  /** Count of current issues. */
  count: number;
  /** Focus (and scroll to) the control bound to `path` in this form. Returns true if found. */
  focus: (path: string) => boolean;
}
/**
 * Reactive form-level error aggregate (A8 — error summary). Re-renders on form
 * events so an <ErrorSummary> or submit-disabled affordance stays in sync.
 */
export declare function useFormErrors(): FormErrorsApi;
/**
 * Is the enclosing form loading its record? `false` outside a form,
 * so a field rendered on its own never shows a skeleton. Re-renders only when
 * the load state flips.
 */
export declare function useFormLoading(): boolean;
/**
 * One field's `touched`, `dirty` and `filled` flags: what the Field primitive (`@kitora/primitives`' `Field.Root`)
 * calls its state, and what the field shell writes as `data-touched`, `data-dirty` and `data-filled`. All `false`
 * outside a `<Form>` or without a path. Re-renders only when one of the three flips.
 */
export declare function useFieldStateFlags(path: string | undefined): {
  touched: boolean;
  dirty: boolean;
  filled: boolean;
};
/**
 * One field's autosave status and a retry, for chrome that shows
 * "Saving…" / "Saved" / "Couldn't save · Retry". Outside a `<Form>`, or for a
 * field that was never saved, the state is `undefined`. Re-renders only when
 * that field's record changes.
 */
export declare function useFieldSave(path: string | undefined): {
  state: SaveState | undefined;
  retry: () => void;
};
/**
 * Register a {@link FocusRegion} with the enclosing `<Form>` for focus-first-error
 * (H17). The region object may change every render: a stable forwarder reads the
 * latest one, so registration happens once per mount. `null` registers nothing.
 */
export declare function useFocusRegion(region: FocusRegion | null): void;
/**
 * Subscribe to a computed key declared outside `T` (`defineForm<T, D>()`),
 * typed by the definition; re-renders when it changes. Read-only: there is no
 * setter for `D`'s paths. Must be inside the `<Form>` whose model is `def`.
 */
export declare function useComputed<T, D extends object, P extends FieldPath<D>>(_def: FormDef<T, D>, path: P): FieldValue<D, P> | undefined;
//#endregion