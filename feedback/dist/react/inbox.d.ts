import { InboxNotification, InboxStore } from "../core/inbox.js";
import "../core/index.js";
//#region src/react/inbox.d.ts
/** Subscribes to an inbox store. */
export declare function useInbox(store: InboxStore): readonly InboxNotification[];
/** The store {@link useInboxView} reads, plus its tab and unread filter, each controlled or uncontrolled. */
export interface UseInboxViewOptions {
  /** The inbox store whose notifications the view shows, from `createInboxStore()`. */
  readonly store: InboxStore;
  /** Selected group id; `null` is "All". Pass it to control the tab. */
  readonly tab?: string | null;
  /**
   * The tab selected at first when `tab` is not controlled; `null` is "All".
   * @default null
   */
  readonly defaultTab?: string | null;
  /** Called when the selected tab changes, with the group id or `null` for "All". */
  readonly onTabChange?: (tab: string | null) => void;
  /** Whether only unread notifications show. Pass it to control the filter. */
  readonly unreadOnly?: boolean;
  /**
   * Whether only unread notifications show at first when `unreadOnly` is not controlled.
   * @default false
   */
  readonly defaultUnreadOnly?: boolean;
  /** Called when the unread filter changes, with whether only unread rows show. */
  readonly onUnreadOnlyChange?: (unreadOnly: boolean) => void;
}
/** What {@link useInboxView} returns: the store, every notification, the filtered rows and the tab and filter state with their setters. */
export interface InboxView {
  readonly store: InboxStore;
  readonly items: readonly InboxNotification[];
  /** The rows the current tab and filter show. */
  readonly view: readonly InboxNotification[];
  /** Unread count in the current tab. */
  readonly unread: number;
  readonly tab: string | null;
  readonly setTab: (tab: string | null) => void;
  readonly unreadOnly: boolean;
  readonly setUnreadOnly: (unreadOnly: boolean) => void;
}
/** The headless notification centre: the selected tab, the unread filter and the rows they show. */
export declare function useInboxView({ store, tab: tabProp, defaultTab, onTabChange, unreadOnly: unreadProp, defaultUnreadOnly, onUnreadOnlyChange }: UseInboxViewOptions): InboxView;
//#endregion