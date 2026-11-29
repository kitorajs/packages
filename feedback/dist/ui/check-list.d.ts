import { CheckStatus } from "../core/check-list.js";
import "../core/index.js";
import { ComponentProps, ReactNode } from "react";
import { BadgeTone } from "@kitora/display";
//#region src/ui/check-list.d.ts
/** The tone of each status in the kit's tone vocabulary (`BADGE_TONES`). */
export declare const CHECK_STATUS_TONE: Readonly<Record<CheckStatus, BadgeTone>>;
/** The heading levels a group heading can take. */
export type CheckListHeadingLevel = 2 | 3 | 4 | 5 | 6;
export interface CheckListProps extends ComponentProps<"ul"> {
  /** Replace the spoken names of the statuses (another language, or a domain's words: "Granted", "Missing"). */
  readonly labels?: Partial<Record<CheckStatus, string>>;
  /**
   * The level of every `CheckListGroup` heading inside.
   * @default 3
   */
  readonly headingLevel?: CheckListHeadingLevel;
}
/** The list (`<ul>`): `CheckListItem`s, or `CheckListGroup`s that each hold items under a heading. */
export declare function CheckList({ labels, headingLevel, className, children, ...props }: CheckListProps): import("react/jsx-runtime").JSX.Element;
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
export interface CheckListItemProps extends Omit<ComponentProps<"li">, "title"> {
  /** The check's result: its icon, colour and spoken name. */
  readonly status: CheckStatus;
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
 * Exposes `data-status`; `aria-busy` while running.
 */
export declare function CheckListItem({ status, title, description, action, className, classNames, ...props }: CheckListItemProps): import("react/jsx-runtime").JSX.Element;
//#endregion