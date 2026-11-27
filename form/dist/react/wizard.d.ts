import { Cond } from "../core/model/types.js";
import { SubmitError } from "../core/submit-error.js";
import { FormStore } from "../core/store.js";
import { ErrorSource } from "../core/map-errors.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/react/wizard.d.ts
/**
 * English button / landmark text — a view of the catalog's `wizard.*` keys
 * (core/messages.ts), kept for callers that read it. The wizard itself uses
 * the form's locale; every text is also overridable through props.
 */
export declare const WIZARD_LABELS: {
  readonly next: "Next";
  readonly back: "Back";
  readonly submit: "Submit";
  readonly progress: "Progress";
};
/**
 * Where the current step id is mirrored. The kit holds
 * only this interface (and a router-free search-param one); a router adapter
 * (TanStack Router `$step` param) belongs to app code, keeping `react/`
 * router-free.
 */
export interface StepUrlAdapter {
  read(): string | undefined;
  write(id: string): void;
}
/** Mirror the step into `?param=` with the History API (no router). Safe on the server (reads undefined, writes nothing). */
export declare function createSearchParamStepAdapter(param?: string): StepUrlAdapter;
/** Where a path adapter reads and writes the location; defaults to `window.location` + the History API. */
export interface StepPathHistory {
  pathname(): string;
  replace(pathname: string): void;
}
/**
 * Mirror the step as the path segment after `base` (`/signup` → `/signup/account`),
 * the `url="path"` mode. The app's router must serve `base/*` (a splat route) so a
 * reload or a shared link lands; `history` swaps the location source (a router's
 * own navigate, or an in-memory one in tests and demos).
 */
export declare function createPathStepAdapter(base: string, history?: StepPathHistory): StepUrlAdapter;
/** One step as the wizard tracks it. */
export interface WizardStepInfo {
  id: string;
  label: string;
  scope?: string;
  /** False when the step's `visibleIf` does not hold (skipped, hidden from progress). */
  active: boolean;
  /**
   * N11 — false for a step declared `progress={false}`: navigable like any other
   * (it stays in {@link WizardApi.steps}) but left out of the progress chrome
   * ({@link WizardApi.progressSteps}) and never passed to `renderStep`. Omitted = shown.
   */
  progress?: boolean;
}
/** Where a step stands for {@link WizardProps.renderStep}: passed (or skipped), shown now, or still ahead. */
export declare const WIZARD_STEP_STATES: readonly ["done", "current", "todo"];
/** One of {@link WIZARD_STEP_STATES}: where a step stands relative to the current one. */
export type WizardStepState = (typeof WIZARD_STEP_STATES)[number];
/**
 * N11 — lays out one active step with its own chrome (an accordion header, a
 * vertical stepper row). `body` is the step's content element: place it on
 * EVERY call, in the same spot. It shows only while the step is current, and
 * keeping it placed keeps the step's fields mounted (the model needs them);
 * never write `state === "current" && body`.
 */
export type RenderWizardStep = (step: WizardStepInfo, body: ReactNode, state: WizardStepState, wizard: WizardApi) => ReactNode;
/** The outcome of {@link WizardApi.next}: `error` is set only when `onStepComplete` failed. */
export interface StepAdvance {
  moved: boolean;
  error?: SubmitError;
}
/** What chrome (progress, nav) and custom step UIs read from the wizard. */
export interface WizardApi {
  /** Active steps, in order: what Next / Back / goTo move through. */
  steps: readonly WizardStepInfo[];
  /**
   * N11 — the active steps progress chrome shows: `steps` minus those declared
   * `progress={false}` (an intro or a choice page shown as its own page). Chrome
   * numbers and counts these; the current step may be absent from it.
   */
  progressSteps: readonly WizardStepInfo[];
  current: WizardStepInfo | undefined;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  /**
   * Validate the current step, run `onStepComplete`, and move to the next active
   * one (or complete, legacy mode). Resolves `{ moved: true }` when it moved, and
   * `{ moved: false }` when the step was invalid, a commit was already running, or
   * the commit failed — then with `error` (also kept in {@link WizardApi.stepError}),
   * so a caller inside a dialog can rethrow it to its own status. NEVER rejects:
   * chrome can call it with `void`.
   */
  next(): Promise<StepAdvance>;
  /** True while `onStepComplete` runs for the current step (Next shows busy; a second Next is ignored). */
  pending: boolean;
  /**
   * The last failed step commit, normalised to a SubmitError (a thrown SubmitError
   * as is, anything else through `mapErrors` with the wizard's `errorSources`);
   * its `fields` were applied as server errors. Cleared when the next attempt
   * starts or the wizard moves.
   */
  stepError: SubmitError | null;
  /**
   * The current step is complete — every active required field in it filled and no
   * issue showing — read silently (no messages), for chrome that disables Next until
   * then (`WizardNav disableUntilComplete`).
   */
  stepComplete: boolean;
  back(): void;
  /** Jump to an earlier step, or forward to a reachable one ({@link WizardApi.canGoTo}). */
  goTo(id: string): void;
  /**
   * G7: the step is complete — the server said so (`completed`) or Next passed it
   * in this session. Monotonic: a later local edit never un-completes a step.
   */
  isComplete(id: string): boolean;
  /** The step can be opened now: an earlier one, the current one, or one whose every earlier step is complete (any step with `order="free"`). */
  canGoTo(id: string): boolean;
  /**
   * Gap K — skip a step (default: the current one) WITHOUT validating it and without
   * `onStepComplete`: it counts as complete for progress and `canGoTo`, its fields stop
   * counting for the submit (inactive, values kept) and the wizard moves on. Passing
   * the step with Next later clears the skip. No-op while a step commit runs.
   */
  skip(id?: string): void;
  /** Gap K — the step was skipped (and not passed with Next since). */
  isSkipped(id: string): boolean;
  /** Gap K — every active step is complete or skipped (a free-order checklist's "all done"). */
  allComplete: boolean;
  /** Gap K — `"linear"` (default: steps open in order) or `"free"` (any step opens; Next goes to the first open one). */
  order: WizardOrder;
  /** Legacy `<Wizard steps>` mode: the last step's button completes via `onComplete` instead of `Form.Submit`. */
  legacy: boolean;
  labels: {
    next: ReactNode;
    back: ReactNode;
    submit: ReactNode;
    progress: string;
  };
}
/**
 * Gap K — how steps may be opened. Closed set:
 * - `linear` — in order: a step opens once every earlier one is complete (the default)
 * - `free` — any active step opens at any time (a checklist); Next goes to the first step not yet complete or skipped
 */
