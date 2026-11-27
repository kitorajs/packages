import { ChecklistItem } from "../core/checklist.js";
import "../core/index.js";
import { ChecklistController } from "../react/checklist.js";
import "../react/index.js";
import { TourMessages } from "./messages.js";
import { ComponentProps, ReactNode } from "react";
//#region src/ui/checklist.d.ts
interface RootProps extends ComponentProps<"section"> {
  /** The controller from `useChecklist` that every part reads. */
  readonly checklist: ChecklistController;
  /** Overrides for the built-in texts. */
  readonly messages?: Partial<TourMessages>;
}
/** The checklist card's root `<section>`: hands the controller and messages to every `Checklist.*` part inside it. */
declare function Root({ checklist, messages, className, children, ...props }: RootProps): import("react/jsx-runtime").JSX.Element;
/** The card's top row, holding the title, count and buttons. */
declare function Header({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The checklist's heading; shows the "Get started" text unless given children. */
declare function Title({ className, children, ...props }: ComponentProps<"h2">): import("react/jsx-runtime").JSX.Element;
/** The required tasks done out of all required tasks ("2/5"). */
declare function Count({ className, ...props }: ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** The chevron button that collapses or expands the task list. */
declare function Collapse({ className }: {
  /** Class for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The × button that dismisses the checklist. */
declare function Dismiss({ className }: {
  /** Class for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A progress bar over the required tasks. */
declare function Bar({ className }: {
  /** Class for the bar's wrapper. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ChecklistItemState {
  /** Whether the task is done. */
  readonly done: boolean;
  /** The next open task: drawn expanded. */
  readonly next: boolean;
}
/** The task list; calls its render function once per task with the task's state, and renders nothing while collapsed. */
declare function Items({ children, className }: {
  /** Renders one row, with the task and its state; usually returns a `Checklist.Item`. */
  readonly children: (item: ChecklistItem, state: ChecklistItemState) => ReactNode;
  /** Class for the list. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
interface ItemProps {
  /** The task this row shows. */
  readonly item: ChecklistItem;
  /** Whether the task is done and whether it is the next open one, from `Checklist.Items`. */
  readonly state: ChecklistItemState;
  /** The button that does the task (start a tour, open a dialog); shown on the next task. */
  readonly action?: ReactNode;
  /**
   * Whether the user can tick it by hand; false draws a read-only tick the host drives.
   * @default true
   */
  readonly manual?: boolean;
  /** Class for the row. */
  readonly className?: string;
}
/** One task row: a tick box, the title, and on the next open task its description and action. */
declare function Item({ item, state, action, manual, className }: ItemProps): import("react/jsx-runtime").JSX.Element;
/** The "all done" line, shown once every required task is ticked and the list is expanded. */
declare function Complete({ className, children }: {
  /** Class for the line. */
  readonly className?: string;
  /** The text to show; the built-in "all done" text when left out. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** The checklist's parts; `OnboardingChecklist` is built from these. */
export declare const Checklist: {
  readonly Root: typeof Root;
  readonly Header: typeof Header;
  readonly Title: typeof Title;
  readonly Count: typeof Count;
  readonly Collapse: typeof Collapse;
  readonly Dismiss: typeof Dismiss;
  readonly Bar: typeof Bar;
  readonly Items: typeof Items;
  readonly Item: typeof Item;
  readonly Complete: typeof Complete;
};
/** A class per part of the `OnboardingChecklist` preset. */
export interface OnboardingChecklistClassNames {
  readonly root?: string;
  readonly header?: string;
  readonly title?: string;
  readonly count?: string;
  readonly collapse?: string;
  readonly dismiss?: string;
  readonly bar?: string;
  readonly items?: string;
  readonly item?: string;
  readonly complete?: string;
}
export interface OnboardingChecklistProps {
  /** The controller from `useChecklist`. */
  readonly checklist: ChecklistController;
  /** Heading of the card; the "Get started" text when left out. */
  readonly title?: ReactNode;
  /** The action for a task (a button that starts its tour, opens its dialog). */
  readonly renderAction?: (item: ChecklistItem) => ReactNode;
  /** Replace a whole row; the default is `<Checklist.Item>` with `renderAction`. */
  readonly renderItem?: (item: ChecklistItem, state: ChecklistItemState) => ReactNode;
  /** Whether the user can tick a task by hand; each row's own default applies when left out. */
  readonly manual?: boolean;
  /** Overrides for the built-in texts. */
  readonly messages?: Partial<TourMessages>;
  /** Class for the card root. */
  readonly className?: string;
  /** A class per part of the preset. */
  readonly classNames?: OnboardingChecklistClassNames;
}
/** The ready-made checklist card, built only from the `Checklist.*` parts. Renders nothing once dismissed (restore with `checklist.restore()`). */
export declare function OnboardingChecklist({ checklist, title, renderAction, renderItem, manual, messages, className, classNames: cx }: OnboardingChecklistProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
export {};