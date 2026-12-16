import { EmptyPolicy, Sensitivity, Trigger } from "../types.js";
//#region src/core/model/types.d.ts
/** A JSON scalar: string, number, boolean or `null`. */
export type JsonPrimitive = string | number | boolean | null;
/** Any JSON value; form definitions hold only these so they serialize. */
export type Json = JsonPrimitive | Json[] | JsonObject;
/** A JSON object of {@link Json} values. */
export interface JsonObject {
  [key: string]: Json;
}
/**
 * The non-serializable escape. `call` gets the whole
 * value tree; `deps` is REQUIRED because the dependency graph needs edges —
 * the runtime only re-evaluates when one of these paths changes.
 */
export interface FnEscape {
  readonly call: (values: unknown) => unknown;
  readonly deps: readonly string[];
}
/**
 * A JSON-Logic-compatible expression. A JSON object with exactly one key is an
 * operation (`{"==":[{"var":"a"},1]}`); every other value is a literal. Array
 * arguments are evaluated element-wise (JSON Logic semantics); an object or an
 * array that must stay literal is wrapped in `{"lit": value}`.
 *
 * Shapes: a JSON primitive (literal) · an array of expressions · `{op: args}`
 * (core, form-extension or registered operator) · `{"$fn": FnEscape}` (escape).
 */
export type Expr = JsonPrimitive | readonly Expr[] | ExprOp | FnExprOp;
export interface ExprOp {
  readonly [op: string]: Expr;
}
export interface FnExprOp {
  readonly $fn: FnEscape;
}
/** An expression used as a condition (truthiness decides). Same shape as {@link Expr}; the alias documents intent. */
export type Cond = Expr;
/** Serializable text: a plain string, or an i18n key with an optional default. */
export type Text = string | {
  t: string;
  default?: string;
};
/** Built-in rule names, defined once so the runtime switch and the JSON loader agree. */
export declare const BUILTIN_RULES: readonly ["minLength", "maxLength", "min", "max", "pattern", "email", "url", "integer", "oneOf", "matches", "unique", "minItems", "maxItems", "count", "assert", "fn"];
export type BuiltinRule = (typeof BUILTIN_RULES)[number];
/**
 * One validation rule. Shapes by `rule`:
 * - `minLength`/`maxLength`/`min`/`max` — `value` is a number or an expression
 * - `pattern` — `value` is a RegExp source, `flags` optional
 * - `email` / `url` / `integer` — no argument
 * - `oneOf` — `value` is a literal list or an expression yielding one
 * - `matches` — `ref` is another field's path (confirm password)
 * - `unique` — on an array: rows unique by the relative key `by` (whole row when absent); the array gets
 *   `message`, and each row whose key repeats another gets `rowMessage` at `by` (the row when `by` is absent)
 * - `minItems` / `maxItems` — on an array
 * - `count` — on an array: how many rows satisfy `where` (cross-row cardinality, L1); see {@link CountRule}
 * - `assert` — `test` must be truthy; `path` targets another field (cross-field)
 * - `fn` — the non-serializable escape; `deps` required
 * - any other string — a validator registered by name in the {@link ModelRegistry}
 */
export type Validator = {
  rule: "minLength" | "maxLength" | "min" | "max";
  value: number | Expr;
  message?: Text;
} | {
  rule: "pattern";
  value: string;
  flags?: string;
  message?: Text;
} | {
  rule: "email" | "url" | "integer";
  message?: Text;
} | {
  rule: "oneOf";
  value: Expr;
  message?: Text;
} | {
  rule: "matches";
  ref: string;
  message?: Text;
} | {
  rule: "unique";
  by?: string;
  message?: Text;
  rowMessage?: Text;
} | {
  rule: "minItems" | "maxItems";
  value: number;
  message?: Text;
} | CountRule | {
  rule: "assert";
  test: Cond;
  message: Text;
  path?: string;
} | {
  rule: "fn";
  fn: ValidatorFn;
  deps: readonly string[];
  message?: Text;
} | NamedValidator;
/** A built-in rule narrowed by name (a named validator's `rule` is any other string, so `switch` cannot narrow). */
export type RuleOf<R extends BuiltinRule> = Validator extends (infer V) ? V extends {
  rule: infer K extends string;
} ? string extends K ? never : [Extract<K, R>] extends [never] ? never : V : never : never;
/**
 * Cross-row cardinality on an array (audit L1): the number of rows for which
 * `where` holds must be within `min`..`max` ("exactly one cover photo", "at most
 * two primary contacts"). `where` is evaluated in each ROW's scope, so `.cover`
 * reads that row's `cover`. Serializable — the same rule runs on a server.
 *
 * Errors, both from one run:
 * - array level (at the array path): `message`, else `rule.count.exactly` /
 *   `atLeast` / `atMost` from the catalog, `{n}` = the bound that failed;
 * - row level, only when TOO MANY rows match: every matching row gets
 *   `rowMessage` (else `rule.count.row`) at `rowPath` — a relative path in the
 *   row (`.cover`). When `rowPath` is absent and `where` is a bare relative
 *   `var` (`{var: ".cover"}`), that field is the target; otherwise the row itself.
 *   A row's own field issue wins over this one.
 */
