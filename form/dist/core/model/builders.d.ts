import { ArrayNode, BranchDefaults, CompositeNode, Cond, DeriveSpec, DisplayNode, Effect, EffectStep, Expr, ExprOp, FieldHelp, FieldNode, FormDef, GroupNode, Json, JsonObject, JsonPrimitive, NoComputed, Node, OnStale, OptionItem, ResourceRef, RowAction, ScopeNode, SectionNode, StepNode, Text, UseNode, Validator, VariantCase, VariantNode, WhenDisabled, WhenHidden } from "./types.js";
import { EmptyPolicy, Sensitivity, Trigger } from "../types.js";
import { FieldPath, FieldValue } from "../paths.js";
//#region src/core/model/builders.d.ts
declare const EXPR_TYPE: unique symbol;
/** A builder-made expression whose value type is `V` (phantom; no runtime cost). */
export type TypedExpr<V> = ExprOp & {
  readonly [EXPR_TYPE]?: V;
};
/** Was `v` produced by a builder (so it is an expression, not a literal)? */
export declare function isBuiltExpr(v: unknown): v is TypedExpr<unknown>;
/** A scope-relative (`.qty`, `..rate`) or root-absolute (`/total`) ref; checked at runtime, not statically. */
export type RelPath = `.${string}` | `/${string}`;
/** A path a builder accepts: typed against the scope type, or an explicit relative/root ref. */
export type Ref<T> = FieldPath<T> | RelPath;
/** A literal or a builder expression, in a value position. */
export type Arg = JsonPrimitive | readonly Json[] | JsonObject | TypedExpr<unknown> | undefined;
type ValueArg<V> = V | TypedExpr<V>;
/** Value type a ref names: typed for a path of `T`, unknown for a relative/root ref. */
export type RefValue<T, P> = P extends FieldPath<T> ? FieldValue<T, P> : unknown;
/** Right-hand side of a comparison whose left side is `L`: typed by the field when `L` is a path of `T`. */
export type RightArg<T, L> = L extends FieldPath<T> ? ValueArg<FieldValue<T, L>> : Arg;
/** Candidate list for `in`/`notIn` with left side `L`. */
export type MemberArg<T, L> = L extends FieldPath<T> ? readonly FieldValue<T, L>[] | TypedExpr<unknown> : readonly Json[] | TypedExpr<unknown>;
/** Paths of `T` whose value is an array. */
export type ArrayPath<T> = { [P in FieldPath<T>]: NonNullable<FieldValue<T, P>> extends readonly unknown[] ? P : never; }[FieldPath<T>];
/** Element type of the array at path `P` of `T`. */
export type ElementOf<T, P extends string> = NonNullable<FieldValue<T, P>> extends readonly (infer E)[] ? E : never;
/** A loosely-typed scope (templates, relative arrays): any path, unknown values. */
export type Loose = Record<string, unknown>;
/** An array ref: a typed array path of `T` or a relative/root ref. */
export type ArrayRef<T> = ArrayPath<T> | RelPath;
/**
 * N11 — what `e.map` / `e.filter` iterate: an array ref, or any array EXPRESSION
 * (`e.lookup("channels")`, another `e.map`), so an option table can be filtered
 * by the sibling rows' values.
 */
