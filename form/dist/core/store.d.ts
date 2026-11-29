import { Expr, FormDef, Json, JsonObject, Node } from "./model/types.js";
import { AutosaveOptions } from "./autosave.js";
import { ApplyExternalOpts, AsyncLoader, ChangeOrigin, FieldMeta, FieldRecord, FormEvent, FormLoader, Issue, LeaveReason, Listener, LoadState, ResetOpts, ResourceState, Sensitivity, ServerIssue, SubmitStatus, Trigger, Unsubscribe, ValidationResult } from "./types.js";
import { Capabilities, Plugin } from "./plugin.js";
import { FieldPath, FieldValue } from "./paths.js";
import { StandardSchemaV1 } from "./standard-schema.js";
import { TranslateText, Translator } from "./messages.js";
import { SubmitError, SubmitErrorJSON } from "./submit-error.js";
import { ModelRegistry } from "./model/registry.js";
import { ModelLoader } from "./model/runtime.js";
import { ModelScope, NodeEntry } from "./model/jsx.js";
//#region src/core/store.d.ts
/** Options of a store write such as `setValue`. */
export interface SetOpts {
  origin?: ChangeOrigin;
  silent?: boolean;
}
/**
 * Stable identity of one array row. Minted by the store, never
 * reused, kept across move/insert/remove and undo/redo; a plain string at
 * runtime (React keys, DOM ids), branded so an index cannot be passed where an
 * id is meant.
 */
export type RowId = string & {
  readonly __rowId: true;
};
/** One row as {@link ArrayApi.rows} reports it: stable id, current index, current value. */
export interface ArrayRow<Row> {
  id: RowId;
  index: number;
  value: Row;
}
/** A row addressed by its current index or by its stable id (an unknown id is a no-op). */
export type RowTarget = number | RowId;
/**
 * Structural operations on one array path (K3). Every mutation is
 * one undo step, one flush and one change event, and moves field state
 * (errors, touched, registrations) with its row. `Row` is the element type
 * (`FieldValue<T, P>[number]` through `FormStore.array`); untyped callers get
 * `unknown`.
 */
export interface ArrayApi<Row = unknown> {
  rows(): ReadonlyArray<ArrayRow<Row>>;
  /** Append a row; returns its new id. */
  append(value: Row): RowId;
  /** Insert at `index` (clamped to the array); returns the new id. */
  insert(index: number, value: Row): RowId;
  /**
   * Remove a row. Runs the array's remove guards first ({@link FormStore.guardRemove}):
   * a guard can block it (`{ removed: false, reason }`, plus an `error` event of
   * kind {@link REMOVE_BLOCKED_EVENT_KIND}) or do work first (cascade), all as one undo step.
   */
  remove(target: RowTarget): RemoveOutcome;
  move(from: RowTarget, to: number): void;
  swap(a: RowTarget, b: RowTarget): void;
  /** Replace every row in one step; a new row `===` an existing row keeps that row's id. */
  replace(rows: readonly Row[]): void;
  /** Shallow-merge `patch` into one object row (B11 inline edit). */
  update(target: RowTarget, patch: Partial<Row>): void;
  /** Map every row (B11 bulk edit): one undo step, one flush. Row ids are kept. */
  updateAll(fn: (row: Row, index: number) => Row): void;
  idToIndex(id: string): number;
}
/** What {@link ArrayApi.remove} did: removed, or refused with a reason a UI can show. */
export type RemoveOutcome = {
  removed: true;
} | {
  removed: false;
  reason: string;
};
/** The row a remove guard is asked about. */
export interface RemoveRequest {
  /** Canonical path of the array (`nodes`). */
  array: string;
  index: number;
  id: RowId;
  row: unknown;
}
/**
 * A guard's answer: block with a reason, or allow — optionally running
 * `before` (a cascade or nullify) in the SAME batch as the removal, so one
 * undo restores both.
 */