export interface CountRule {
  rule: "count";
  where: Cond;
  min?: number;
  max?: number;
  rowPath?: string;
  message?: Text;
  rowMessage?: Text;
}
/** Narrow a validator to the built-in rule(s) named, so the runtime reads `value`/`ref`/`by` without casts. */
export declare function isRule<R extends BuiltinRule>(v: Validator, ...names: R[]): v is RuleOf<R>;
/** A registered validator referenced by name (serializable). `async.debounceMs` delays automatic runs. */
export interface NamedValidator {
  rule: string;
  args?: Json;
  message?: Text;
  async?: {
    debounceMs?: number;
  };
}
/** Escape-hatch validator: returns a message (invalid) or undefined (valid), possibly async. */
export type ValidatorFn = (value: unknown, values: unknown) => string | undefined | Promise<string | undefined>;
/** What happens to a field's stored value when it becomes inactive. Default `clear`. */
export declare const WHEN_HIDDEN: readonly ["clear", "keep", "keep-and-send"];
/** What an inactive field's value does: `clear`, `keep`, or `keep-and-send` (see {@link WHEN_HIDDEN}). */
export type WhenHidden = (typeof WHEN_HIDDEN)[number];
/**
 * N6 — what a DISABLED field (`disabledIf`) does to the payload. Closed set:
 * - `omit` — left out of the payload, and not validated (HTML semantics; the default)
 * - `send` — still sent with its current value (an app whose backend expects the key, e.g. a "Not sure" row's empty ID); still not validated
 */
export declare const WHEN_DISABLED: readonly ["omit", "send"];
/** What a disabled field's value does: `omit` from the payload or `send` it (see {@link WHEN_DISABLED}). */
export type WhenDisabled = (typeof WHEN_DISABLED)[number];
/** What happens to a value that is no longer among its field's options. */
export declare const ON_STALE: readonly ["clear", "keep", "first"];
/** What a value no longer among its options becomes: `clear`, `keep` or the `first` option (see {@link ON_STALE}). */
export type OnStale = (typeof ON_STALE)[number];
/**
 * One choice of an options field: the stored value, its label and whether it can be picked. The cards widgets
 * (`radioCards`, `checkboxCards`) also draw a `description` under the title, a `meta` fact beside it and a `help` "?"
 * beside the card; other widgets ignore what they cannot show.
 */
export interface OptionItem {
  value: Json;
  label: Text;
  disabled?: boolean;
  /** More about the choice, under its title on a card. */
  description?: Text;
  /** A short fact beside the title on a card (a price, a limit). */
  meta?: Text;
  /** The choice's longer help, drawn as a "?" beside its card (see {@link FieldHelp}). */
  help?: FieldHelp;
}
/** A named async loader reference. Loaders are code, supplied to the store by name. */
export interface ResourceRef {
  resource: string;
  deps?: string[];
  search?: boolean;
  debounceMs?: number;
  cache?: "form" | "none";
}
/**
 * Where a field's options come from. Shapes: a static list · an expression
 * evaluated in the field's scope (e.g. `lookup("operators", …)`) · a resource
 * reference (object with a `resource` key).
 */
export type OptionsSource = OptionItem[] | ResourceRef | Expr;
/**
 * A computed value. `when` makes it a conditional mirror: computed
 * while `when` holds (and read-only when `readOnly`), editable otherwise.
 * `send` (default true) keeps it in the payload.
 */