export type ArraySource<T> = ArrayRef<T> | TypedExpr<unknown>;
/** Element scope for an array source: the typed element, or {@link Loose} for a relative ref or an expression. */
export type ElemFor<T, P> = P extends RelPath ? Loose : P extends string ? ElementOf<T, P> : Loose;
/** Element-scope expression kit handed to `e.sum`/`e.map`/`c.all`… callbacks. */
export type ElemKit<E> = ExprKit<E> & {
  c: CondKit<E>;
};
/** Value-expression builders typed against scope `T`. */
export interface ExprKit<T> {
  ref<P extends Ref<T>>(path: P): TypedExpr<RefValue<T, P>>;
  /** Form-root absolute ref (`{"var":"/x"}`), usable inside element callbacks. */
  root(path: string): TypedExpr<unknown>;
  /** A literal, always wrapped (`{"lit": v}`) so objects and arrays are never read as operations. */
  lit<V extends Json>(value: V): TypedExpr<V>;
  sum<P extends ArrayRef<T>>(path: P, each?: (r: ElemKit<ElemFor<T, P>>) => Arg): TypedExpr<number>;
  count<P extends ArrayRef<T>>(path: P, where?: (r: ElemKit<ElemFor<T, P>>) => Cond): TypedExpr<number>;
  /** Each element through `each`; the source is a path or (N11) any array expression. */
  map<P extends ArraySource<T>>(source: P, each: (r: ElemKit<ElemFor<T, P>>) => Arg): TypedExpr<unknown[]>;
  /**
   * The elements for which `where` holds; the source is a path or (N11) any array expression.
   * Inside `where` a plain ref reads the element, `.x` the enclosing row, `/x` the form root:
   * `e.filter(e.lookup("channels"), (o) => o.c.or(o.c.eq("value", o.ref(".channel")), o.c.notIn("value", e.map("/rows", (r) => r.ref("channel")))))`.
   */
  filter<P extends ArraySource<T>>(source: P, where: (r: ElemKit<ElemFor<T, P>>) => Cond): TypedExpr<unknown[]>;
  min(...args: Arg[]): TypedExpr<number>;
  max(...args: Arg[]): TypedExpr<number>;
  add(...args: Arg[]): TypedExpr<number>;
  sub(a: Arg, b?: Arg): TypedExpr<number>;
  mul(...args: Arg[]): TypedExpr<number>;
  div(a: Arg, b: Arg): TypedExpr<number>;
  /** n-ary: `if(c1, v1, c2, v2, else)`. Conditions are expressions; values are literals or expressions. */
  if(...args: Arg[]): TypedExpr<unknown>;
  cat(...args: Arg[]): TypedExpr<string>;
  /** Read `def.data[table]`, or `def.data[table][key]`. */
  lookup(table: string, key?: Arg): TypedExpr<unknown>;
  /**
   * G2 — read the app context (`useForm({ context })`), not a value:
   * `e.ctx<"free" | "pro">("plan")`, `e.ctx("user.role", "viewer")` (dot path, fallback when absent).
   * `V` types the result for the comparison builders; the store does not check it.
   */
  ctx<V extends Json = Json>(key: string, fallback?: Json): TypedExpr<V>;
  /**
   * Gap M — read an argument of the named action being run (`store.run("place", { args: { label: "X" } })`):
   * `e.arg("label")`, `e.arg("item.id", 0)` (dot path, fallback when absent). Only inside an action's
   * steps — anywhere else the definition is rejected. `V` types the result for the comparison builders.
   */
  arg<V extends Json = Json>(key: string, fallback?: Json): TypedExpr<V>;
  /** A registered named operator (serializable). */
  op(name: string, ...args: Arg[]): TypedExpr<unknown>;
  /** Escape hatch: typed, NOT serializable; `deps` required (graph edges). */
  fn<V>(call: (values: T) => V, opts: {
    deps: readonly Ref<T>[];
  }): TypedExpr<V>;
}
/** Condition builders typed against scope `T`. The left side is a path of `T` (value typed), a relative ref or an expression. */
export interface CondKit<T> {
  eq<L extends Ref<T> | TypedExpr<unknown>>(left: L, right: RightArg<T, L>): TypedExpr<boolean>;
  ne<L extends Ref<T> | TypedExpr<unknown>>(left: L, right: RightArg<T, L>): TypedExpr<boolean>;
  lt<L extends Ref<T> | TypedExpr<unknown>>(left: L, right: RightArg<T, L>): TypedExpr<boolean>;
  lte<L extends Ref<T> | TypedExpr<unknown>>(left: L, right: RightArg<T, L>): TypedExpr<boolean>;
  gt<L extends Ref<T> | TypedExpr<unknown>>(left: L, right: RightArg<T, L>): TypedExpr<boolean>;
  gte<L extends Ref<T> | TypedExpr<unknown>>(left: L, right: RightArg<T, L>): TypedExpr<boolean>;
  in<L extends Ref<T> | TypedExpr<unknown>>(left: L, values: MemberArg<T, L>): TypedExpr<boolean>;
  notIn<L extends Ref<T> | TypedExpr<unknown>>(left: L, values: MemberArg<T, L>): TypedExpr<boolean>;
  and(...conds: Cond[]): TypedExpr<boolean>;
  or(...conds: Cond[]): TypedExpr<boolean>;
  not(cond: Cond): TypedExpr<boolean>;
  empty(path: Ref<T> | TypedExpr<unknown>): TypedExpr<boolean>;
  filled(path: Ref<T> | TypedExpr<unknown>): TypedExpr<boolean>;
  /** Is the path currently active (visible and not in an inactive branch)? */
  active(path: Ref<T>): TypedExpr<boolean>;
  /** G2 — an app-context flag is truthy: `visibleIf={c.ctx("accountLinked")}` (see `e.ctx` for values). */
  ctx(key: string): TypedExpr<boolean>;
  all<P extends ArrayRef<T>>(path: P, each: (r: ElemKit<ElemFor<T, P>>) => Cond): TypedExpr<boolean>;
  some<P extends ArrayRef<T>>(path: P, each: (r: ElemKit<ElemFor<T, P>>) => Cond): TypedExpr<boolean>;
  none<P extends ArrayRef<T>>(path: P, each: (r: ElemKit<ElemFor<T, P>>) => Cond): TypedExpr<boolean>;
  true(): Cond;
  false(): Cond;
  op(name: string, ...args: Arg[]): TypedExpr<boolean>;
  fn(call: (values: T) => boolean, opts: {
    deps: readonly Ref<T>[];
  }): TypedExpr<boolean>;
}
/** Validator builders typed against scope `T`. */
export interface ValidatorKit<T> {
  min(value: number | TypedExpr<unknown>, message?: Text): Validator;
  max(value: number | TypedExpr<unknown>, message?: Text): Validator;
  minLength(value: number | TypedExpr<unknown>, message?: Text): Validator;
  maxLength(value: number | TypedExpr<unknown>, message?: Text): Validator;
  pattern(re: RegExp | string, message?: Text): Validator;
  email(message?: Text): Validator;
  url(message?: Text): Validator;
  integer(message?: Text): Validator;
  oneOf(values: readonly Json[] | TypedExpr<unknown>, message?: Text): Validator;
  matches(ref: Ref<T>, message?: Text): Validator;
  /** Rows unique by the row key `by` (`".email"`); the repeating rows are flagged too (`opts.rowMessage`). */
  unique(by?: string, message?: Text, opts?: {
    rowMessage?: Text;
  }): Validator;
  minItems(value: number, message?: Text): Validator;
  maxItems(value: number, message?: Text): Validator;
  /**
   * Cross-row cardinality on an array (L1, {@link CountRule}): how many rows
   * satisfy `where`, evaluated per row. A string `where` is a row path
   * (`".cover"` = that row's `cover` is truthy), not a literal.
   */
  count(where: Cond | string, bounds: {
    min?: number;
    max?: number;
  }, opts?: CountOpts): Validator;
  /** Exactly one row satisfies `where` ("exactly one cover photo"). */
  exactlyOne(where: Cond | string, opts?: CountOpts): Validator;
  /** At most `n` rows satisfy `where`. */
  atMost(n: number, where: Cond | string, opts?: CountOpts): Validator;
  /** At least `n` rows satisfy `where`. */
  atLeast(n: number, where: Cond | string, opts?: CountOpts): Validator;
  assert(test: Cond, message: Text, opts?: {
    path?: Ref<T>;
  }): Validator;
  /** A registered named validator (serializable). */
  op(name: string, args?: Json, opts?: {
    message?: Text;
    async?: {
      debounceMs?: number;
    };
  }): Validator;
  /** Escape hatch: NOT serializable; `deps` required. */
  fn(fn: (value: unknown, values: T) => string | undefined | Promise<string | undefined>, opts: {
    deps: readonly Ref<T>[];
    message?: Text;
  }): Validator;
}
/** Message overrides and the row target of a `count` rule (see {@link CountRule}). */
export interface CountOpts {
  message?: Text;
  rowMessage?: Text;
  /** Row-relative path that row issues land on (`.cover`); default: the `where` field, else the row. */
  rowPath?: string;
}
/** Options every field builder accepts. Unlisted widget extras go in `props`. */
export interface FieldOpts<T> {
  label?: Text;
  description?: Text;
  /** The field's longer help, drawn as a help button beside the label (see `FieldHelp`). */
  help?: FieldHelp;
  placeholder?: Text;
  default?: Json;
  required?: boolean | Cond;
  requiredMessage?: Text;
  rules?: Validator[];
  warn?: Validator[];
  validateOn?: Trigger;
  visibleIf?: Cond;
  disabledIf?: Cond;
  readOnlyIf?: Cond;
  whenHidden?: WhenHidden;
  /** A computed value: an expression, or `{ expr, when?, readOnly?, send? }` for a conditional mirror. */
  derive?: TypedExpr<unknown> | DeriveSpec;
  options?: OptionItem[] | ResourceRef | TypedExpr<unknown>;
  /** Gap H — where an empty value is inherited from: one expression or a chain, first non-empty wins (see `FieldNode.inherit`). */
  inherit?: TypedExpr<unknown> | ReadonlyArray<TypedExpr<unknown>>;
  dependsOn?: Ref<T>[];
  onStale?: OnStale;
  local?: boolean;
  /** N6 — `"send"` keeps a disabled field in the payload (default `"omit"`). */
  whenDisabled?: WhenDisabled;
  sensitive?: Sensitivity;
  emptyPolicy?: EmptyPolicy;
  codec?: string;
  props?: JsonObject;
  span?: Json;
  autoComplete?: string;
  format?: string;
  live?: boolean;
  rows?: Json;
  columns?: Json;
  requiredRows?: Json;
  step?: number;
  multiple?: boolean;
  accept?: string;
  /** QuestionFlow: jump to another question when `if` holds after this one is answered. */
  goTo?: ReadonlyArray<{
    if: Cond;
    to: FieldPath<T>;
  }>;
  /** QuestionFlow: an expression whose text replaces the label ("Thanks {name}, …"). */
  pipe?: TypedExpr<unknown> | Expr;
}
/** Options for array nodes. `layout`/`addMenu`/`virtualize` are presentation, copied into `props`. */
export interface ArrayOpts<T> {
  label?: Text;
  newRow?: Json;
  min?: number;
  max?: number;
  rules?: Validator[];
  visibleIf?: Cond;
  disabledIf?: Cond;
  readOnlyIf?: Cond;
  whenHidden?: WhenHidden;
  layout?: string;
  addMenu?: Json;
  virtualize?: Json;
  props?: JsonObject;
  /** Repeater chrome: per-row controls, Add text, empty-state text, per-row title (cards). */
  rowActions?: RowAction[];
  addLabel?: Text;
  emptyText?: Text;
  rowTitle?: Expr;
  /** Row-count limit texts with `{n}` = the limit (see `ArrayNode.minMessage`). */
  minMessage?: Text;
  maxMessage?: Text;
  readonly __t?: T;
}
/** Options for group nodes. */
export interface GroupOpts {
  label?: Text;
  derive?: TypedExpr<unknown> | DeriveSpec;
  visibleIf?: Cond;
  disabledIf?: Cond;
  readOnlyIf?: Cond;
  whenHidden?: WhenHidden;
}
/** Options for display nodes (`format`/`live` copied into `props`). */
export interface DisplayOpts {
  label?: Text;
  format?: string;
  live?: boolean;
  visibleIf?: Cond;
  props?: JsonObject;
  /** Rules on the shown (derived) value: validated, never trusted (see `DisplayNode.rules`). */
  rules?: Validator[];
  warn?: Validator[];
  /** N11 — load the shown value with a named loader keyed by other fields (see `DisplayNode.value`). */
  value?: ResourceRef;
}
/** One write-back step of `f.composite`: `to` (an expression; `e.arg("value")` is the new control value) stored at `set`. */
export interface CompositeWriteOpt<S> {
  set: FieldPath<S>;
  to: Expr;
}
/** Options of a model composite (`f.composite(id, opts)`); see `CompositeNode`. */
export interface CompositeOpts<S> {
  /** The control (a registry widget type); default `"switch"`. */
  type?: string;
  label?: Text;
  description?: Text;
  /** The control value, read from the stored paths (may not use `e.arg`). */
  read: Expr;
  /** The writes that store a new control value, in order; `e.arg("value")` reads it. */
  write: Array<CompositeWriteOpt<S>>;
  visibleIf?: Cond;
  disabledIf?: Cond;
  readOnlyIf?: Cond;
  props?: JsonObject;
}
/** Field-type helpers shipped by name. Every one is `field(type, name, opts)`; third-party types use `field` directly. */
export declare const FIELD_TYPES: readonly ["text", "email", "password", "secret", "number", "textarea", "select", "radio", "checkbox", "switch", "date", "dateRange", "tags", "file", "money", "phone", "address", "segmented", "matrix", "cardExpiry", "combobox", "slider", "otp", "measure", "multiSelect", "checkboxGroup", "radioCards", "checkboxCards", "time", "datetime", "timezone", "stepper", "asyncMultiSelect", "permissionMatrix", "cardNumber", "recurrence", "richText", "location", "color", "captcha", "weeklyAvailability", "signature"];
/** A field type with a builder helper shipped by name (see {@link FIELD_TYPES}). */
export type FieldTypeName = (typeof FIELD_TYPES)[number];
type FieldHelpers<S> = { [K in FieldTypeName]: (name: FieldPath<S>, opts?: FieldOpts<S>) => FieldNode; };
/** Children of a group: one node, a list, or a callback given the group's relative kit. */
export type Children<S> = Node | Node[] | ((r: RowKit<S>) => Node[]);
/** Scope type inside group `P` of `S`. */
export type GroupScope<S, P extends string> = NonNullable<FieldValue<S, P>>;
/** Node builders typed against scope `S`. */
export type NodeKit<S> = FieldHelpers<S> & {
  field(type: string, name: FieldPath<S>, opts?: FieldOpts<S>): FieldNode;
  display(name: FieldPath<S>, opts?: DisplayOpts): DisplayNode;
  /** N11 — one control over several stored paths: `read` and `write` are expressions, so the node is JSON (see `CompositeNode`). */
  composite(id: string, opts: CompositeOpts<S>): CompositeNode;
  /** `group(name, children)` or `group(name, opts, children)`; children are relative to the group. */
  group<P extends FieldPath<S>>(name: P, a: GroupOpts | Children<GroupScope<S, P>>, b?: Children<GroupScope<S, P>>): GroupNode;
  array<P extends ArrayPath<S>>(name: P, opts: ArrayOpts<S>, rows: (r: RowKit<ElementOf<S, P>>) => Node[]): ArrayNode;
  /**
   * Switch child sets on a discriminant. Case keys: a value, `a|b` for several, `$default` for the fallback.
   * `opts.whenHidden` is the retention policy on switch for every field below (D9);
   * `opts.defaults` maps a case key to its branch defaults (H5, see `BranchDefaults`).
   */
  variant(on: Ref<S> | TypedExpr<unknown>, cases: Record<string, Node[]> | VariantCase[], opts?: VariantOpts): VariantNode;
  /** A scope with a condition (what `<When>` compiles to). */
  when(cond: Cond, children: Node[]): ScopeNode;
  section(opts: {
    title?: Text;
    description?: Text;
    cols?: Json;
    visibleIf?: Cond;
  }, children: Node[]): SectionNode;
  /** A wizard step; `scope` makes its children relative to that prefix and is the subset validated on Next. */
  step(id: string, opts: {
    label?: Text;
    scope?: string;
    visibleIf?: Cond;
  }, children: Node[]): StepNode;
  /** Expand a named template here (recursion). */
  use(template: string): UseNode;
  /** Build a template typed against its own row type `R`. */
  template<R>(build: (r: RowKit<R>) => Node[]): Node[];
};
/** Kit for an array row or group scope: relative names, relative refs. */
export type RowKit<R> = NodeKit<R> & {
  c: CondKit<R>;
  e: ExprKit<R>;
  v: ValidatorKit<R>;
};
/** The four kits for a scope. */
export interface Kits<T> {
  f: NodeKit<T>;
  c: CondKit<T>;
  e: ExprKit<T>;
  v: ValidatorKit<T>;
}
/** Drop `undefined` members so equal definitions are deep-equal whichever front-end built them. */
export declare function clean<O extends object>(o: O): O;
/** `derive` input → canonical {@link DeriveSpec}. */
export declare function toDeriveSpec(d: TypedExpr<unknown> | DeriveSpec | Expr): DeriveSpec;
/** Options of `f.variant` (H5 / D9). */
export interface VariantOpts {
  /** Retention policy on switch, inherited by every field below (default: the form's, else `"clear"`). */
  whenHidden?: WhenHidden;
  /** Case key (as in `cases`, `$default` included) → that branch's defaults. */
  defaults?: Record<string, BranchDefaults>;
}
/** Case key for the fallback branch of a builder variant. */
export declare const DEFAULT_CASE = "$default";
/** Separator for a builder case key matching several values (`"sql|sql_batch"`). */
export declare const CASE_SEPARATOR = "|";
/** The typed kits for `T` at the form root (absolute names and refs). Also handy for JSX props: `const { c, v } = kit<Checkout>()`. */
export declare function kit<T>(): Kits<T>;
/** What a `defineForm` callback returns. Derived keys, effect targets and action targets are paths of `T`. */
export interface DefInput<T> {
  fields: Node[];
  derived?: Partial<Record<FieldPath<T>, TypedExpr<unknown> | DeriveSpec>>;
  validate?: Validator[];
  effects?: Effect[];
  actions?: Record<string, EffectStep[]>;
  data?: JsonObject;
  /** Named templates: node lists, or callbacks given a loosely-typed row kit (use `f.template<R>()` for typed ones). */
  templates?: Record<string, Node[] | ((r: RowKit<Loose>) => Node[])>;
  whenHidden?: WhenHidden;
  strict?: boolean;
}
/**
 * Define a form against its value type: `defineForm<Checkout>()(({ f, c, e, v }) => ({ fields: […] }))`.
 * Curried so `T` is given explicitly while the callback stays inferred.
 * `D` declares computed keys OUTSIDE `T`: `defineForm<Invoice, { total: number }>()`
 * lets `derived: { total: … }` and refs to `total` type-check, keeps `total` out of
 * `FieldPath<Invoice>` (so `setValue("total")` does not compile), and types
 * `readComputed(form, def, "total")` as `number`.
 *
 * Invariant: the result is plain data (plus marked escapes). A definition with
 * `strict: true` throws here if it contains any escape hatch.
 */
export declare function defineForm<T, D extends object = NoComputed>(): (build: (kits: Kits<T & D>) => DefInput<T & D>) => FormDef<T, D>;
/**
 * Read a computed key declared outside `T` (`defineForm<T, D>()`), typed by
 * the definition. Read-only by construction: `D`'s paths are not `FieldPath<T>`,
 * so no typed setter accepts them, and the store throws on a computed path.
 */
export declare function readComputed<T, D extends object, P extends FieldPath<D>>(store: {
  getValues(): unknown;
}, _def: FormDef<T, D>, path: P): FieldValue<D, P> | undefined;
//#endregion
export {};