import { CheckListStatus, CheckOutcome, CheckStatus } from "../core/check-list.js";
import "../core/index.js";
import { ComponentProps, ReactNode } from "react";
import { BadgeTone } from "@kitora/display";
//#region src/ui/check-list.d.ts
/** The tone of each status in the kit's tone vocabulary (`BADGE_TONES`). */
export declare const CHECK_STATUS_TONE: Readonly<Record<CheckStatus, BadgeTone>> & {
  /** @deprecated Read `elsewhere`. */
  readonly delegated: BadgeTone;
};
/** How one status looks and reads: a built-in's override, or an app's own status. */
export interface CheckStatusDefinition {
  /** The spoken (visually hidden) name read before the title ("Waived"). @default the status name */
  readonly label?: string;
  /** The tone of the icon, from the kit's tone vocabulary. @default "neutral" for an app status */
  readonly tone?: BadgeTone;
  /** The icon (decorative: the label speaks). @default a dash for an app status */
  readonly icon?: ReactNode;
  /** How the line counts in `summarizeChecks` (core). @default "neutral" for an app status */
  readonly outcome?: CheckOutcome;
}
/** The check list's app-wide defaults, read from `UIDefaultsProvider`'s `checkList` key (@kitora/ui/defaults). */
export interface CheckListDefaults {
  /** Spoken names per status, under each definition's own `label`. */
  readonly labels?: Readonly<Partial<Record<CheckListStatus, string>>>;
  /** Status definitions: app statuses, or a built-in's changed look. */
  readonly statuses?: Readonly<Record<string, CheckStatusDefinition>>;
}
declare module "@kitora/ui/defaults" {
  interface UIDefaults {
    /** `CheckList` (@kitora/feedback): status definitions (app statuses, a built-in's look) and their spoken names. */
    checkList?: CheckListDefaults;
  }
}
/** The heading levels a group heading can take. */
export type CheckListHeadingLevel = 2 | 3 | 4 | 5 | 6;
export interface CheckListProps extends ComponentProps<"ul"> {
  /** Replace the spoken names of the statuses (another language, or a domain's words: "Granted", "Missing"). */
  readonly labels?: Partial<Record<CheckListStatus, string>>;
  /**
   * Status definitions for this list: an app's own statuses (`{ waived: { label: "Waived", tone: "accent", icon } }`),
   * or a built-in's changed icon, tone or name. Merged over `UIDefaultsProvider`'s `checkList.statuses`.
   */
  readonly statuses?: Readonly<Record<string, CheckStatusDefinition>>;
  /**
   * The level of every `CheckListGroup` heading inside.
   * @default 3
   */
  readonly headingLevel?: CheckListHeadingLevel;
}
/** The list (`<ul>`): `CheckListItem`s, or `CheckListGroup`s that each hold items under a heading. */
export declare function CheckList({ labels, statuses, headingLevel, className, children, ...props }: CheckListProps): import("react/jsx-runtime").JSX.Element;
export interface CheckListGroupProps extends Omit<ComponentProps<"li">, "title"> {
  /** The section's heading ("Storage", "Warehouse"); it names the group's list. */
  readonly heading: ReactNode;
  /** The group's `CheckListItem`s. */
  readonly children: ReactNode;
  /** Classes per part, merged after each part's own. */
  readonly classNames?: {
    readonly heading?: string;
    readonly list?: string;
  };
}
/** A section of the list: a heading over its own list of items (an `<li>` of the outer list, so the groups stay in one list). */
export declare function CheckListGroup({ heading, children, className, classNames, ...props }: CheckListGroupProps): import("react/jsx-runtime").JSX.Element;
/** A status as drawn: its spoken name, tone, icon and how it counts, with every level applied. */
export interface ResolvedCheckStatus {
  readonly label: string;
  readonly tone: BadgeTone;
  readonly icon: ReactNode;
  readonly outcome: CheckOutcome;
}
/**
 * The status as a line inside a `CheckList` draws it: the line's own settings over the list's and the provider's
 * definitions, over the built-ins (an app status nobody defined reads its own name, neutral, with a dash).
 */
export declare function useCheckStatus(status: CheckListStatus, own?: CheckStatusDefinition): ResolvedCheckStatus;
export interface CheckListItemProps extends Omit<ComponentProps<"li">, "title"> {
  /** The check's result: a built-in status, or one the list or the app defines (its icon, colour and spoken name). */
  readonly status: CheckListStatus;
  /** This line's spoken status name, over the list's. */
  readonly statusLabel?: string;
  /** This line's status tone, over the list's. */
  readonly tone?: BadgeTone;
  /** This line's status icon, over the list's (decorative: the status name speaks). */
  readonly icon?: ReactNode;
  /** What was checked, one short line. */
  readonly title: ReactNode;
  /** The sentence under the title: what the result means or what to do (may hold a link or inline code). */
  readonly description?: ReactNode;
  /** A control at the line's end: "Check again", a link to the docs. */
  readonly action?: ReactNode;
  /** Classes per part, merged after each part's own. */
  readonly classNames?: {
    readonly icon?: string;
    readonly title?: string;
    readonly description?: string;
    readonly action?: string;
  };
}
/**
 * One check's line (`<li>`): status icon, title, the description under the title, and an optional action at the end.
 * Exposes `data-status`, `data-tone` and `data-outcome`; `aria-busy` while running.
 */
export declare function CheckListItem({ status, statusLabel, tone: toneProp, icon: iconProp, title, description, action, className, classNames, ...props }: CheckListItemProps): import("react/jsx-runtime").JSX.Element;
//#endregion