export interface DeriveSpec {
  expr: Expr;
  when?: Cond;
  readOnly?: boolean;
  send?: boolean;
}
/** State rules every node kind may carry. Each condition is evaluated in the node's scope. */
export interface RuleProps {
  /** Condition under which the node shows; hidden nodes are inactive. */
  visibleIf?: Cond;
  /** Condition under which the node is disabled. */
  disabledIf?: Cond;
  /** Condition under which the node is read-only. */
  readOnlyIf?: Cond;
  /** On a container (variant, scope, group, step) it is inherited by every field below; when a field hides, the policy of the container whose condition hid it applies (a field's own always wins). */
  whenHidden?: WhenHidden;
}
/** Every model node kind (the `kind` discriminant of {@link Node}); the canonical list for exhaustive switches and JSON validation. */
export declare const NODE_KINDS: readonly ["field", "group", "array", "variant", "scope", "step", "display", "section", "use", "composite"];
/** A model node kind, the `kind` discriminant of {@link Node} (see {@link NODE_KINDS}). */
export type NodeKind = (typeof NODE_KINDS)[number];
/**
 * Field types that hold a secret: the user's login password and any other secret (an API token, a key). A field of one of
 * these types is sensitive unless its node says how (`sensitive: "pii"` …): redacted by `serialize({ redact: true })`, left
 * out of drafts and other tabs, masked in a wizard's review.
 */
export declare const SECRET_FIELD_TYPES: readonly string[];
/**
 * A field's longer help, as data: drawn beside the label as a help button (`FieldHelp`, a `ContextualHelp`) by
 * `AutoForm` / `AutoFields`. Every text is a {@link Text} (a string, or `{ t, default }` for a translation key), so a
 * definition stays JSON; a React node belongs in JSX (`labelAddon` on a field), never here (`toJSON` reports one).
 */
export interface FieldHelp {
  /** The panel's heading ("Bucket"). */
  title: Text;
  /** What the field is, under the title. A blank line starts a new paragraph. */
  body?: Text;
  /** Titled blocks after the body ("What it is for", "Example", "Cannot be changed later"). */
  sections?: FieldHelpSection[];
  /** "Read more" links at the end; an absolute `http(s)://` address opens in a new tab and says so. */
  links?: FieldHelpLink[];
  /** The help button's accessible name. Default: the catalog's `help.about` with the field's label ("About Bucket"). */
  label?: Text;
  /** Where the help shows: a "?" button beside the label (`popover`) or inline under the field in place of the description (`inline`). Default: the form's, else `popover`. */
  display?: HelpDisplay;
  /** The panel's side of the button. Default `top`. */
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  /** The panel's alignment along that side. Default `start`. */
  align?: "start" | "center" | "end";
  /** The panel's width (a number is px, or a CSS length). Default `20rem`. */
  width?: number | string;
  /** The panel's height limit before it scrolls (a number is px, or a CSS length). Default `28rem`. */
  maxHeight?: number | string;
  /** Draw an arrow pointing at the button. Default false. */
  arrow?: boolean;
  /** Draw a close button in the panel. Default false. */
  closeButton?: boolean;
  /** Also open on hover and keyboard focus, like a tooltip. Default false. */
  openOnHover?: boolean;
}
/** Where a field's help shows: a button beside the label that opens a panel, or inline under the field. */
export declare const HELP_DISPLAYS: readonly ["popover", "inline"];
/** One of {@link HELP_DISPLAYS}. */
export type HelpDisplay = (typeof HELP_DISPLAYS)[number];
/** One titled block of a {@link FieldHelp}. */
export interface FieldHelpSection {
  title: Text;
  body: Text;
}
/** One link of a {@link FieldHelp}. */
export interface FieldHelpLink {
  label: Text;
  /** Where it goes; an absolute `http(s)://` address opens in a new tab unless `external` is false. */
  href: string;
  /** Open in a new tab (default: for an absolute `http(s)://` address). */
  external?: boolean;
}
/** One value at a path, rendered by the registry widget named by `type`. */
export interface FieldNode extends RuleProps {
  kind: "field";
  /** Absolute (`email`) or relative to the enclosing group/array row (`.qty`, `..rate`). */
  name: string;
  /** Widget registry key: "text" | "number" | "select" | … | a third-party type. */
  type: string;
  label?: Text;
  description?: Text;
  /** The field's longer help, drawn as a help button beside the label (see {@link FieldHelp}). */
  help?: FieldHelp;
  placeholder?: Text;
  /** Seeded when the field becomes active with no value (per-branch defaults). */
  default?: Json;
  /** Enforced, not decorative. A condition makes it `requiredIf`. */
  required?: boolean | Cond;
  requiredMessage?: Text;
  rules?: Validator[];
  /** Advisory rules: shown as warnings, never block submit. */
  warn?: Validator[];
  validateOn?: Trigger;
  derive?: DeriveSpec;
  options?: OptionsSource;
  /**
   * Gap H — where an EMPTY value is inherited from: a chain of expressions evaluated in
   * the field's scope, the first non-empty result wins (`[e.ref("base.label"), e.ctx("global.label")]`).
   * Never written to the value: it surfaces as `FieldRecord.inherited` (a placeholder, a
   * switch's shown state) and `store.adopt(path)` copies it in. Empty = null, undefined,
   * "" or [] — `false` is a value, so a boolean override of `false` does not inherit.
   */
  inherit?: Expr[];
  dependsOn?: string[];
  onStale?: OnStale;
  local?: boolean;
  /** N6 — `"send"` keeps a disabled field in the payload (see {@link WhenDisabled}). Default `"omit"`. */
  whenDisabled?: WhenDisabled;
  sensitive?: Sensitivity;
  emptyPolicy?: EmptyPolicy;
  /** Registry codec key ("usPhone", "cardNumber", …). */
  codec?: string;
  /** Widget-specific presentation, JSON only (rows, min, step, format…). */
  props?: JsonObject;
  layout?: {
    span?: Json;
  };
}
/** A path prefix (sub-object); children are relative to it. May mirror another value via `derive`. */
export interface GroupNode extends RuleProps {
  kind: "group";
  name: string;
  label?: Text;
  derive?: DeriveSpec;
  children: Node[];
}
/** Per-row controls a repeater renders; the canonical list is {@link ROW_ACTIONS}. */
export declare const ROW_ACTIONS: readonly ["move", "remove", "duplicate", "insertBelow"];
/** A per-row control of a repeater (see {@link ROW_ACTIONS}). */
export type RowAction = (typeof ROW_ACTIONS)[number];
/**
 * A list; `children` is the row template, relative to each row. `min`/`max`
 * compile to minItems/maxItems. The repeater chrome is part of the
 * node so AutoForm renders the same repeater JSX does: `rowActions`, `addLabel`
 * (the Add button text), `emptyText` (shown with no rows), `rowTitle` (an
 * expression evaluated in the row scope, the title of a `"cards"` row).
 * `props.layout` is `"stack"` (default) | `"table"` | `"cards"`.
 */
