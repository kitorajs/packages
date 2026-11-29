import { BranchDefaults, Cond, HelpDisplay, Validator, WhenHidden } from "../core/model/types.js";
import { Issue } from "../core/types.js";
import { SubmitError } from "../core/submit-error.js";
import { FormStore, SubmitContext } from "../core/store.js";
import { NumberEmpty } from "../core/number.js";
import "../core/index.js";
import { FormDom } from "./context.js";
import { ExitOptions } from "./presence.js";
import { FieldArray } from "./field-array.js";
import { FieldApi } from "./hooks.js";
import { FormIntegrity } from "./integrity.js";
import { RenderHelp } from "./help.js";
import { ReactNode } from "react";
//#region src/react/components.d.ts
/**
 * A11y (H17): focus the FIRST errored field — first in the document order of
 * what is on screen (not the schema's issue order), looked up inside THIS form
 * only. Runs after the full sync + async validation of the submit. Fields a
 * {@link FocusRegion} owns are ordered and revealed by it: a virtualized grid
 * scrolls the row in; a wizard's other steps are deferred — when nothing
 * visible errs, the wizard jumps to the earliest step with an error and the
 * search runs again there. A non-focusable target focuses its group.
 */
export declare function focusFirstError(issues: readonly Issue[], dom: FormDom, depth?: number): Promise<void>;
export interface FormProps<T extends object, TOut, TResult = unknown> {
  /** The form store from `useForm`. */
  form: FormStore<T, TOut, TResult>;
  /**
   * The submit handler. Its return value becomes `form.getResult()` and the
   * argument of `<Form.Status success>`; throw a `SubmitError` for a failure
   * (its `fields` land on fields). `ctx.signal` aborts with the submit.
   */
  onSubmit?: (payload: TOut, ctx: SubmitContext) => TResult | void | Promise<TResult | void>;
  /**
   * A server action (`useActionState`'s dispatch, a server function)
   * or a URL. Renders a native `<form action>` so the form also works with
   * JavaScript disabled (fields post their canonical values; array Add/Remove
   * post an `$intent`). With JavaScript and no `onSubmit`: client validation
   * runs first, then a function action gets `toFormData(serialize())` inside a
   * transition and the FormState it produces (via `useForm({ serverState })`)
   * settles the submit; a URL action is posted natively. `onSubmit`, when
   * given, wins over `action` whenever JavaScript runs.
   */
  action?: string | FormActionFn;
  /**
   * Whether to wrap the controls in a disabled `<fieldset>` while a submit is in flight, so no field changes mid-submit.
   * @default true
   */
  disableWhileSubmitting?: boolean;
  /**
   * How the form lays out its children. `"stack"`: a vertical flex
   * column spaced by `--form-field-gap` (the field-config density sets it;
   * 0.75rem when nothing does). `"none"`: no layout styles at all, for a
   * consumer that brings its own grid or spacing through `className`.
   * @default "stack"
   */
  layout?: FormLayout;
  /**
   * Submission integrity: renders a hidden honeypot input and refuses a
   * submit that fills it, comes faster than `minFillMs`, or fails your `check`,
   * after validation passes and before the handler — no handler code. The
   * refusal is the form's submit error (`code: "integrity"`, shown by
   * `Form.Status`); values are kept. `true` uses every default.
   */
  integrity?: FormIntegrity | boolean;
  /** Draws the help of the form's fields (over the `FieldConfigProvider`'s; a field's own `renderHelp` wins). See `RenderHelp`. */
  renderHelp?: RenderHelp;
  /** Where the help of the form's fields shows: `popover` (a "?" beside the label) or `inline` (under the field). */
  helpDisplay?: HelpDisplay;
  /** The fields, layout and buttons of the form. */
  children: ReactNode;
  /** Classes for the `<form>` element. */
  className?: string;
}
/** `<Form layout>` values: the built-in field stack, or no layout so `className` owns it. */
export type FormLayout = "stack" | "none";
/** A form action as React's `<form action>` accepts it (what `useActionState` returns). */
export type FormActionFn = (formData: FormData) => void | Promise<void>;
/** Gap I — the attribute `<Form.Submit intent>` puts on its button; `<Form>` reads it off the event's submitter. */
export declare const SUBMIT_INTENT_ATTR = "data-submit-intent";
declare function FormBase<T extends object, TOut, TResult = unknown>({ form, onSubmit, action, disableWhileSubmitting, layout, integrity, renderHelp, helpDisplay, children, className }: FormProps<T, TOut, TResult>): import("react/jsx-runtime").JSX.Element;
export interface FormSubmitProps {
  /** Label of the button. */
  children?: ReactNode;
  /** Classes for the button. */
  className?: string;
  /**
   * Whether to disable the button while the form has outstanding validation issues.
   * @default false
   */
  disableInvalid?: boolean;
  /**
   * Disable until the form is complete — every active required field filled and no
   * issue showing — WITHOUT showing messages first (`scopeStatus("").complete`), as
   * an app disables "Save" until an acknowledgement is ticked. Rules other than
   * `required` still run on click. Off, validate-on-click stays the default.
   * @default false
   */
  disableUntilComplete?: boolean;
  /** Override the disabled computation entirely. */
  disabled?: boolean;
  /** Text shown while the submit is in flight (validating or submitting). Default: `children`. */
  pendingLabel?: ReactNode;
  /**
   * Gap I — what this button means ("download" vs "save"): the handler reads it as
   * `ctx.intent`; never part of the payload. Enter in a field submits as the form's
   * FIRST submit button, as HTML does, so put the default action first.
   */
  intent?: string;
  /**
   * N11 — ask before submitting, mirroring a field's `confirm` (G1): the submit
   * starts only when this resolves true; false (or a rejection) leaves the form
   * untouched (status stays `idle`, nothing validated). Pass `() => ask({ ... })`
   * with `useConfirm()` for the styled dialog. Enter in a field goes through it
   * too: the browser "clicks" the default submit button. The button is busy and
   * disabled while the answer is pending.
   */
  confirm?: () => boolean | Promise<boolean>;
  /**
   * N11 — disable while a condition holds, mirroring a field's `disabledIf`
   * (`c.eq("plan", "free")`, `c.ctx("readOnly")`). Re-evaluated on every form
   * event; it adds to the busy/invalid/cooldown reasons and never replaces them.
   * `disabled` still overrides everything.
   */
  disabledIf?: Cond;
}
declare function FormSubmit({ children, className, disableInvalid, disableUntilComplete, disabled, disabledIf, pendingLabel, intent, confirm }: FormSubmitProps): import("react/jsx-runtime").JSX.Element;
/** How often the countdown re-reads the store while a cooldown runs (ms). */
export declare const RETRY_COUNTDOWN_TICK_MS = 1000;
/**
 * Whole seconds until the form may submit again after a rate limit (a
 * 429's `retryAfterMs`), 0 when it may submit now. Re-renders once a second
 * while counting and stops at 0; `Form.Submit` and `Form.Status` use it.
 */
