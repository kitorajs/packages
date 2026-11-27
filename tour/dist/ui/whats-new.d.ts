import { Announcement } from "../core/announcements.js";
import "../core/index.js";
import { AnnouncementsController } from "../react/announcements.js";
import "../react/index.js";
import { TourMessages } from "./messages.js";
import { ComponentProps, ReactNode } from "react";
import { Popover, PopoverAlign, PopoverSide } from "@kitora/overlay";
import { Button } from "@kitora/ui/button";
//#region src/ui/whats-new.d.ts
/** A small count pill; renders nothing at zero. */
export declare function UnseenCount({ count, className }: {
  /** The number to show; above 9 shows "9+". */
  readonly count: number;
  /** Class for the pill. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** `2026-10-14` → `Oct 14`. The default date formatter; every part takes `formatDate` so a host can localise. */
export declare function formatAnnouncementDate(iso: string): string;
/** A class per piece of one announcement. */
export interface AnnouncementItemClassNames {
  readonly meta?: string;
  readonly tag?: string;
  readonly date?: string;
  readonly title?: string;
  readonly body?: string;
}
interface AnnouncementItemProps extends ComponentProps<"article"> {
  /** The announcement to show. */
  readonly announcement: Announcement;
  /** Whether to draw the "new" dot. */
  readonly unseen: boolean;
  /**
   * Formats the ISO date for display.
   * @default `formatAnnouncementDate`
   */
  readonly formatDate?: (iso: string) => string;
  /** A class per piece of the entry. */
  readonly classNames?: AnnouncementItemClassNames;
  /**
   * The accessible name of the "new" dot.
   * @default "New"
   */
  readonly newLabel?: string;
}
/** One entry of the feed: tag, date, title (a link when it has an `href`), body and a "new" dot when unseen. */
export declare function AnnouncementItem({ announcement: a, unseen, formatDate, className, classNames: cx, newLabel, ...props }: AnnouncementItemProps): import("react/jsx-runtime").JSX.Element;
interface AnnouncementListProps {
  /** The announcements to list, in display order. */
  readonly items: readonly Announcement[];
  /** Whether an announcement, by id, gets the "new" dot. */
  readonly isUnseen: (id: string) => boolean;
  /** What to show when the list is empty. */
  readonly empty?: ReactNode;
  /** Formats each ISO date for display; `AnnouncementItem`'s formatter when left out. */
  readonly formatDate?: (iso: string) => string;
  /** Replace a row; the default is `<AnnouncementItem>`. */
  readonly renderItem?: (announcement: Announcement, unseen: boolean) => ReactNode;
  /** Class for the list. */
  readonly className?: string;
  /** Class for each default row. */
  readonly itemClassName?: string;
}
/** A divided list of announcements, or the `empty` content when there are none. */
export declare function AnnouncementList({ items, isUnseen, empty, formatDate, renderItem, className, itemClassName }: AnnouncementListProps): import("react/jsx-runtime").JSX.Element;
/** What the overlay kit's Popover accepts as a trigger: an element that takes a ref and onClick. */
export type FeedTriggerElement = NonNullable<ComponentProps<typeof Popover>["trigger"]>;
interface FeedRootProps {
  /** The controller from `useAnnouncements`. */
  readonly announcements: AnnouncementsController;
  /** The button that opens the feed: `<Feed.Trigger />` or the host's own (it must accept a ref and onClick). */
  readonly trigger: FeedTriggerElement;
  /** Whether the feed is open, owned by the host; leave out to let the feed own it. */
  readonly open?: boolean;
  /**
   * Whether the feed starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the feed opens or closes, with the new open state. */
  readonly onOpenChange?: (open: boolean) => void;
  /**
   * Side of the trigger the feed opens on.
   * @default "bottom"
   */
  readonly side?: PopoverSide;
  /**
   * How the feed lines up along its side.
   * @default "end"
   */
  readonly align?: PopoverAlign;
  /** Overrides for the built-in texts. */
  readonly messages?: Partial<TourMessages>;
  /**
   * Formats each ISO date for display.
   * @default `formatAnnouncementDate`
   */
  readonly formatDate?: (iso: string) => string;
  /** Class for the popover surface. */
  readonly className?: string;
  /** The feed's parts. */
  readonly children: ReactNode;
}
/** The root of a composed feed: a popover on `trigger` that hands the announcements to every `Feed.*` part; opening it marks everything seen. */
declare function FeedRoot({ announcements, trigger, open: controlledOpen, defaultOpen, onOpenChange, side, align, messages, formatDate, className, children }: FeedRootProps): import("react/jsx-runtime").JSX.Element;
/** The default trigger: "✦ What's new" with the unseen count. */
declare function FeedTrigger({ className, children, ...props }: ComponentProps<typeof Button>): import("react/jsx-runtime").JSX.Element;
/** The feed's top row, holding the title and "Mark all read". */
declare function FeedHeader({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The feed's heading; shows the "What's new" text unless given children. */
declare function FeedTitle({ className, children, ...props }: ComponentProps<"h2">): import("react/jsx-runtime").JSX.Element;
/** Clears this visit's "new" dots (the badge already cleared on open). */
declare function FeedMarkAllRead({ className, children }: {
  /** Class for the button. */
  readonly className?: string;
  /** The button's label; the built-in "Mark all read" text when left out. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
interface FeedListProps {
  /** Replaces a row; the default is `<AnnouncementItem>`. */
  readonly renderItem?: (announcement: Announcement, unseen: boolean) => ReactNode;
  /** Class for the scroll area. */
  readonly className?: string;
  /** Class for each default row. */
  readonly itemClassName?: string;
}
/** The scrolling list of announcements, with "new" dots on the ones unseen when the feed opened. */
declare function FeedList({ renderItem, className, itemClassName }: FeedListProps): import("react/jsx-runtime").JSX.Element;
/** The feed's bottom row, for a link to the full changelog. */
declare function FeedFooter({ className, ...props }: ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The what's-new feed's parts; `WhatsNew` is built from these. */
export declare const Feed: {
  readonly Root: typeof FeedRoot;
  readonly Trigger: typeof FeedTrigger;
  readonly Header: typeof FeedHeader;
  readonly Title: typeof FeedTitle;
  readonly MarkAllRead: typeof FeedMarkAllRead;
  readonly List: typeof FeedList;
  readonly Footer: typeof FeedFooter;
};
/** A class per part of the `WhatsNew` preset. */
export interface WhatsNewClassNames {
  readonly popup?: string;
  readonly trigger?: string;
  readonly header?: string;
  readonly title?: string;
  readonly markAllRead?: string;
  readonly list?: string;
  readonly item?: string;
  readonly footer?: string;
}
export interface WhatsNewProps {
  /** The controller from `useAnnouncements`. */
  readonly announcements: AnnouncementsController;
  /** Replace the default "✦ What's new" button; it must accept a ref and onClick. */
  readonly trigger?: FeedTriggerElement;
  /** Whether the feed is open, owned by the host; leave out to let the feed own it. */
  readonly open?: boolean;
  /**
   * Whether the feed starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the feed opens or closes, with the new open state. */
  readonly onOpenChange?: (open: boolean) => void;
  /**
   * Side of the trigger the feed opens on.
   * @default "bottom"
   */
  readonly side?: PopoverSide;
  /**
   * How the feed lines up along its side.
   * @default "end"
   */
  readonly align?: PopoverAlign;
  /** Overrides for the built-in texts. */
  readonly messages?: Partial<TourMessages>;
  /**
   * Formats each ISO date for display.
   * @default `formatAnnouncementDate`
   */
  readonly formatDate?: (iso: string) => string;
  /** Replaces a row; the default is `<AnnouncementItem>`. */
  readonly renderItem?: (announcement: Announcement, unseen: boolean) => ReactNode;
  /** Content of the footer row (a link to the full changelog); no footer when left out. */
  readonly footer?: ReactNode;
  /** Class for the popover surface. */
  readonly className?: string;
  /** A class per part of the preset. */
  readonly classNames?: WhatsNewClassNames;
}
/** The ready-made feed, built only from the `Feed.*` parts. */
export declare function WhatsNew({ announcements, trigger, footer, renderItem, className, classNames: cx, ...root }: WhatsNewProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};