export type RemoveDecision = {
  allow: false;
  reason: string;
} | {
  allow: true;
  before?: () => void;
};
/** Decides whether a row of one array may be removed (referential integrity, "last admin" rules…). */
export type RemoveGuard = (req: RemoveRequest) => RemoveDecision;
/** `kind` of the `error` event emitted when a guard blocks a remove (`message` is the reason, `path` the array). */
export declare const REMOVE_BLOCKED_EVENT_KIND = "remove-blocked";
/** Reason reported when `remove` targets a row that does not exist (an old id, an index out of range). */
export declare const REMOVE_MISSING_REASON = "No such row";
/**
 * How completely the `schema` vendor reports issues (audit H11). Canonical list.
 * - `all` — every failing path in one result (Zod, ArkType, Valibot by default):
 *   a path the result does not mention is valid.
 * - `first` — the vendor may stop at the first failure (Valibot `abortEarly`,
 *   Yup's default, many custom vendors): a silent path is UNKNOWN, so an error
 *   it already has is kept unless a probe run proves it fixed.
 * - `auto` (default) — `all` for {@link COLLECT_ALL_VENDORS}; `first` for any
 *   other vendor until one result names two paths at once, which proves it collects.
 */
export declare const SCHEMA_REPORTS: {
  readonly auto: "auto";
  readonly all: "all";
  readonly first: "first";
};
/** How completely a schema reports issues: `auto`, `all` or `first` (see {@link SCHEMA_REPORTS}). */
export type SchemaReports = (typeof SCHEMA_REPORTS)[keyof typeof SCHEMA_REPORTS];
/**
 * `~standard.vendor` names whose DEFAULT mode reports every issue. A schema of
 * one of these configured to abort early (Valibot `abortEarly: true`) needs
 * `schemaReports: "first"` — the vendor name cannot tell.
 */
export declare const COLLECT_ALL_VENDORS: ReadonlySet<string>;
/**
 * Upper bound of probe runs per validation in `first` mode (one per kept
 * error). Past it the remaining errors are kept as they are: never dropped
 * unproven, at the cost of possibly showing a fixed error until the next run.
 */
export declare const MAX_ABORT_EARLY_PROBES = 16;
/**
 * A live field registration returned by {@link FormStore.register}.
 *
 * Why it exists: a field inside a FieldArray row is addressed by its index path
 * (`items.2.qty`), but its identity is the row. The store moves the handle with
 * its row on every array op and undo/redo, so `path` is always where the
 * registration lives NOW. `release()` unregisters that current path, never the
 * path it was created with — React runs every unregister cleanup before the
 * re-registers on a reorder, and releasing by the old name would wipe a
 * conditional field of whichever row moved into that slot.
 *
 * Invariant: `path` is `null` once released or once its row was removed;
 * `release()` is then a no-op, so it is always safe to call.
 */
export interface Registration {
  readonly path: string | null;
  release(): void;
}
/**
 * The form kernel. `T` is the value shape, `TOut` the payload (after
 * `toSubmit`), `TResult` what the submit handler returns (`getResult()`).
 */
