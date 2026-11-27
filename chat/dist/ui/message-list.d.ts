import { ChatUser, Message } from "../core/model.js";
import { TimelineItem } from "../core/timeline.js";
import { ReactNode } from "react";
//#region src/ui/message-list.d.ts
/** One-click reactions in the hover bar, before the full picker. */
export declare const QUICK_REACTIONS: readonly ["👍", "🎉", "👀"];
export interface MessageListProps {
  /** The channel whose top-level messages are listed. */
  readonly channelId: string;
  /** Show the "N replies" summary and the reply action; called with the root id. */
  readonly onOpenThread?: (rootId: string) => void;
  /** The message being edited inline (controlled), and its setter. Uncontrolled when omitted. */
  readonly editingId?: string | null;
  /** Called when inline editing starts or stops, with the message id or `null`. */
  readonly onEditingChange?: (id: string | null) => void;
  /** Whether to show who has seen your latest message, under it. @default true */
  readonly showReceipts?: boolean;
  /** Rendered when the channel has no messages yet. */
  readonly empty?: ReactNode;
  /** Classes for the scrolling list element. */
  readonly className?: string;
  /** Classes for every row, passed to each {@link MessageItem}. */
  readonly itemClassNames?: MessageItemClassNames;
  /** Draw a row yourself: you get the props our {@link MessageItem} would get (spread them into it to wrap it). */
  readonly renderMessage?: (props: MessageItemProps) => ReactNode;
}
/** A channel's messages from the store: day dividers, author groups, unread line and read receipts, pinned to the bottom as new ones arrive. */
export declare function MessageList({ channelId, onOpenThread, editingId: editingProp, onEditingChange, showReceipts, empty, className, itemClassNames, renderMessage }: MessageListProps): import("react/jsx-runtime").JSX.Element;
/**
 * One section per day, its pill sticky while that day scrolls by (Slack style), then the
 * author groups. `renderMessage` draws each message (`first` = it heads its group).
 */
export declare function MessageTimeline({ items, renderMessage, renderDay }: {
  /** The timeline rows, from `buildTimeline`. */
  readonly items: readonly TimelineItem[];
  /** Draws one message, with whether it heads its author group. */
  readonly renderMessage: (m: Message, first: boolean) => ReactNode;
  /** Draws a day heading for the local midnight `dayStart`; defaults to a {@link DayDivider}. */
  readonly renderDay?: (dayStart: number) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** A rule with a centred day pill; the pill sticks to the top while its day is on screen. It is ui's sticky separator `Marker`, named by the day. */
export declare function DayDivider({ dayStart }: {
  /** The day's local midnight, in epoch milliseconds. */
  readonly dayStart: number;
}): import("react/jsx-runtime").JSX.Element;
export interface MessageItemProps {
  /** The message shown in the row. */
  readonly message: Message;
  /** Heads its group: shows avatar and name; later rows show the time on hover in the gutter. */
  readonly first: boolean;
  /** Whether the row shows the inline edit composer instead of the text. */
  readonly editing?: boolean;
  /** Called when inline editing starts or stops, with whether it is on. */
  readonly onEditingChange?: (editing: boolean) => void;
  /** The message's thread replies and participants, for the "N replies" summary; omit for messages with no thread. */
  readonly thread?: {
    readonly replies: readonly Message[];
    readonly participantIds: readonly string[];
    readonly lastAt?: number;
  };
  /** Called when the thread summary or reply action is used, with this message's id; the reply action shows only when set. */
  readonly onOpenThread?: (rootId: string) => void;
  /** Ids of the people who have seen this message, drawn as small avatars under it. */
  readonly seenBy?: readonly string[];
  /** Hide the thread action (inside a thread panel). */
  readonly inThread?: boolean;
  /** Classes for the row's root element. */
  readonly className?: string;
  /** Per-part classes, merged after ours. */
  readonly classNames?: MessageItemClassNames;
  /** One-click reactions in the hover bar ({@link QUICK_REACTIONS}). @default ["👍", "🎉", "👀"] */
  readonly quickReactions?: readonly string[];
}
/** A message row's styled parts, each taking extra classes through `classNames`. */
export interface MessageItemClassNames {
  readonly root?: string;
  readonly avatar?: string;
  readonly header?: string;
  readonly body?: string;
  readonly actions?: string;
}
/**
 * One message row with its hover actions. Needs a ChatProvider. It draws through ui's store-free message parts: the row is
 * `Message` (always `align="start"`, Slack style), the avatar or the hover time is `MessageAvatar`, the name and time are
 * `MessageHeader`, a failed send is `MessageStatus` ("Not sent. Retry", `role="alert"`) and the hover bar is
 * `MessageActions` (one toolbar: Tab enters it once, the arrow keys move between its buttons). The bar keeps the chat's own
 * showing rule: it is not drawn until the row is hovered or holds the focus, so a list of rows is not a list of tab stops.
 */
export declare function MessageItem({ message: m, first, editing, onEditingChange, thread, onOpenThread, seenBy, inThread, className, classNames, quickReactions }: MessageItemProps): import("react/jsx-runtime").JSX.Element;
/** "[avatars] 3 replies  Last reply 5m ago" under a thread root. */
export declare function ThreadSummary({ thread, users, onOpen }: {
  /** The thread's replies and participants. */
  readonly thread: NonNullable<MessageItemProps["thread"]>;
  /** The people the participants are looked up in, for avatars. */
  readonly users: readonly ChatUser[];
  /** Called when the summary is clicked. */
  readonly onOpen: () => void;
}): import("react/jsx-runtime").JSX.Element;
//#endregion