export declare const WIZARD_ORDERS: readonly ["linear", "free"];
/** One of {@link WIZARD_ORDERS}: whether steps open in order or freely. */
export type WizardOrder = (typeof WIZARD_ORDERS)[number];
/** The wizard around this component (chrome, custom nav). */
export declare function useWizard(): WizardApi;
/** A step of the legacy data-driven wizard API (use `<Wizard.Step>` elements instead). */
export interface WizardStep {
  /** Unique step id. */
  id: string;
  /** Step title shown in the progress. */
  label: string;
  /** Path prefix validated before leaving this step (e.g. "account"). */
  scope?: string;
}
/** What the legacy wizard's render function receives: the current step and where it sits. */
export interface WizardRenderArgs {
  /** The step shown now. */
  step: WizardStep;
  /** Zero-based index of the current step. */
  index: number;
  /** Number of steps. */
  count: number;
}
/** The slice of a store the legacy API took explicitly. */
export type WizardForm = Pick<FormStore<object>, "validate">;
export interface WizardProps {
  /** `<Wizard.Step>` elements (or, legacy, a render function with `steps`). */
  children: ReactNode | ((args: WizardRenderArgs) => ReactNode);
  /**
   * Mirror the current step: `"search"` uses `?{param}=`, `"path"` the segment after
   * `basePath` (both History API, see {@link createPathStepAdapter}); pass `adapter` for a router.
   */
  url?: "search" | "path";
  /**
   * Query parameter that holds the step id, for `url="search"`.
   * @default "step"
   */
  param?: string;
  /** The route the wizard lives on, for `url="path"` (required there). */
  basePath?: string;
  /** Custom URL sync for the current step (a router adapter); overrides `url`. */
  adapter?: StepUrlAdapter;
  /**
   * G7 — server-seeded progress: ids of the steps the server already records as
   * complete. The wizard opens at the first active step not in it (unless a URL
   * or draft step says otherwise), never re-validates these steps on landing,
   * marks them done in the progress and lets the user jump forward to any step
   * whose earlier steps are all complete. Progress only grows: an id dropped
   * from a later `completed` (a stale refetch) or a local edit that makes a done
   * step invalid does not move it back — the submit still validates everything.
   */
  completed?: readonly string[];
  /**
   * Gap K — `"free"` lets any step open in any order (see {@link WizardOrder}).
   * @default "linear"
   */
  order?: WizardOrder;
  /**
   * Called after a step validates, with that step's payload; the step's baseline then advances (S4 per-step commit).
   * A throw keeps the wizard on the step and becomes {@link WizardApi.stepError} (no unhandled rejection).
   */
  onStepComplete?: (id: string, payload: unknown) => void | Promise<void>;
  /**
   * Wire shapes a failed `onStepComplete` is read with (`mapErrors` sources). Default: the
   * server's message, form-level. Pass a backend adapter (`@kitora/form/sources`) to land
   * its field issues on the step's fields.
   */
  errorSources?: readonly ErrorSource[];
  /** Progress UI; default a plain `<ol>`. Pass the styled `WizardProgress`, or `null` for none. */
  progress?: ReactNode;
  /** Nav UI; default plain Back / Next / Submit. Pass the styled `WizardNav`, or `null`. */
  nav?: ReactNode;
  /**
   * N11 — wrap every active step in its own chrome, in order (see {@link RenderWizardStep}):
   * an accordion shows each step's header with only the current body open between them.
   * Usually paired with `progress={null}`.
   */
  renderStep?: RenderWizardStep;
  /** Label of the Next button; the catalog's `wizard.next` when omitted. */
  nextLabel?: ReactNode;
  /** Label of the Back button; the catalog's `wizard.back` when omitted. */
  backLabel?: ReactNode;
  /** Label of the last step's submit button; the catalog's `wizard.submit` when omitted. */
  submitLabel?: ReactNode;
  /**
   * Steps as data, for the render-function children.
   * @deprecated legacy API: steps as data + a render function.
   */
  steps?: WizardStep[];
  /**
   * The store whose `validate` runs on Next.
   * @deprecated legacy API: the form is read from `<Form>` now.
   */
  form?: WizardForm;
  /**
   * Called when Submit is pressed on the last step.
   * @deprecated legacy API: use `<Form onSubmit>` + `Form.Status`.
   */
  onComplete?: () => void | Promise<void>;
}
export interface WizardStepProps {
  /** Unique step id (also what the URL and `completed` name). */
  id: string;
  /** Step title shown in the progress. */
  label: string;
  /** Path prefix: children's relative names resolve under it; the subset validated on Next. */
  scope?: string;
  /** A model condition: the step (and its fields) is inactive while it does not hold. */
  visibleIf?: Cond;
  /**
   * N11 — `false` keeps the step out of the progress chrome and out of `renderStep`
   * (it renders bare, as its own page) while Next / Back still move through it.
   * @default true
   */
  progress?: boolean;
  /** The step's fields and content. */
  children?: ReactNode;
}
/**
 * A failed step commit as the wizard reports it. A SubmitError keeps its fields and
 * code; any other throw is read by `sources` (`mapErrors`); a throw no source
 * recognises becomes the default message with code `unknown`, so the wizard always
 * has something to show instead of an unhandled rejection.
 */