export interface FormStore<T extends object, TOut = T, TResult = unknown> {
  /** Current editable values. `omitSensitive` drops sensitive-flagged paths (for no-persist drafts). */
  getValues(opts?: {
    omitSensitive?: boolean;
  }): T;
  getValue<P extends FieldPath<T>>(path: P): FieldValue<T, P>;
  getState<P extends FieldPath<T>>(path: P): Readonly<FieldRecord<FieldValue<T, P>>>;
  setValue<P extends FieldPath<T>>(path: P, value: FieldValue<T, P>, opts?: SetOpts): void;
  subscribe(path: string, listener: Listener): Unsubscribe;
  /** Register a mounted field. Returns a handle that follows its array row; prefer `release()` over `unregister(path)`. */
  register(path: string, meta?: FieldMeta): Registration;
  /** Release one registration at `path` (path-addressed; does not follow array rows — see {@link Registration}). */
  unregister(path: string): void;
  isRegistered(path: string): boolean;
  markTouched(path: string): void;
  /**
   * Wizard step state, kept in the store — not React state — so it
   * can be persisted, driven by a URL and observed: `goTo` emits a `step`
   * event `{ from, to }` (analytics funnels). The store does not validate; the
   * Wizard validates before it moves. `undefined` before a wizard sets one.
   */
  step(): string | undefined;
  goTo(id: string): void;
  /** A field's control gained focus: emits `focus` (analytics funnels) and records it as the last field. */
  markFocused(path: string): void;
  /**
   * The user is leaving (pagehide / hidden tab): emits `abandon` with the last
   * field focused or edited, only while the form is dirty and its last submit
   * did not succeed. `useAbandonTracking()` calls it; analytics plugins receive it.
   */
  abandon(): void;
  /**
   * Gap F — the form is being left: emits `leave` `{ reason, dirty }` whatever the
   * state (a host saves a server draft of a NEW record whether or not it changed).
   * `<Form>` calls `leave("unmount")` when it unmounts; the opt-in `saveOnLeave`
   * plugin turns the event into a save. Does not destroy the store.
   */
  leave(reason: LeaveReason): void;
  validate(scope?: string): Promise<ValidationResult>;
  setServerErrors(issues: ServerIssue[]): void;
  getIssues(): Issue[];
  /** Non-blocking advisory messages (V9). Rendered by fields; ignored by submit/validate/focus-first-error. */
  setWarnings(issues: ServerIssue[]): void;
  getWarnings(): Issue[];
  /**
   * Imperative derived value. Pass `deps` (the paths `fn` reads) so it joins the
   * model's dependency graph and recomputes in topological order only when a
   * dep changes. Without `deps` it falls back to the full fixpoint over every
   * change and warns once (deprecated; `deps` becomes required).
   */
  derived<P extends FieldPath<T>>(path: P, fn: (values: T) => FieldValue<T, P>, opts?: {
    send?: boolean;
    deps?: readonly FieldPath<T>[];
  }): void;
  /**
   * Group writes into ONE flush, one undo step and one notification pass. A
   * programmatic fill writing `hasPets = true` and `petName = "Rex"` inside one
   * batch keeps `petName` even though it was inactive when written.
   */
  batch(fn: () => void, opts?: {
    origin?: ChangeOrigin;
  }): void;
  /**
   * Gap H — go back to inheriting: empty every field with an `inherit` chain at `path`
   * or below it (a whole override scope), as ONE user batch (one undo step, one change
   * event). A field already empty is left alone; nothing to clear is a no-op.
   */
  inherit(path: string): void;
  /** Gap H — copy the inherited value into the field (`getState(path).inherited`), a user edit. No-op when nothing is inherited. */
  adopt(path: string): void;
  /** Run a named action from the definition (`actions: { fillWeek: […] }`) as one batch. */
  /**
   * Run a named model action as one undo step. Gap M: `args` are readable inside its
   * steps with `e.arg(key, fallback)` — how an async result (a generated label) gets
   * into fields without app context or `setValue` from the route.
   */
  run(action: string, opts?: {
    origin?: ChangeOrigin;
    args?: JsonObject;
  }): void;
  /**
   * N11 — a model composite (`f.composite`, a pathless node) by its instance key
   * (`compositeKey(scopes, id)`: `@track`, `events.2.@track`): the control value
   * its `read` gives and its rule state. `undefined` when the model has no such
   * composite (yet: JSX composites appear once the form commits).
   */
  getComposite(key: string): CompositeSnapshot | undefined;
  /**
   * N11 — store a new control value through the composite's `write` steps as ONE
   * user batch: one undo step, one change event listing every path written, dirty
   * like any user edit. Nothing written (or an unknown key) is a no-op.
   */
  setComposite(key: string, next: Json, opts?: {
    origin?: ChangeOrigin;
  }): void;
  /** N11 — the instance key of every composite in the current model walk. */
  compositeKeys(): string[];
  /** The current model definition (the `model` config plus every node registered by JSX). */
  getModel(): FormDef<T>;
  /** Evaluate an expression against the current values and activity (what `<When if>` reads). */
  evaluate(expr: Expr, opts?: {
    scopes?: readonly string[];
  }): unknown;
  /** G2 — the current app context (see `CreateFormStoreConfig.context`). */
  getContext(): JsonObject;
  /**
   * G2 — replace the app context. Rules reading a changed key re-run (activity,
   * required, disabled, options, derived, effects; a field hidden by it follows
   * its `whenHidden`), then one `context` event fires so conditions rendered
   * outside the model (`<When>`, wizard steps) re-evaluate. A deep-equal
   * context is a no-op. Values, dirty state and history are untouched.
   */
  setContext(next: JsonObject): void;
  /**
   * JSX plumbing: register the model node a mounted component
   * contributes. `parentId` is the enclosing registration (null = root), `scopes`
   * the enclosing FieldArrays and named scopes, outermost first. The returned handle updates the
   * entry in place (keeping its position among siblings) and releases it.
   */
  registerNode(reg: {
    id: string;
    parentId: string | null;
    entry: NodeEntry;
    scopes: readonly ModelScope[];
  }): NodeHandle;
  /**
   * L2 — exit-animation-aware teardown. While held, a field at (or under) one of
   * `paths()` that becomes hidden keeps its value: the `whenHidden: "clear"`
   * waits for `hold.settle()` (call it when the exit animation finished), so the
   * exiting UI still shows the value and a branch shown again mid-animation
   * loses nothing. `release()` ends the hold and settles what is pending.
   * `<When exit>` / `<Variant exit>` use this; `paths` is read at each check.
   * `opts.when` narrows the hold to the moments it returns true — the branch's
   * own condition is false — so a field hidden by its OWN `visibleIf` inside a
   * visible animated branch still clears at once.
   */
  holdExit(paths: () => Iterable<string>, opts?: {
    when?: () => boolean;
  }): ExitHold;
  /**
   * Dev introspection for tooling (`<FormDevtools>`): every field record and
   * each current issue traced to its source (schema, a model rule by name, the
   * required rule, the server). A snapshot; call it again after an event.
   */
  inspect(): FormInspection;
  /** Rebuild the model from pending JSX registrations now (`<Form>` calls it once per commit). */
  syncModel(): void;
  /**
   * The model node at a concrete path and the concrete scopes it evaluates in
   * (an array's `newRow`/`min`/`max`, a field's label for a summary).
   * `undefined` when no model node covers the path.
   */
  nodeAt(path: string): {
    node: Node;
    scopes: readonly string[];
  } | undefined;
  /** Array operations at `path`; rows are typed by the element type of `T` at `path`. */
  array<P extends FieldPath<T>>(path: P): ArrayApi<ArrayElement<FieldValue<T, P>>>;
  /**
   * Guard removals from the array at `path` (referential integrity: block,
   * cascade or nullify — see `referenceGuard`). Every guard runs; the first
   * block wins. Returns the unsubscribe.
   */
  guardRemove(path: string, guard: RemoveGuard): Unsubscribe;
  /**
   * Initialise an UNSET path (a composite's `empty()`): writes `value` and
   * the same baseline at `path`, origin `programmatic`, no undo step — an
   * initial value, not an edit, so the form stays clean. No-op when the path
   * already holds a value (`undefined` is unset).
   */
  seed(path: string, value: unknown): void;
  /** Register an async resource (dependent options / loaded value). Reloads on dep change. */
  asyncResource(path: string, deps: string[], loader: AsyncLoader): void;
  getResource(path: string): ResourceState;
  /**
   * A resource's state right after its first run started: what a server render shows (a load there never finishes
   * during the render). A component that reads a resource with `useSyncExternalStore` passes it as the server
   * snapshot, so the hydration pass matches the server HTML even when the load finished before that component
   * hydrated; the state after it follows in the next render. The same object for the resource's lifetime.
   */
  getResourceAtStart(path: string): ResourceState;
  /**
   * Trigger a (re)load, optionally with a search query (async-search-select).
   * `fresh` drops the resource's cached pages first, so a list the server just
   * changed (an option created by an action) is fetched again, not replayed.
   */
  loadResource(path: string, query?: string, opts?: {
    fresh?: boolean;
  }): void;
  /** Dispose a resource: abort any in-flight load and forget it (a field unmounted or went inactive). */
  releaseResource(path: string): void;
  baseline(): T;
  /**
   * Do the values differ from the baseline? `path` asks about one field or scope. With
   * `{ sent: true }` (gap L) only what the payload carries counts — `local` (UI-only)
   * fields, not-sent derived values and fields the payload leaves out are ignored — so
   * ticking a never-sent acknowledgement does not make "skip the save when nothing
   * changed" save. The default (everything counts) is unchanged: a form whose local
   * fields ARE the edit (a staged account pick) still reads dirty.
   */
  isDirty(path?: string | IsDirtyOpts): boolean;
  commit(scope?: string): void;
  reset(target?: "defaults" | "baseline" | T, opts?: ResetOpts): void;
  undo(): void;
  redo(): void;
  canUndo(): boolean;
  canRedo(): boolean;
  applyExternal(value: T, opts?: ApplyExternalOpts): void;
  /** Sensitivity classification registered for a path, if any. */
  getSensitivity(path: string): Sensitivity | undefined;
  /** `redact: true` replaces every sensitive field's value with a redaction token (for logging/telemetry). */
  serialize(opts?: {
    mode?: "full" | "dirty";
    redact?: boolean;
  }): TOut;
  /** Run the submit lifecycle. Uses `handler`, else the `transport` capability. `onInvalid` gets the blocking issues. */
  submit(handler?: (payload: TOut, ctx: SubmitContext) => TResult | void | Promise<TResult | void>, opts?: SubmitOpts): Promise<void>;
  /**
   * H29 — async work a field owns that a submit must wait for (an upload-first
   * file): submit stays `validating` until every tracked promise settles, then
   * validates the settled values. A promise that REJECTS (anything but an
   * AbortError) blocks that submit as `invalid`, its message shown at `path`
   * (a failed upload must not be silently dropped from the payload) — until the
   * returned release is called (the field retried or removed it). Emits a `work`
   * event each way.
   */
  track(path: string, work: Promise<unknown>): () => void;
  /** Paths with tracked work in flight (empty when none). */
  pendingWork(): string[];
  getStatus(): SubmitStatus;
  /** What the last successful submit's handler returned (`undefined` before one, or after the next submit starts). */
  getResult(): TResult | undefined;
  /**
   * Rollup of the ACTIVE fields at and under `scope`: progress bars,
   * per-item completion badges, per-step gating. `complete` = every active
   * required field filled and no blocking issue in the scope. Fields come from
   * the model; without one, from the registered (mounted) fields.
   */
  scopeStatus(scope: string): ScopeStatus;
  /** The last submit's failure (a SubmitError; unknown throws are wrapped). Cleared when the next submit starts. */
  getSubmitError(): SubmitError | undefined;
  /**
   * Milliseconds until a rate-limited form may submit again (0 = now). Set by
   * a SubmitError carrying `retryAfterMs` (a 429); while it is above 0,
   * `submit()` returns without calling the handler (`Form.Submit` is disabled
   * and `Form.Status` counts down).
   */
  retryIn(): number;
  /**
   * Rehydrate a submit outcome produced ELSEWHERE: the FormState a
   * server action returned after a no-JS post, rendered into a fresh form. Sets
   * the status, result and SubmitError as if this store had submitted, and
   * applies `issues` (plus the error's `fields`) as server errors, so
   * `Form.Status` and the fields show the server's verdict.
   */
  restoreSubmit(outcome: RestoredOutcome<TResult>): void;
  /**
   * Load a record: `loading`, then the resolved value becomes the CLEAN
   * baseline (`reset(value)` — effects do not fire), `loaded`. A newer load
   * aborts the previous one, whose late answer is ignored. A rejection keeps
   * the values and sets `error` (see {@link FormStore.reload}). Never rejects.
   */
  load(loader: FormLoader<T>): Promise<void>;
  /** Re-run the last loader (a retry button); resolves at once when none ran. */
  reload(): Promise<void>;
  /** Abort an in-flight load; back to `idle`. */
  cancelLoad(): void;
  getLoadState(): LoadState;
  /**
   * New server data arrived for a form that is already showing (a refetch):
   * `next` becomes the baseline AND the values, so the form is clean. With
   * `keepDirty`, every field the user changed keeps their value (and stays
   * dirty against the new baseline) — the late-prefill rule.
   */
  rebase(next: T, opts?: {
    keepDirty?: boolean;
  }): void;
  onEvent(listener: (e: FormEvent) => void): Unsubscribe;
  capability<K extends keyof Capabilities>(name: K): Capabilities[K] | undefined;
  /** The form's message catalog (config `messages`, default English): every built-in text the core and the React layers render. */
  messages(): Translator;
  /**
   * Switch the form's language on a live form: the catalog (`messages`, default English, its locale included) and the
   * app's `translate` for `{ t, default }` model texts, the same two inputs as the config. Values, dirty and touched
   * state, history, focus and the wizard step are untouched; nothing is validated again, so the same issues show.
   * Each shown client issue and model warning is re-resolved in the new language (its rules re-run synchronously for
   * that path alone). An issue that came from an async validator, a server issue and a schema issue keep their text: the
   * app re-requests those when it wants them translated. Listeners of {@link FormStore.subscribeMessages} are told
   * once. A call with the current translator and function is a no-op.
   */
  setMessages(messages?: Translator, translate?: TranslateText): void;
  /** Listen for {@link FormStore.setMessages}: what renders built-in or model texts re-renders, nothing else. */
  subscribeMessages(listener: Listener): Unsubscribe;
  /** Save one field again (after an autosave error). No-op without `autosave` config. */
  retrySave(path: string): void;
  destroy(): void;
}
/** Element type of an array value (`unknown` when the value is not an array). */
export type ArrayElement<V> = NonNullable<V> extends ReadonlyArray<infer E> ? E : unknown;
/** Where an issue came from (devtools' validation tracer). Canonical list. */
export declare const ISSUE_SOURCES: {
  readonly schema: "schema";
  readonly rule: "rule";
  readonly required: "required";
  readonly server: "server";
};
/** Where an issue came from: `schema`, `rule`, `required` or `server` (see {@link ISSUE_SOURCES}). */
export type IssueSource = (typeof ISSUE_SOURCES)[keyof typeof ISSUE_SOURCES];
/** One current issue with its origin: `rule` names the model rule ("minLength", "count", a registry validator) when known. */
export interface IssueTrace extends Issue {
  source: IssueSource;
  rule?: string;
}
/** A point-in-time view of the store for tooling ({@link FormStore.inspect}). */
export interface FormInspection {
  /** Every field record the store holds, by canonical path, in path order. */
  records: ReadonlyArray<{
    path: string;
    record: Readonly<FieldRecord>;
  }>;
  /** Every current issue, traced to its source. */
  issues: readonly IssueTrace[];
}
/** A standing exit hold (see {@link FormStore.holdExit}). */
export interface ExitHold {
  /** The exit finished: clear what is still hidden (one change, origin `programmatic`). */
  settle(): void;
  /** Drop the hold (unmount); settles first, so no clear stays pending. */
  release(): void;
}
/** A live JSX node registration (see {@link FormStore.registerNode}). */
export interface NodeHandle {
  update(entry: NodeEntry): void;
  release(): void;
}
/** H9 — a whole-schema run slower than this (ms) marks the form big: per-change runs debounce. About half a 60 fps frame. */
export declare const SLOW_SCHEMA_MS = 8;
/** H9 — the debounce of per-change whole-schema runs on a big form (ms). */
export declare const SCHEMA_DEBOUNCE_MS = 250;
/** The concrete prefix of `path` that `pattern` (`rows.*`, `*` = one segment) matches, or undefined. */
export declare function matchScope(pattern: string, path: string): string | undefined;
/** Configuration of {@link createFormStore}: default values, model, schema, validation timing and plugins. */
export interface CreateFormStoreConfig<T extends object, TOut = T> {
  /** The form's initial values; also its first clean baseline. */
  defaultValues: T;
  /**
   * Optimistic-lock token paths (a `version`, an `etag` field). A dirty
   * serialize (`serialize({ mode: "dirty" })`, a PATCH) always carries them,
   * although the person never edits them, so the server can reject a stale
   * write with 409/412 (the conflict return path; H28 force-include).
   */
  lockPaths?: readonly FieldPath<T>[];
  /**
   * The field-and-rule model. Its rules, derived values, effects and
   * options run in the core; without it the store behaves exactly as before.
   */
  model?: FormDef<T>;
  /**
   * G2 — app context the rules read with `c.ctx("plan")` / `e.ctx("user.role")`:
   * permissions, plan, "account linked", a feature flag. JSON only, so a
   * definition that reads it stays serializable. It is NOT form data: never in
   * `getValues`/`serialize`, never dirty, not in history. Change it with
   * `setContext` (React: `useForm({ context })` re-applies it on every render).
   */
  context?: JsonObject;
  /**
   * Named operators, validators, effects and codecs the model references.
   * Default: `catalogRegistry()` — the catalog fields' own names (`luhn`,
   * `notExpired`, `matrixRows`, `timeRange`, card codecs). Extend it rather than
   * starting from `createRegistry()` when a form also uses catalog fields.
   */
  registry?: ModelRegistry;
  /** Named async loaders for `options: { resource }`. */
  loaders?: Readonly<Record<string, ModelLoader>>;
  /** Save each field on its own (blur or debounced change); status in `FieldRecord.save`. */
  autosave?: AutosaveOptions<T>;
  /** A Standard Schema the whole value is validated against. */
  schema?: StandardSchemaV1;
  /** How completely `schema` reports issues; see {@link SCHEMA_REPORTS}. Default `"auto"`. */
  schemaReports?: SchemaReports;
  /**
   * Vendor settings passed on every schema call as Standard Schema
   * `validate(value, { libraryOptions })` — e.g. `{ abortEarly: false }` asks a
   * vendor that reads it (Valibot, Yup adapters) for every issue, which makes
   * `schemaReports: "all"` true. Vendors that ignore it are unaffected.
   */
  schemaLibraryOptions?: Readonly<Record<string, unknown>>;
  /**
   * H9 — sub-schemas for big forms, keyed by a path pattern (`*` = any one
   * segment): `{ "rows.*": rowSchema }`. A per-change run whose changed path
   * falls under a pattern validates ONLY that subtree with its sub-schema
   * (issues re-rooted under it) instead of the whole `schema`, so a keystroke in
   * row 512 of 1,000 costs one row. Cross-field refinements of the whole
   * `schema` then run on submit, `validate()` and the debounced whole run below.
   * Standard Schema has no "validate this path" call, so the sub-schema is the
   * author's to give (Zod `rowSchema`, `schema.shape.rows.element`, a JSON
   * Schema fragment).
   */
  schemaScopes?: Readonly<Record<string, StandardSchemaV1>>;
  /**
   * H9 — how per-change runs of the whole `schema` are spaced. A number: always
   * debounce by that many ms (field rules still answer at once; the schema's
   * issues keep showing until its next run). Default `"auto"`: debounce by
   * {@link SCHEMA_DEBOUNCE_MS} only once one whole run took longer than
   * {@link SLOW_SCHEMA_MS} (a big form), otherwise run on every change. `0`
   * never debounces.
   */
  schemaDebounceMs?: number | "auto";
  /**
   * The message catalog for every built-in text — required, rule defaults,
   * array limits, and the React chrome (`Add`, `Remove`, `Saving…`). Default
   * English. `createTranslator(MESSAGE_BUNDLES.de)` switches locale;
   * `.with({ required: "…" })` rewords single keys.
   */
  messages?: Translator;
  /**
   * The app's lookup for model texts written as `{ t, default }` (labels, descriptions, placeholders, option labels, rule
   * messages, help, array and step labels): `(key, defaultText, locale) => string | undefined`, called in the
   * translator's locale; no entry = the text's `default`. Wins over a `translate` the translator already carries.
   */
  translate?: TranslateText;
  /** Authoritative payload transform (rename/restructure/coerce). Payload type = its return (C5). */
  toSubmit?: (state: T) => TOut;
  /**
   * When a field is first validated: on `change`, `blur`, `submit` or `mount`.
   * @default "change"
   */
  validateOn?: Trigger;
  /**
   * When a field already in error is validated again.
   * @default "change"
   */
  revalidateOn?: Trigger;
  /** Plugins to install on the store (persist, transport, tab sync…). */
  plugins?: Plugin[];
  /**
   * CSRF token lifecycle: when a submit fails with an HTTP 403
   * (`SubmitError.status`), `refresh` fetches a fresh token, the store writes
   * it to `path` (a clean, non-dirty write) and resubmits ONCE with the new
   * payload. A second 403, or a refresh that fails, ends in `error` with every
   * value kept. Without it a 403 is an ordinary error.
   */
  csrf?: CsrfOptions;
}
/** See {@link CreateFormStoreConfig.csrf}. */
export interface CsrfOptions {
  /** The field holding the token (a hidden field, usually `local: false` so it is sent). */
  path: string;
  /** Fetch a new token; gets the submit's signal (abort/timeout apply). */
  refresh: (signal: AbortSignal) => Promise<string>;
}
/** See {@link FormStore.scopeStatus}. `total` = active fields considered; `filled`/`requiredFilled` count non-empty ones. */
export interface ScopeStatus {
  filled: number;
  total: number;
  required: number;
  requiredFilled: number;
  valid: boolean;
  dirty: boolean;
  complete: boolean;
}
/** A submit outcome to rehydrate with {@link FormStore.restoreSubmit}. */
export interface RestoredOutcome<TResult = unknown> {
  status: "success" | "error" | "conflict" | "invalid";
  result?: TResult;
  error?: SubmitError | SubmitErrorJSON;
  issues?: ServerIssue[];
}
/** What a submit handler receives besides the payload. */
export interface SubmitContext {
  /** Aborted when the caller's `signal` aborts or `timeoutMs` passes; pass it to `fetch`. */
  signal: AbortSignal;
  /**
   * Optimistic update hook: `apply` runs now, `rollback` runs if the submit
   * then fails. The helper that drives a UI from it is a separate task; this
   * is only the hook point.
   */
  optimistic(apply: () => void, rollback: () => void): void;
  /**
   * Gap I — which button sent this submit (`<Form.Submit intent="download">`, or
   * `store.submit(h, { intent })` from code); `undefined` for a submit with no intent.
   * Never part of the payload.
   */
  intent?: string;
  /**
   * N7 — end this submit with NO outcome: the handler decided not to save (a declined
   * confirm inside it). Status goes back to `idle`, values stay dirty, nothing is
   * committed, no error is recorded and optimistic writes roll back; the handler's
   * return value is ignored. Call it, then return.
   */
  cancel(): void;
}
/** Options of {@link FormStore.isDirty} (gap L). */
export interface IsDirtyOpts {
  /** Count only what `serialize()` sends. */
  sent: boolean;
}
/** Options of {@link FormStore.submit}. */
export interface SubmitOpts {
  /** Gets the blocking issues (client validation, or field errors the server returned). */
  onInvalid?: (issues: Issue[]) => void;
  /** Abort the submit (the handler's `ctx.signal` aborts too); ends in `error` with code `aborted`. */
  signal?: AbortSignal;
  /** Give up after this many ms; ends in a retryable `error` with code `timeout`. */
  timeoutMs?: number;
  /** Gap I — the submit's intent, handed to the handler as `ctx.intent` (see {@link SubmitContext.intent}). */
  intent?: string;
  /**
   * A last check after validation passes and before anything is sent
   * (`<Form integrity>` passes its traps here). Returning a SubmitError refuses
   * the submit: status `error` with that error (`Form.Status` shows it), the
   * handler / transport never runs, values and dirty state are kept, plugins'
   * `afterSubmit` see `ok: false` with no payload. `undefined` lets it through.
   * A gate that throws is an unknown submit error, like a throwing handler.
   */
  gate?: () => SubmitError | undefined | Promise<SubmitError | undefined>;
}
/** N11 — what `store.getComposite(key)` reports: the control value and the composite's rule state. */
export interface CompositeSnapshot {
  /** The composite's control type (its node's `type`). */
  type: string;
  value: unknown;
  active: boolean;
  disabled: boolean;
  readOnly: boolean;
}
/**
 * Create the React-free form store: values, field records, the model runtime
 * (rules, derived values, effects), arrays with row ids, history, submit and the
 * plugin/event pipeline. Every adapter (React, AutoForm, tests) drives one of these.
 *
 * Invariant: one store per form instance; `destroy()` releases plugins, autosave
 * and listeners, and a destroyed store must not be reused.
 */
export declare function createFormStore<T extends object, TOut = T, TResult = unknown>(config: CreateFormStoreConfig<T, TOut>): FormStore<T, TOut, TResult>;
//#endregion