export interface ArrayNode extends RuleProps {
  kind: "array";
  name: string;
  label?: Text;
  newRow?: Json;
  min?: number;
  max?: number;
  rules?: Validator[];
  props?: JsonObject;
  rowActions?: RowAction[];
  addLabel?: Text;
  emptyText?: Text;
  rowTitle?: Expr;
  /**
   * Row-count limit messages; `{n}` is replaced by `min` / `max`. One text serves the
   * validation issue, the disabled Remove/Add/Duplicate reason and an `Add` rendered
   * outside the array (which only sees this node). Default: `ARRAY_LIMIT_MESSAGES`,
   * count-neutral on purpose: deriving a noun from `label` cannot pluralize
   * ("Phone numbers" + "s"), so a noun belongs in an explicit message.
   */
  minMessage?: Text;
  maxMessage?: Text;
  children: Node[];
}
/**
 * Per-branch defaults (H5): field name → value, seeded when the branch turns
 * active and the field's value is undefined (so a required field in a freshly
 * chosen branch starts valid instead of showing a phantom error). Names resolve
 * like field names in the variant's scope (`.x` is row-relative). A field's own
 * `default` wins over a branch default.
 */
export type BranchDefaults = Record<string, Json>;
/** One case of a variant: active while the discriminant equals any of `is`. */
export interface VariantCase {
  is: Json[];
  children: Node[];
  defaults?: BranchDefaults;
}
/**
 * Switches child sets on a discriminant expression. Several cases may be active
 * at once (concatenated). Variants nest: a case may hold another variant, and a
 * switch of the outer discriminant deactivates the whole inner subtree in the
 * same flush (one walk to an activity fixpoint, then the clears and seeds).
 *
 * Value retention on switch (D9): `whenHidden` on the variant is inherited by
 * every field below it (a field's own `whenHidden` wins) — `"clear"` (default)
 * drops the leaving branch's values, `"keep"` keeps them for switching back
 * (not submitted), `"keep-and-send"` keeps and submits them.
 */
