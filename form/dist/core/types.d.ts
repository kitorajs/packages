import { OptionItem } from "./model/types.js";
import { SaveState } from "./autosave.js";
//#region src/core/types.d.ts
/** Where a value mutation originated. onChange/analytics emit only for 'user'. */
export type ChangeOrigin = "user" | "external" | "programmatic";
/** Field-kind presets over the 4 transport axes. */
export type FieldKind = "input" | "conditional" | "derived" | "passthrough" | "local" | "async-resource";
/**
 * Per-path field state. MUST be referentially stable across reads with no
 * mutation between them (the ref-stability invariant) or `useSyncExternalStore` infinite-loops.
 * The store caches one record per path and only swaps its reference when a
 * member actually changes.
 */
export interface FieldRecord<V = unknown> {
  value: V;
  error?: string;
  warning?: string;
  touched: boolean;
  dirty: boolean;
  validating: boolean;
  registered: boolean;
  kind: FieldKind;
  origin?: ChangeOrigin;
  /**
   * Model rule state (computed in the core from the definition, never
   * from React mounting). Without a model: active, not required, editable.
   * - `active` — false when hidden by its own/an ancestor's `visibleIf` or an inactive variant case
   * - `required` — `required: true` or a `requiredIf` that currently holds
   * - `disabled` — not editable AND not sent (HTML semantics)
   * - `readOnly` — shown, not editable, still sent and validated (also a mirror whose `when` holds)
   */
  active: boolean;
  required: boolean;
  disabled: boolean;
  readOnly: boolean;
  /** Current options when the field's options are static or computed (async ones live in `getResource`). */
  options?: readonly OptionItem[];
  /**
   * Gap H — what this field inherits while its own value is empty: the first non-empty
   * link of its model `inherit` chain, re-evaluated reactively. Absent without a chain,
   * or when nothing is inherited. Never part of the value.
   */
  inherited?: unknown;
  /** Per-field autosave status (absent until the field is first saved; only with `autosave` config). */
  save?: SaveState;
}
/** A change listener with no arguments. */
export type Listener = () => void;
/** Removes the listener it was returned for. */
export type Unsubscribe = () => void;
/** One segment of a parsed path: a key or an array index. */
export type PathSegment = string | number;
/** A validation issue with a normalized (canonical dot-index) path. "" = form-level. */
export interface Issue {
  path: string;
  message: string;
}
/** Result of a validation run: whether it passed and the issues found. */
export interface ValidationResult {
  valid: boolean;
  issues: Issue[];
}
/** When validation fires. `validateOn` = first-surface; `revalidateOn` = after a field is already in error (H1). */
export type Trigger = "change" | "blur" | "submit" | "mount";
/** Classification for fields holding regulated data. Drives redaction. */
export type Sensitivity = "pii" | "pci" | "phi" | true;
/**
 * How an empty value (`""`, `null`/`undefined`, `[]`, `NaN`) serializes (H28):
 * - `keep` (default) — emit as-is
 * - `omit` — drop the key from the payload
 * - `null` — coerce to `null`
 */
export declare const EMPTY_POLICIES: readonly ["keep", "omit", "null", "undefined", "empty-string"];
/**
 * How an EMPTY value (`""`, `null`, `undefined`, `[]` — `isEmptyValue`) of a field
 * leaves the form in `serialize()` / submit (H28), whatever the control stored:
 * - `keep` (default) — as stored
 * - `omit` — key removed (a PATCH then leaves the server's value alone)
 * - `null` — explicit null (a PATCH clears the server's value)
 * - `undefined` — key present with `undefined` (dropped by JSON, kept by an in-process handler)
 * - `empty-string` — `""` (a backend whose column is NOT NULL text)
 */
export type EmptyPolicy = (typeof EMPTY_POLICIES)[number];
/** Per-path registration metadata. Expanded in later phases (parse/format/sensitive/...). */
export interface FieldMeta {
  kind?: FieldKind;
  /** Local/UI-only: validated but never sent (stripped at serialize). */
  local?: boolean;
  /** Regulated data. Value is redacted in `serialize({redact})` + omitted from change events. */
  sensitive?: Sensitivity;
  /** How an empty value serializes (H28). Default `keep`. */
  emptyPolicy?: EmptyPolicy;
  /**
   * Required rule: `true` uses {@link REQUIRED_MESSAGE}, a string is
   * the message. Checked only while the field is registered (mounted), with or
   * without a schema. Empty = `""`, `null`/`undefined`, `[]`, `NaN` or `false`.
   */
  required?: boolean | string;
}
/**
 * English message for a failed `required` rule (the catalog's `required` key; a
 * store with `messages` uses its own locale). Override per field by passing a
 * string as `required`.
 */