export declare function useRetryCountdown(): number;
/** When a shown outcome goes away: on the next user edit (default), on the next submit, or never. */
export declare const STATUS_CLEAR_ON: readonly ["edit", "submit", "never"];
/** One of {@link STATUS_CLEAR_ON}: when `Form.Status` stops showing an outcome. */
export type StatusClearOn = (typeof STATUS_CLEAR_ON)[number];
export interface FormStatusProps<R = unknown> {
  /** Rendered after a successful submit, with what the handler returned. */
  success?: (result: R) => ReactNode;
  /**
   * Rendered after a failed submit (`error` or `conflict`). `retry` is set when
   * the error is retryable AND no cooldown runs; `retryIn` counts a 429's
   * Retry-After down in whole seconds (0 = none).
   */
  error?: (err: SubmitError, helpers: {
    retry?: () => void;
    conflict: boolean;
    retryIn: number;
  }) => ReactNode;
  /** Rendered while validating / submitting. */
  pending?: ReactNode;
  /** Rendered when client validation blocked the submit (fields show their own errors). */
  invalid?: ReactNode;
  /** Rendered while the form loads its record (`useForm({ load })`). */
  loading?: ReactNode;
  /** Rendered when that load failed; `retry` re-runs the loader. */
  loadError?: (error: unknown, retry: () => void) => ReactNode;
  /**
   * When a shown outcome goes away: on the next user edit, on the next submit, or never.
   * @default "edit"
   */
  clearOn?: StatusClearOn;
  /** Classes for the live region. */
  className?: string;
}
/**
 * The submit outcome, in an assertive live region that is always mounted (so
 * screen readers announce changes). On a form-level failure with no field
 * error it takes focus — otherwise such a failure goes unnoticed.
 */
