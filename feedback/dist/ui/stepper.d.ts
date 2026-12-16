import { StepState, StepperOrientation } from "../core/stepper.js";
import "../core/index.js";
import { StepperController } from "../react/stepper.js";
import "../react/index.js";
import { ComponentProps, ReactNode } from "react";
//#region src/ui/stepper.d.ts
/** The list's accessible name when the host gives none. */
export declare const DEFAULT_STEPPER_LABEL = "Progress";
interface RootProps extends ComponentProps<"ol"> {
  /** The stepper model the parts read, from `useStepper()`. */
  readonly stepper: StepperController;
  /**
   * Whether the steps run in a row or a column.
   * @default "horizontal"
   */
  readonly orientation?: StepperOrientation;
}
/** The stepper's list (`<ol>`): gives the model and orientation to every `Stepper.Item` inside. */
declare function Root({ stepper, orientation, className, "aria-label": label, ...props }: RootProps): import("react/jsx-runtime").JSX.Element;
interface ItemProps extends ComponentProps<"li"> {
  /** This step's index in the stepper, from 0. */
  readonly index: number;
}
/** One step (`<li>`): reads its state from the model and gives it to the indicator, title, separator and trigger inside. */
declare function Item({ index, className, ...props }: ItemProps): import("react/jsx-runtime").JSX.Element;
/**
 * The step's button: selects the step when the navigation policy allows it, and is disabled otherwise. Wrap the indicator and the title
 * in it. A step that can be selected is one click target (`data-reachable`): the pointer cursor, a rounded hover fill, the title
 * underlined on hover and Button's focus ring (`STEP_TRIGGER_CLASS` / `STEP_TRIGGER_REACHABLE_CLASS` from `@kitora/ui/utils`, shared
 * with form's `WizardProgress`, reading the design-language `list` slot).
 */
declare function Trigger({ className, children, ...props }: Omit<ComponentProps<"button">, "onClick">): import("react/jsx-runtime").JSX.Element;
/** The step's circle: its number, a check when complete or a cross on error. */
declare function Indicator({ className, children }: {
  /** Classes on the circle. */
  readonly className?: string;
  /** Replaces the number, check or cross (an icon, a spinner). */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The step's name, dimmed while upcoming or disabled and red on error. */
declare function Title({ className, children, ...props }: ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** A smaller muted line under the step's title. */
declare function Description({ className, children, ...props }: ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** The line joining a step to the next, filled once the step is complete; nothing on the last step. */
declare function Separator({ className }: {
  /** Classes on the line. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The stepper's parts; `Steps` is built from these. */
export declare const Stepper: {
  readonly Root: typeof Root;
  readonly Item: typeof Item;
  readonly Trigger: typeof Trigger;
  readonly Indicator: typeof Indicator;
  readonly Title: typeof Title;
  readonly Description: typeof Description;
  readonly Separator: typeof Separator;
};
/** One step of the `Steps` preset: its title and an optional description line. */
export interface StepDefinition {
  readonly title: ReactNode;
  readonly description?: ReactNode;
}
/** A class per part of the `Steps` preset. */
export interface StepsClassNames {
  readonly root?: string;
  readonly item?: string;
  readonly trigger?: string;
  readonly indicator?: string;
  readonly title?: string;
  readonly description?: string;
  readonly separator?: string;
}
export interface StepsProps {
  /** The stepper model, from `useStepper()`. */
  readonly stepper: StepperController;
  /** The steps to draw, in order. */
  readonly steps: readonly StepDefinition[];
  /**
   * Whether the steps run in a row or a column.
   * @default "horizontal"
   */
  readonly orientation?: StepperOrientation;
  /** Replace the circle's inside (an icon per step, a spinner); default number / check / cross. */
  readonly renderIndicator?: (index: number, state: StepState) => ReactNode;
  /** The list's accessible name ("Checkout steps"); defaults to the Stepper root's "Progress". Name it when a page has more than one stepper. */
  readonly "aria-label"?: string;
  /** Classes on the list. */
  readonly className?: string;
  /** A class per part (root, item, trigger, indicator, title, description, separator). */
  readonly classNames?: StepsClassNames;
}
/** The ready-made stepper, built only from the `Stepper.*` parts: indicator, title and description per step, joined by lines. */
export declare function Steps({ stepper, steps, orientation, renderIndicator, "aria-label": label, className, classNames: cx }: StepsProps): import("react/jsx-runtime").JSX.Element;
export interface StepProgressProps {
  /** The steps, in order: a label and an optional description each. */
  readonly steps: readonly {
    readonly label: string;
    readonly description?: string;
  }[];
  /** Index of the current step; `steps.length` means all done. */
  readonly current: number;
  /** Index of a step that failed; it is drawn in the error state. */
  readonly errorAt?: number;
  /**
   * Whether the steps run in a row (label under each dot) or a column (label beside it).
   * @default "horizontal"
   */
  readonly orientation?: StepperOrientation;
  /** Replaces the numbered dot of each step (keep the box 24 px so the connector lines up). */
  readonly renderDot?: (state: StepState, index: number) => ReactNode;
  /** Classes on the list. */
  readonly className?: string;
  /**
   * A class per part (root, step, connector, dot, label, description).
   * @default {}
   */
  readonly classNames?: {
    readonly root?: string;
    readonly step?: string;
    readonly connector?: string;
    readonly dot?: string;
    readonly label?: string;
    readonly description?: string;
  };
}
/**
 * Read-only numbered steps (a checkout, an import job), built from the
 * `Stepper.Root`, `Item`, `Indicator` and `Separator` parts: label centred
 * under the dot when horizontal, beside it when vertical, and the state
 * spoken after each label.
 */
export declare function StepProgress({ steps, current, errorAt, orientation, renderDot, className, classNames }: StepProgressProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};