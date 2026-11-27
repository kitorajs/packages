import { useRender } from "@kitora/primitives/react";
import * as React from "react";
//#region src/kanban-card.d.ts
/** A kanban badge's colour. */
export type KanbanCardTone = 'default' | 'primary' | 'warning' | 'danger' | 'muted';
/** One tinted label on a card (a priority, a project). */
export interface KanbanCardBadge {
  /** The label's text. */
  label: string;
  /** The label's colour. @default "default" */
  tone?: KanbanCardTone;
}
/** The person a card is assigned to. */
export interface KanbanCardAssignee {
  /** The person's name: the avatar image's alt text, and the source of the initials. */
  name: string;
  /** The avatar image; without it the initials show. */
  avatarUrl?: string;
  /** The fallback text; without it the first letters of the first two words of `name`. */
  initials?: string;
}
/** One count in a card's meta row (comments, subtasks). */
export interface KanbanCardCount {
  /** The small icon before the number. */
  icon: React.ReactNode;
  /** The number. */
  value: string | number;
}
export interface KanbanCardBadgesProps extends React.ComponentProps<'div'> {
  /** Draws one tinted label per entry; `children` are drawn after them. */
  badges?: KanbanCardBadge[];
}
/** The row of tinted labels above the title (priority, project). */
export declare function KanbanCardBadges({ badges, className, children, ...props }: KanbanCardBadgesProps): import("react/jsx-runtime").JSX.Element;
/** The elements a kanban card's title can render as. */
export type KanbanCardTitleElement = 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';
export interface KanbanCardTitleProps extends React.HTMLAttributes<HTMLElement> {
  /** The element: the heading level that fits the page's outline. @default "h4" */
  as?: KanbanCardTitleElement;
}
/** The card's title, an `h4` unless `as` picks the level that fits the page. */
export declare function KanbanCardTitle({ as: Tag, className, ...props }: KanbanCardTitleProps): import("react/jsx-runtime").JSX.Element;
/** Two lines of secondary text under the title. */
export declare function KanbanCardDescription({ className, ...props }: React.ComponentProps<'p'>): import("react/jsx-runtime").JSX.Element;
/** The bottom row: meta on the start side, the assignee (or any end content) on the end side. */
export declare function KanbanCardFooter({ className, ...props }: React.ComponentProps<'div'>): import("react/jsx-runtime").JSX.Element;
export interface KanbanCardMetaProps extends React.ComponentProps<'div'> {
  /** The due date, already formatted ("Mar 4"). */
  due?: string;
  /** The counts after the due date, each an icon and a number. */
  count?: KanbanCardCount[];
}
/** Due date and counts (comments, subtasks) in small muted text; `children` after them. */
export declare function KanbanCardMeta({ due, count, className, children, ...props }: KanbanCardMetaProps): import("react/jsx-runtime").JSX.Element;
/** The assignee's small avatar (image, else initials). */
export declare function KanbanCardAssigneeAvatar({ assignee }: {
  /** The person to draw. */
  assignee: KanbanCardAssignee;
}): import("react/jsx-runtime").JSX.Element;
/** The card's state, written as `data-*` on the root and handed to a `render` function. */
export interface KanbanCardState extends Record<string, unknown> {
  /** Whether the card is the selected one. */
  selected: boolean;
}
export interface KanbanCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title' | 'onClick'> {
  /** The task's title. */
  title: React.ReactNode;
  /** Up to two lines of secondary text under the title. */
  description?: React.ReactNode;
  /** Tinted labels above the title. */
  badges?: KanbanCardBadge[];
  /** The person drawn as an avatar at the footer's end. */
  assignee?: KanbanCardAssignee;
  /** The due date, already formatted ("Mar 4"), in the footer. */
  due?: string;
  /** Counts in the footer (comments, subtasks), each an icon and a number. */
  count?: KanbanCardCount[];
  /** Renders the card as a link. */
  href?: string;
  /** Renders the card as a button (when there is no `href`). */
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** Whether the card is the selected one: a ring, `data-selected` and `aria-current="true"`. @default false */
  selected?: boolean;
  /** Full-bleed content above the badges (an image, a colour band). */
  cover?: React.ReactNode;
  /** The title's element. @default "h4" */
  titleAs?: KanbanCardTitleElement;
  /** Replace the root element (a router link, a custom button); the card's props are merged onto it. */
  render?: useRender.RenderProp<KanbanCardState>;
  /** The root element, for a board that registers the card as a draggable. */
  ref?: React.Ref<HTMLElement>;
  /** Extra content inside the card after the footer. */
  children?: React.ReactNode;
}
/** The preset: cover, badges, title, description and footer from props, on an `<a>`, `<button>` or `<div>` root. */
export declare function KanbanCard({ title, description, badges, assignee, due, count, href, onClick, className, selected, cover, titleAs, render, ref, children, ...props }: KanbanCardProps): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
//#endregion