export declare const REQUIRED_MESSAGE: string;
/** A server-side validation error (e.g. a 422 response), path in canonical or vendor form. */
export interface ServerIssue {
  path: string;
  message: string;
}
/**
 * Submit lifecycle: `idle → validating → submitting → success | error | conflict`,
 * or `validating → invalid` when client validation blocks ("you have
 * a typo" is not "the server said no"). Canonical list: {@link SUBMIT_STATUSES}.
 */
export declare const SUBMIT_STATUSES: readonly ["idle", "validating", "submitting", "success", "error", "conflict", "invalid"];
/** A submit lifecycle status (see {@link SUBMIT_STATUSES}). */
export type SubmitStatus = (typeof SUBMIT_STATUSES)[number];
/** Statuses during which a submit is in flight (re-entrant submits are ignored, `Form.Submit` is busy). */
export declare const BUSY_STATUSES: ReadonlySet<SubmitStatus>;
/** Options of `reset`: what to keep from the current state. */
export interface ResetOpts {
  /** Keep touched flags (default false → clear). */
  keepTouched?: boolean;
  /** Keep current errors (default false → clear). */
  keepErrors?: boolean;
  /**
   * `reset(data)` only: keep the current dirty baseline instead of making `data`
   * the new clean baseline (default false). Use when the reset values should
   * read as unsaved edits. Named targets (`"defaults"`/`"baseline"`) never move it.
   */
  keepBaseline?: boolean;
}
/** Options of `applyExternal`, the write path for values from outside the form (prefill, host undo, agents). */
export interface ApplyExternalOpts {
  /** Don't emit notifications (host-undo). */
  silent?: boolean;
  /** Preserve fields the user has already edited (default false). Prefill uses true. */
  keepDirty?: boolean;
  /** Change origin to tag the resulting events with. Default `"external"`; AI/voice agents pass `"programmatic"`. */
  origin?: ChangeOrigin;
}
/** State of an async resource (K8): dependent options or a loaded value. */
export interface ResourceState<O = unknown, V = unknown> {
  /** Whether a load is in flight. */
  loading: boolean;
  /** The message of the last failed load. */
  error?: string;
  /** Options the loader returned. */
  options?: O[];
  /** Value the loader returned. */
  value?: V;
}
/** Loads options/value from `parent` (the dep values). `signal` cancels stale runs. */
export type AsyncLoader = (parent: unknown, ctx: {
  signal: AbortSignal;
  query?: string;
}) => Promise<{
  options?: unknown[];
  value?: unknown;
}>;
/**
 * State of loading a record into a form (`useForm({ load })`). Separate
 * from the submit status: a form can be loading while idle, or loaded and
 * submitting. `idle` = nothing loading (never loaded, or cancelled).
 */
export declare const LOAD_STATUSES: readonly ["idle", "loading", "loaded", "error"];
/** Where loading a record into the form stands (see {@link LOAD_STATUSES}). */
export type LoadStatus = (typeof LOAD_STATUSES)[number];
/** {@link LoadStatus} plus the failure of an `error` load (whatever the loader rejected with). */
export interface LoadState {
  /** Where the load stands. */
  status: LoadStatus;
  /** What the loader rejected with, when `status` is `error`. */
  error?: unknown;
}
/** A data loader: gets an AbortSignal (aborted when a newer load starts or the load is cancelled). */
export type FormLoader<T> = (ctx: {
  signal: AbortSignal;
}) => Promise<T>;
/**
 * Why a form is being left (gap F), the `reason` of a `leave` event. Closed set:
 * - `unmount` — `<Form>` unmounted (in-app navigation; React calls it, once even under StrictMode)
 * - `pagehide` — the document is going away; a host that wants a draft on tab close calls `store.leave("pagehide")` itself, the engine never does
 */
export declare const LEAVE_REASONS: readonly ["unmount", "pagehide"];
/** Why a form is being left (see {@link LEAVE_REASONS}). */
export type LeaveReason = (typeof LEAVE_REASONS)[number];
/**
 * Event-bus event kinds: every mutation that can change a
 * form-level aggregate (status, issues, dirtiness) emits one, because the
 * form-level React hooks re-read on events. Canonical list: {@link FORM_EVENT_TYPES}.
 */