declare function FormStatus<R = unknown>({ success, error, pending, invalid, loading, loadError, clearOn, className }: FormStatusProps<R>): import("react/jsx-runtime").JSX.Element;
export interface ErrorSummaryProps {
  /** Classes for the summary box. */
  className?: string;
  /** Heading text. Pass null to omit. Default: the catalog's `errorSummary.title`. */
  title?: ReactNode;
  /** Render one issue row. Default: a button that focuses the field. */
  renderIssue?: (issue: Issue, focus: (path: string) => boolean) => ReactNode;
}
/** The form's outstanding issues as a list whose items focus their field; renders nothing while the form is clean. Also `Form.ErrorSummary`. */
declare function ErrorSummary({ className, title, renderIssue }: ErrorSummaryProps): import("react/jsx-runtime").JSX.Element | null;
/**
 * The `<form>` element bound to a store, with `Form.Submit`, `Form.Status` and
 * `Form.ErrorSummary` attached so one import covers the form chrome. Lays its
 * children out as a vertical stack by default — see `FormProps.layout` and
 * STACK_STYLE for why the spacing is `gap`.
 */
export declare const Form: typeof FormBase & {
  Submit: typeof FormSubmit;
  Status: typeof FormStatus;
  ErrorSummary: typeof ErrorSummary;
};
export interface LiveRegionProps {
  /** The value to announce; each change is read out. */
  children: ReactNode;
  /**
   * How urgently changes are announced: `"polite"` waits for a pause, `"assertive"` interrupts.
   * @default "polite"
   */
  politeness?: "polite" | "assertive";
  /** Whether the region is visually hidden and kept for assistive tech only. */
  srOnly?: boolean;
  /** Classes for the region. */
  className?: string;
}
/** A `role="status"` live region; announce text by changing its children. `srOnly` keeps it for assistive tech only. */
export declare function LiveRegion({ children, politeness, srOnly, className }: LiveRegionProps): import("react/jsx-runtime").JSX.Element;
/**
 * Props for a FieldArray row wrapper so assistive tech announces it as a labelled
 * group ("Line item 2 of 3"). Spread onto the element wrapping a row's fields.
 */
export declare function rowGroupProps(label: string, index: number, total: number): {
  role: "group";
  "aria-label": string;
};
export interface FieldProps<V> {
  /** Path of the field in the form values. */
  name: string;
  /** Renders the control from the field's state and handlers. */
  children: (field: FieldApi<V>) => ReactNode;
}
declare function FieldBase<V = unknown>({ name, children }: FieldProps<V>): import("react/jsx-runtime").JSX.Element;
interface TextFieldProps {
  name: string;
  label?: string;
  placeholder?: string;
  type?: string;
}
declare function TextField({ name, label, placeholder, type }: TextFieldProps): import("react/jsx-runtime").JSX.Element;
/** Headless number input: stores a finite number or the `empty` value (default `undefined`), never NaN. */
declare function NumberField({ name, label, placeholder, empty }: TextFieldProps & {
  empty?: NumberEmpty;
}): import("react/jsx-runtime").JSX.Element;
/** Props of `Field.Display` — a read-only, model-registered view of a (usually derived) value. */
export interface DisplayFieldProps {
  /** Path of the value to show. */
  name: string;
  /** Visible label (in a FieldArray table cell the column header labels it instead). */
  label?: string;
  /** A named display format recorded in the model (`"usd"`, `"hours"`); AutoForm renders it, JSX passes `render`. */
  format?: string;
  /** How the value shows (presentation only, not in the model). Default: `String(value ?? "")`. */
  render?: (value: unknown) => ReactNode;
  /** Announce changes politely to screen readers (a recomputed total). */
  live?: boolean;
  /**
   * Rules on the shown (derived) value, recorded on the model's display node:
   * by design a derived value is validated like any field, not trusted. A failing
   * rule blocks submit and its message renders here (`data-display-error`).
   */
  rules?: Validator[];
  /** Non-blocking advisories on the shown value (`data-display-warning`). */
  warn?: Validator[];
  /** Classes for the wrapper. */
  className?: string;
}
declare function DisplayField({ name, label, format, render, live, rules, warn, className }: DisplayFieldProps): import("react/jsx-runtime").JSX.Element;
/** Render-prop field (`<Field name>{(f) => …}</Field>`) plus unstyled `Field.Text` / `Field.Number` / `Field.Display` shortcuts. */
export declare const Field: typeof FieldBase & {
  Text: typeof TextField;
  Number: typeof NumberField;
  Display: typeof DisplayField;
};
/** The `exit` prop of `<When>` / `<Variant>`: `true` for the defaults, or {@link ExitOptions}. */
export type ExitProp = boolean | ExitOptions;
/**
 * A conditional scope: compiles to a ScopeNode with `visibleIf`. Give `if` (any
 * condition expression), or the sugar `path` + `is` (equality; an array `is`
 * matches any of its values). `not` inverts.
 */
