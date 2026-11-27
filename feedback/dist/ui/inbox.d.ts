import { InboxNotification, InboxStore, InboxTimeFormatter } from "../core/inbox.js";
import "../core/index.js";
import { InboxView, UseInboxViewOptions } from "../react/inbox.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/inbox.d.ts
/** A class per part of the inbox, merged after the part's own classes. */
export interface InboxClassNames {
  readonly root?: string;
  readonly header?: string;
  readonly tabs?: string;
  readonly tab?: string;
  readonly items?: string;
  readonly dayLabel?: string;
  readonly item?: string;
  readonly empty?: string;
}
/** One inbox tab: a group id and its label. */
export interface InboxGroup {
  readonly id: string;
  readonly label: string;
}
interface InboxContextValue extends InboxView {
  readonly classNames: InboxClassNames;
}
/** The inbox view a part is inside; parts throw outside `Inbox.Root`. */
export declare function useInboxContext(): InboxContextValue;
export interface InboxRootProps extends UseInboxViewOptions {
  /** The parts: `Inbox.Header`, `.Tabs`, `.Items` or your own markup. */
  readonly children: ReactNode;
  /** Classes on the root column. */
  readonly className?: string;
  /**
   * A class per part, read by every part inside.
   * @default {}
   */
  readonly classNames?: InboxClassNames;
}
/** The root of a notification centre: runs the inbox view (tab, unread filter) and gives it to every part inside. */
declare function Root({ children, className, classNames, ...options }: InboxRootProps): import("react/jsx-runtime").JSX.Element;
/** The header row: a title, the unread count, and its children (the controls) on the right. */
declare function Header({ title, children, className }: {
  /**
   * The heading text.
   * @default "Notifications"
   */
  readonly title?: ReactNode;
  /** The controls on the right (`Inbox.UnreadToggle`, `Inbox.MarkAllRead`). */
  readonly children?: ReactNode;
  /** Classes on the header row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A checkbox that shows only unread rows when checked. */
declare function UnreadToggle({ label, className }: {
  /**
   * The checkbox's label.
   * @default "Unread"
   */
  readonly label?: ReactNode;
  /** Classes on the label wrapping the checkbox. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Marks every row in the current tab read. */
declare function MarkAllRead({ label, className }: {
  /**
   * The button's text.
   * @default "Mark all read"
   */
  readonly label?: ReactNode;
  /** Classes on the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** All plus one tab per group, each with its unread count, on the @kitora/ui Tabs (arrow keys included). Nothing when `groups` is empty. */
declare function Tabs({ groups, allLabel, className }: {
  /** The group tabs after "All", in order, with their labels. */
  readonly groups: readonly InboxGroup[];
  /**
   * The label of the tab that shows every group.
   * @default "All"
   */
  readonly allLabel?: string;
  /** Classes on the tab row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
export interface InboxItemsProps {
  /**
   * Clock for "5m" labels and day groups, epoch ms; tests and demos pin it.
   * @default Date.now()
   */
  readonly now?: number;
  /**
   * Time label formatter.
   * @default `relativeTime`
   */
  readonly formatTime?: InboxTimeFormatter;
  /** Draws one row; default {@link Item}. */
  readonly renderItem?: (n: InboxNotification, ctx: {
    readonly now: number;
    readonly formatTime: InboxTimeFormatter;
  }) => ReactNode;
  /** Called when a row is clicked (after it is marked read), with its notification. */
  readonly onOpen?: (n: InboxNotification) => void;
  /** Shown when the current view is empty. */
  readonly empty?: ReactNode;
  /** Classes on the scrolling list. */
  readonly className?: string;
}
/** The scrolling list, bucketed by day. */
declare function Items({ now: nowProp, formatTime: formatTimeProp, renderItem, onOpen, empty, className }: InboxItemsProps): import("react/jsx-runtime").JSX.Element;
export interface InboxItemProps {
  /** The notification this row draws. */
  readonly notification: InboxNotification;
  /** The current time, epoch ms, for the time label. */
  readonly now: number;
  /**
   * Time label formatter.
   * @default `relativeTime`
   */
  readonly formatTime?: InboxTimeFormatter;
  /** Called when the row is clicked (after it is marked read), with its notification. */
  readonly onOpen?: (n: InboxNotification) => void;
  /** Classes on the row. */
  readonly className?: string;
}
/** The default row: avatar with a tone dot, title, body, time, and read / remove on hover. */
declare function Item({ notification: n, now, formatTime: formatTimeProp, onOpen, className }: InboxItemProps): import("react/jsx-runtime").JSX.Element;
/** The compound inbox parts. */
export declare const Inbox: {
  readonly Root: typeof Root;
  readonly Header: typeof Header;
  readonly UnreadToggle: typeof UnreadToggle;
  readonly MarkAllRead: typeof MarkAllRead;
  readonly Tabs: typeof Tabs;
  readonly Items: typeof Items;
  readonly Item: typeof Item;
};
export interface NotificationListProps extends Omit<UseInboxViewOptions, "store">, Omit<InboxItemsProps, "className"> {
  /** The inbox store to show, from `createInboxStore()`. */
  readonly store: InboxStore;
  /** Group tabs to show, in order, with their labels; omit for one "All" list. */
  readonly groups?: readonly InboxGroup[];
  /** Classes on the list's root (on `NotificationBell`, on the bell button). */
  readonly className?: string;
  /** A class per part of the list. */
  readonly classNames?: InboxClassNames;
}
/** The preset inbox list, built only from {@link Inbox} parts: header with the filter and mark-all, group tabs, day groups. */
export declare function NotificationList({ store, groups, now, formatTime, renderItem, onOpen, empty, className, classNames, ...view }: NotificationListProps): import("react/jsx-runtime").JSX.Element;
export interface NotificationBellProps extends NotificationListProps {
  /**
   * Whether the badge is a dot instead of the number.
   * @default false
   */
  readonly dot?: boolean;
  /**
   * How the popover lines up with the bell.
   * @default "end"
   */
  readonly align?: "start" | "center" | "end";
  /** Controlled popover state. */
  readonly open?: boolean;
  /**
   * Whether the popover starts open when `open` is not controlled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Classes on the popover panel. */
  readonly panelClassName?: string;
}
/**
 * A bell button with the unread badge that opens {@link NotificationList} in an
 * @kitora/overlay `Popover`: it joins the overlay stack, so Escape and outside
 * presses close only the top entry and focus returns to the bell.
 */
export declare function NotificationBell({ store, dot, align, open: openProp, defaultOpen, onOpenChange, className, panelClassName, ...list }: NotificationBellProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};