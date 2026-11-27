import { DisclosureOptions } from "../react/use-disclosure.js";
import "../react/index.js";
import { HTMLAttributes, ReactNode } from "react";
//#region src/ui/trace.d.ts
/** "4.2s", "1m 3s": short durations for reasoning, tool and step timings. */
export declare function formatDuration(ms: number): string;
/** Where a step is in its life. */
export type TraceStatus = "pending" | "running" | "done" | "error" | "skipped";
/** The one status map: the word for each status and the tinted badge `ToolCallCard` draws it in. */
export declare const TRACE_STATUS: Readonly<Record<TraceStatus, {
  readonly label: string;
  readonly className: string;
  readonly iconClassName: string;
}>>;
/** A tool call's status as a step status (`result` is `done`). */
export declare function toolStepStatus(status: "pending" | "running" | "result" | "error"): TraceStatus;
/** The status icon (decorative: the status is always also in text). Spins while running, unless the reader asked for less motion. */
export declare function TraceStatusIcon({ status, className }: {
  /** The status to draw. */
  readonly status: TraceStatus;
  /** Classes for the icon (its size). */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The status of a list of steps: failed if one failed, running while one runs or some are done and some wait, done when all are. */
export declare function traceStatusOf(statuses: readonly TraceStatus[]): TraceStatus;
export interface TraceProps extends Omit<HTMLAttributes<HTMLOListElement>, "children"> {
  /** The list's accessible name. @default "Steps" */
  readonly label?: string;
  /** The steps as data (the preset); each open while it runs until the reader toggles it. Ignored when `children` is given. */
  readonly steps?: readonly TraceStepData[];
  /** The whole trace's status, written as `data-state`; derived from `steps` when omitted. */
  readonly status?: TraceStatus;
  /** `TraceStep`s (or `TraceSubagent`s) in order. */
  readonly children?: ReactNode;
}
/** An ordered list of steps: compose `TraceStep`s, or pass `steps` as data. */
export declare function Trace({ label, steps, status, className, children, ...props }: TraceProps): import("react/jsx-runtime").JSX.Element;
/** One step as data, for `<Trace steps>` and the presets. */
export interface TraceStepData {
  readonly id: string;
  readonly title: ReactNode;
  readonly status: TraceStatus;
  readonly description?: ReactNode;
  /** Replaces the status icon. */
  readonly icon?: ReactNode;
  /** Epoch ms the step started; with `endedAt` (or the clock while running) gives the duration. */
  readonly startedAt?: number;
  /** Epoch ms the step ended; left out while it runs. */
  readonly endedAt?: number;
  /** Folded detail (arguments, output, text), drawn in a `TraceDetail`. */
  readonly detail?: ReactNode;
  /** Nested steps, folded under this one. */
  readonly children?: readonly TraceStepData[];
}
export interface TraceStepProps extends DisclosureOptions, Omit<HTMLAttributes<HTMLElement>, "title" | "children" | "defaultValue"> {
  /** Where the step is. @default "pending" */
  readonly status?: TraceStatus;
  /** What the step does ("Searched the web"); shimmers while running. */
  readonly title: ReactNode;
  /** One line under the title ("12 results"); wraps. */
  readonly description?: ReactNode;
  /** Replaces the status icon (decorative). */
  readonly icon?: ReactNode;
  /** Epoch ms the step started; the duration shows from here to `endedAt`, ticking while it runs. */
  readonly startedAt?: number;
  /** Epoch ms the step ended; left out while it runs, so the duration ticks. */
  readonly endedAt?: number;
  /** The status word read after the title by screen readers; `false` when the title already says it. @default the `TRACE_STATUS` label */
  readonly statusLabel?: string | false;
  /** `TraceDetail` and / or `TraceSteps`: makes the step a disclosure. */
  readonly children?: ReactNode;
}
/** One step: icon, title (shimmering while running), status in text, duration, description, and folded detail or nested steps. */
export declare function TraceStep({ status, title, description, icon, startedAt, endedAt, statusLabel, open: openProp, defaultOpen, onOpenChange, className, children, ...props }: TraceStepProps): import("react/jsx-runtime").JSX.Element;
/** A step's folded detail (arguments, output, thinking text): muted, on the indent line. */
export declare function TraceDetail({ className, ...props }: HTMLAttributes<HTMLDivElement>): import("react/jsx-runtime").JSX.Element;
/** Nested steps under a step, on the indent line. */
export declare function TraceSteps({ label, className, ...props }: HTMLAttributes<HTMLOListElement> & {
  /** The nested list's accessible name, when it needs one of its own. */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** One step of a plan. */
export interface TracePlanStep {
  readonly id: string;
  readonly title: ReactNode;
  readonly status: TraceStatus;
  readonly description?: ReactNode;
}
export interface TracePlanProps {
  /** The plan's steps, in order. */
  readonly steps: readonly TracePlanStep[];
  /** The heading over the plan. @default "Plan" */
  readonly title?: ReactNode;
  /** The list's accessible name. @default "Plan" */
  readonly label?: string;
  /** Shows "3 of 5 done" by the heading. @default true */
  readonly progress?: boolean;
  /** Reads "Step 3 of 5 done" politely as steps finish; only for a plan outside a transcript (which announces on its own). @default false */
  readonly announce?: boolean;
  /** Classes for the plan's card. */
  readonly className?: string;
}
/** A numbered plan with its progress: waiting steps show their number, the others their status icon. */
export declare function TracePlan({ steps, title, label, progress, announce, className }: TracePlanProps): import("react/jsx-runtime").JSX.Element;
/** One item of a work queue. */
export interface TraceQueueItem {
  readonly id: string;
  readonly title: ReactNode;
  readonly status: "queued" | "running" | "done" | "error";
  readonly description?: ReactNode;
}
export interface TraceQueueProps {
  /** The queue's items, in order. */
  readonly items: readonly TraceQueueItem[];
  /** The heading over the queue. @default "Queue" */
  readonly title?: ReactNode;
  /** The list's accessible name. @default "Queue" */
  readonly label?: string;
  /** Classes for the queue's card. */
  readonly className?: string;
}
/** A work queue: finished items fold into one "3 done" step, then the running and failed ones, then the queued ones. */
export declare function TraceQueue({ items, title, label, className }: TraceQueueProps): import("react/jsx-runtime").JSX.Element;
export interface TraceSubagentProps extends DisclosureOptions {
  /** The subagent's name ("Explore"). */
  readonly name: ReactNode;
  /** Its avatar or icon (decorative); default a bot glyph. */
  readonly avatar?: ReactNode;
  /** Its steps, folded under it as a nested trace. */
  readonly steps: readonly TraceStepData[];
  /** One line under the name ("Explored 12 files · 34s"). */
  readonly summary?: ReactNode;
  /** Its status; derived from `steps` when omitted. */
  readonly status?: TraceStatus;
  /** Epoch ms it started, for its duration. */
  readonly startedAt?: number;
  /** Epoch ms it ended; left out while it runs. */
  readonly endedAt?: number;
  /** Classes for the step. */
  readonly className?: string;
}
/** A subagent as one step whose detail is its own trace; open while it runs until the reader toggles it. */
export declare function TraceSubagent({ name, avatar, steps, summary, status, startedAt, endedAt, open, defaultOpen, onOpenChange, className }: TraceSubagentProps): import("react/jsx-runtime").JSX.Element;
//#endregion