export interface WhenProps {
  /** Path of the field the sugar condition compares (with `is`). */
  path?: string;
  /** Value `path` must equal; an array matches any of its values. */
  is?: unknown;
  /** Condition expression; used instead of `path` + `is` when given. */
  if?: Cond;
  /** Whether to invert the condition. */
  not?: boolean;
  /**
   * Whether to unmount the branch while inactive (see ModelBranch: cheaper, but its nodes leave the JSX model).
   * @default false
   */
  lazy?: boolean;
  /**
   * Animate the hide (L2): the branch stays mounted with `data-state="exiting"`
   * until its CSS animations finish, keeping its values; `{ onExitComplete, timeoutMs }`
   * tune it. Not with `lazy` (a lazy branch unmounts at once).
   */
  exit?: ExitProp;
  /** The branch shown while the condition holds. */
  children: ReactNode;
}
/**
 * Show `children` while a condition holds: `path` + `is`, or an `if` expression (`not` inverts).
 * The branch is recorded in the model as a conditional, so hidden fields follow `whenHidden`
 * in the core rather than depending on whether React happens to mount them.
 */
export declare function When({ path, is, if: cond, not, lazy, exit, children }: WhenProps): import("react/jsx-runtime").JSX.Element;
/** <Variant of="path"> (or an expression) — compiles to a VariantNode; cases are its children. */
declare function VariantBase({ of, lazy, exit, whenHidden, children }: {
  /** Path of the discriminant field, or an expression that computes it. */
  of: string | Cond;
  /**
   * Whether to unmount inactive cases (their nodes leave the JSX model).
   * @default false
   */
  lazy?: boolean;
  /** Animate case switches (see `WhenProps.exit`). */
  exit?: ExitProp;
  /** Retention on switch for every field below (D9): `"clear"` (default) · `"keep"` · `"keep-and-send"`; a field's own wins. */
  whenHidden?: WhenHidden;
  /** The `<Variant.Case>` and `<Variant.Default>` branches. */
  children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/**
 * One case: active while the discriminant equals `is` (an array matches any of its values).
 * `defaults` seeds this branch's fields when it turns active (H5, `BranchDefaults`).
 */
declare function VariantCase({ is, defaults, children }: {
  is: unknown;
  defaults?: BranchDefaults;
  children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The fallback: active when no sibling <Variant.Case> matches (`defaults` as on a case). */
declare function VariantDefault({ defaults, children }: {
  defaults?: BranchDefaults;
  children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Switch child sets on the value at `of`: `Variant.Case is=…` per value, `Variant.Default` when none matches. */
export declare const Variant: typeof VariantBase & {
  Case: typeof VariantCase;
  Default: typeof VariantDefault;
};
//#endregion
export { ErrorSummary };