export interface VariantNode extends RuleProps {
  kind: "variant";
  on: Expr;
  cases: VariantCase[];
  /** Active when no case matches (`$default` in the builder). */
  default?: Node[];
  /** Branch defaults of the fallback branch (see {@link BranchDefaults}). */
  defaultDefaults?: BranchDefaults;
}
/** No path: carries rules for its children (what `<When>` compiles to). */
export interface ScopeNode extends RuleProps {
  kind: "scope";
  children: Node[];
}
/**
 * A wizard step. `scope` is a path prefix: children are relative to
 * it (like a group, without being a value node) and it is the subset validated
 * on Next. `visibleIf` makes the step conditional: an inactive step is skipped
 * and its fields neither validate nor submit.
 */
export interface StepNode extends RuleProps {
  kind: "step";
  id: string;
  label?: Text;
  scope?: string;
  children: Node[];
}
/** Read-only rendering of a value (usually a derived one). */
export interface DisplayNode extends RuleProps {
  kind: "display";
  name: string;
  label?: Text;
  props?: JsonObject;
  /**
   * Rules on the shown (usually derived) value. By design a derived value is
   * validated like any field, not trusted. A blocking rule
   * here stops the submit and its message shows on this display; the server
   * recomputes the value from the inputs before running it.
   */
  rules?: Validator[];
  /** Non-blocking advisories on the shown value (V9). */
  warn?: Validator[];
  /**
   * N11 — a value LOADED from other fields instead of read from the form values
   * (the install snippet for the id the user typed): the named loader runs when
   * a `deps` value changes, the stale load aborted, and its `{ value }` lands in
   * the path's resource state (`store.getResource(name)`: loading / error /
   * value). It is never written to the form values: never dirty, never
   * validated, never in `serialize()`. While any dependency is empty (undefined,
   * null or "") nothing loads and the value is undefined.
   */
  value?: ResourceRef;
}
/** Layout only: a titled block with a column count. */
export interface SectionNode extends RuleProps {
  kind: "section";
  title?: Text;
  description?: Text;
  cols?: Json;
  children: Node[];
}
/**
 * The argument a composite's `write` steps read the new control value from:
 * `{ arg: "value" }` (the same `arg` operator a named action reads its args with).
 */
export declare const COMPOSITE_VALUE_ARG = "value";
/** One write-back step of a composite: the value of `to` (which may read `{ arg: "value" }`) at the path `set` (relative names allowed). */
export interface CompositeWriteStep {
  set: string;
  to: Expr;
}
/**
 * N11 — ONE control over SEVERAL stored paths ("track this event" is one switch
 * but two stored booleans). Pathless: it owns no value of its own, so it has no
 * record, issues or payload entry; the paths it writes are ordinary values
 * (with their own nodes, rules and `whenHidden`, or none).
 *
 * - `read` — the control value, an expression in the node's scope (`.a`, `/x`, `e.*`);
 *   it may not read `arg`.
 * - `write` — the steps that store a new control value, run in order (each sees the
 *   writes before it) as ONE user batch: one undo step, one change event. `to`
 *   reads the new value as `{ arg: "value" }` ({@link COMPOSITE_VALUE_ARG}).
 * - `id` — names the composite in its scope; its instance key is
 *   `compositeKey(scope, id)` (`@track`, `events.2.@track`), what the store API,
 *   the React hook and a native post use. Unique per scope.
 * - `type` — the control (`"switch"`, `"checkbox"`, `"select"`… a registry widget type).
 * - `visibleIf` / `disabledIf` / `readOnlyIf` gate the control like any node;
 *   `whenHidden` does not apply (there is no own value to clear).
 *
 * Not on a composite (no path to put an issue on): `required`, `rules`, `warn` —
 * validate the stored paths instead, or with a form-level `assert`.
 */
export interface CompositeNode extends RuleProps {
  kind: "composite";
  /** Names the composite in its scope; unique per scope. */
  id: string;
  /** The registry widget type of the control (`"switch"`, `"select"`…). */
  type: string;
  /** Label of the control. */
  label?: Text;
  /** Help text shown with the control. */
  description?: Text;
  /** Expression that computes the control's value from the stored paths. */
  read: Expr;
  /** Steps that write a new control value back to the stored paths. */
  write: CompositeWriteStep[];
  /** Widget-specific presentation, JSON only (a select's `options`…). */
  props?: JsonObject;
}
/** Expands a named template in the current scope (recursion). */
export interface UseNode {
  kind: "use";
  template: string;
}
/** Every node kind a model tree holds; `kind` discriminates. */
export type Node = FieldNode | GroupNode | ArrayNode | VariantNode | ScopeNode | StepNode | DisplayNode | SectionNode | UseNode | CompositeNode;
/** The node kinds that hold children (and so open a path scope or a section). */
export type ContainerNode = GroupNode | ArrayNode | ScopeNode | StepNode | SectionNode;
/**
 * Change origins an effect may react to. `context` (gap C) is a change of an
 * app-context key named in `on` with the dependency prefix (`"$ctx.accountId"`),
 * from `store.setContext`; it is opt-in, so an existing effect never fires on it.
 */