export declare function stepFailure(e: unknown, sources?: readonly ErrorSource[]): SubmitError;
declare function WizardBase(props: WizardProps): import("react/jsx-runtime").JSX.Element;
/**
 * One step. Registers a `step` node (id, label, scope, visibleIf) whose
 * children are relative to `scope`; its content stays mounted and is shown
 * only while it is the current step.
 */
declare function WizardStepView({ id, label, scope, visibleIf, children }: WizardStepProps): import("react/jsx-runtime").JSX.Element;
/** Plain progress list: completed steps are buttons back to themselves. */
declare function PlainProgress(): import("react/jsx-runtime").JSX.Element;
/** Plain Back / Next; `Form.Submit` on the last step (legacy: a completing button). */
declare function PlainNav(): import("react/jsx-runtime").JSX.Element;
/** One summarised field: its label, concrete path and value. */
export interface SummaryRow {
  path: string;
  label: string;
  value: unknown;
  /** A password field or one marked `sensitive`: the default summary shows {@link SUMMARY_MASK}, never the value. */
  secret: boolean;
}
/** What the review summary shows for a secret (password / sensitive) field that has a value. */
export declare const SUMMARY_MASK = "••••••••";
/** One summarised step (or the whole form, `stepId` undefined, when it has no steps). */
export interface SummarySection {
  stepId?: string;
  label?: string;
  rows: SummaryRow[];
}
export interface WizardSummaryProps {
  /** Render one value (e.g. with the catalog's `ReadOnlyValue`); default plain text. */
  format?: (row: SummaryRow) => ReactNode;
  /** Label of each step's Edit button; the catalog's `wizard.edit` when omitted. */
  editLabel?: ReactNode;
  /** Classes for the summary root. */
  className?: string;
}
/**
 * Review step (F13): label → value for every active field of the form, grouped
 * by step, each step with an "Edit" button that jumps back to it. Steps after
 * the current one and the step it renders in are included; inactive steps and
 * hidden fields are not.
 */
declare function WizardSummary({ format, editLabel, className }: WizardSummaryProps): import("react/jsx-runtime").JSX.Element;
/** The wizard: `<Wizard>` + `<Wizard.Step>` + `<Wizard.Summary>`; `Wizard.Progress` / `Wizard.Nav` are the plain chrome. */
export declare const Wizard: typeof WizardBase & {
  Step: typeof WizardStepView;
  Summary: typeof WizardSummary;
  Progress: typeof PlainProgress;
  Nav: typeof PlainNav;
};
//#endregion
export {};