export declare const FORM_EVENT_TYPES: readonly ["focus", "blur", "change", "validate", "step", "submit", "abandon", "leave", "status", "reset", "commit", "errors", "error", "load", "work", "context", "messages"];
/** An event-bus event kind (see {@link FORM_EVENT_TYPES}). */
export type FormEventType = (typeof FORM_EVENT_TYPES)[number];
/**
 * Members every event carries. `path` is the field (or scope) concerned;
 * `meta` is the untyped legacy bag kept for one release (the typed members
 * below are the contract — no `e.meta as …` casts needed).
 */
interface FormEventBase {
  path?: string;
  meta?: Record<string, unknown>;
  ts: number;
}
/**
 * An instrumentation event, a discriminated union on `type`.
 * Sensitive values are never included. Shapes:
 * - `change` — a value changed; `origin` says who; `array` for structural array ops
 * - `focus` / `blur` — a field's control gained / lost focus (`path` set)
 * - `validate` — a validation pass settled; `scope` when partial, `valid` its verdict
 * - `status` — submit status changed; `status` is the new one
 * - `step` — a wizard moved from step `from` to step `to`
 * - `submit` — a submit started
 * - `reset` / `commit` — values replaced / the dirty baseline moved
 * (one union member per type, so `Extract<FormEvent, { type: K }>` narrows every K)
 * - `errors` — server errors were set or cleared; `paths` lists them
 * - `error` — a runtime model error (`kind`, `message`, `chain`)
 * - `abandon` — the page was left while dirty and unsubmitted; `lastPath` the last field touched
 * - `leave` — the form is being left (gap F: `<Form>` unmounted, or the host said so); `reason` why, `dirty` whether the values differ from the baseline
 * - `load` — an async load of the form's data changed state; `status` is the new one
 * - `work` — tracked field work (an upload, H29) started or settled at `path`; `pending` is the form-wide count now in flight
 */
export type FormEvent =
/**
 * `paths` is set on the ONE event a batch emits (`batch`, `run`, a sub-form commit) and
 * lists every path the batch wrote, so per-path listeners (autosave) see batched writes;
 * a single write carries `path` instead.
 */
(FormEventBase & {
  type: "change";
  origin: ChangeOrigin;
  array?: boolean;
  paths?: readonly string[];
}) | (FormEventBase & {
  type: "focus";
  path: string;
}) | (FormEventBase & {
  type: "blur";
  path: string;
}) | (FormEventBase & {
  type: "validate";
  scope?: string;
  valid: boolean;
}) | (FormEventBase & {
  type: "status";
  status: SubmitStatus;
}) | (FormEventBase & {
  type: "step";
  from: string;
  to: string;
}) | (FormEventBase & {
  type: "submit";
}) | (FormEventBase & {
  type: "reset";
}) | (FormEventBase & {
  type: "commit";
}) | (FormEventBase & {
  type: "errors";
  paths: string[];
}) | (FormEventBase & {
  type: "error";
  kind: string;
  message: string;
  chain: readonly string[];
}) | (FormEventBase & {
  type: "abandon";
  lastPath?: string;
}) |
/**
 * Gap F — always emitted (dirty or clean, submitted or not), unlike `abandon`. Carries no
 * values: events are instrumentation-safe, so a listener that needs the payload
 * reads `serialize()` from the store itself (`saveOnLeave` does).
 */
(FormEventBase & {
  type: "leave";
  reason: LeaveReason;
  dirty: boolean;
}) | (FormEventBase & {
  type: "load";
  status: LoadStatus;
}) | (FormEventBase & {
  type: "work";
  path: string;
  pending: number;
}) |
/** G2 — the app context changed; `keys` are its changed top-level keys. */
(FormEventBase & {
  type: "context";
  keys: string[];
}) |
/** `setMessages` switched the form's language; `locale` is the new catalog's. Shown issues already carry their new text. */
(FormEventBase & {
  type: "messages";
  locale: string;
});
/** The event of one type, e.g. `FormEventOf<"change">`. */
export type FormEventOf<K extends FormEventType> = Extract<FormEvent, {
  type: K;
}>;
/** `Omit` applied to each member of a union separately (plain `Omit` collapses the union). */
type DistributiveOmit<U, K extends PropertyKey> = U extends unknown ? Omit<U, K> : never;
/** An event as emitted, before the bus stamps `ts`. */
export type FormEventInput = DistributiveOmit<FormEvent, "ts">;
//#endregion
export {};