export type EffectOrigin = "user" | "external" | "programmatic" | "context";
/**
 * One step of an effect or action. Shapes:
 * `{set, to}` write an expression · `{reset}` back to the node default/baseline ·
 * `{clear}` to undefined · `{validate}` a path or `"form"` · `{load}` reload a
 * resource field · `{op, args}` a registered named effect · `{fn, deps}` escape.
 * Targets may be relative (`.unitPrice`) and may use `*` wildcards (`rows.*.hours`).
 */
export type EffectStep = {
  set: string;
  to: Expr;
} | {
  reset: string;
} | {
  clear: string;
} | {
  validate: string;
} | {
  load: string;
} | {
  op: string;
  args?: Json;
} | {
  fn: (ctx: EffectContext) => void;
  deps: readonly string[];
};
/** What a `fn` effect step may do: read values and write through the same pipeline. */
export interface EffectContext {
  values: unknown;
  set(path: string, value: unknown): void;
}
/** A model effect: when a trigger path changes (and `when` holds), run its steps. */
export interface Effect {
  /** Trigger paths; `*` matches one row index (`items.*.sku`). `"$ctx.key"` triggers on an app-context key (needs `origins: ["context"]`). */
  on: string[];
  when?: Cond;
  /** Default `["user"]`: prefill, undo and programmatic fill do not fire effects. */
  origins?: EffectOrigin[];
  do: EffectStep[];
}
/** Current `FormDefJSON` version. Bumped only on a breaking shape change. */
export declare const FORM_DEF_VERSION = 1;
/**
 * A complete form definition. `T` is a phantom: it types the builders and
 * `createFormStore`, it is never present at runtime.
 */
/** No computed keys outside `T` (the default `D` of {@link FormDef}). */
export type NoComputed = Record<never, never>;
/**
 * A form definition for values `T`. `D` types the DERIVED keys that live
 * outside `T` — a `total` the user never types, so it is not in the value type
 * and not settable — read with `readComputed` / `useComputed`.
 */
export interface FormDef<T = unknown, D extends object = NoComputed> {
  version: typeof FORM_DEF_VERSION;
  fields: Node[];
  /** Absolute path → computed value. */
  derived?: Record<string, DeriveSpec>;
  /** Form-level cross-field rules (usually `assert` with a target `path`). */
  validate?: Validator[];
  effects?: Effect[];
  actions?: Record<string, EffectStep[]>;
  /** Constant tables read by `lookup`. */
  data?: JsonObject;
  /** Named node lists expanded by `use` nodes (recursion). */
  templates?: Record<string, Node[]>;
  /** Form-wide default for `whenHidden`. */
  whenHidden?: WhenHidden;
  /** Refuse every escape hatch at definition time. */
  strict?: boolean;
  readonly __t?: T;
  /** Phantom: the computed keys outside `T`. Never set at runtime. */
  readonly __d?: D;
}
/**
 * The serializable form of a definition: the same shape as {@link FormDef}, but
 * produced by `toJSON()`, so every escape hatch has been replaced by a marker
 * (`{"$fn":{"deps":[…]}}`, `{"rule":"fn","deps":[…]}`, `{"fn":{"deps":[…]}}`)
 * and the whole value survives `JSON.stringify` → `JSON.parse` unchanged.
 */
export type FormDefJSON = FormDef;
/** Machine-readable kind of a {@link FormModelError}. */
export type FormModelErrorKind = "derived cycle" | "effect cycle" | "effect loop" | "unknown operator" | "unknown validator" | "unknown effect" | "unknown resource" | "unknown widget" | "unknown template" | "unknown ref" | "invalid definition" | "not serializable" | "derived write";
/**
 * Every model failure. Thrown at definition/compile time for structural errors
 * (cycles, unknown names), reported through the event bus + console for runtime
 * ones (effect loop). `chain` names the paths involved, in order.
 */
export declare class FormModelError extends Error {
  readonly kind: FormModelErrorKind;
  readonly chain: readonly string[];
  constructor(kind: FormModelErrorKind, detail: string, chain?: readonly string[]);
}
//#endregion