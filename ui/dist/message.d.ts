import { Toolbar, ToolbarButton } from "./toolbar.js";
import * as React from "react";
//#region src/message.d.ts
/** A message's side of the row: `start` (theirs, an answer) or `end` (yours). */
export declare const MESSAGE_ALIGNS: readonly ["start", "end"];
/** One of `MESSAGE_ALIGNS`. */
export type MessageAlign = (typeof MESSAGE_ALIGNS)[number];
/** Where a message is: being sent, sent, failed to send, still streaming in, or stopped before it finished. */
export declare const MESSAGE_STATUSES: readonly ["sending", "sent", "failed", "streaming", "stopped"];
/** One of `MESSAGE_STATUSES`. */
export type MessageStatusValue = (typeof MESSAGE_STATUSES)[number];
/** When the action row shows: `hover` (on hover and focus, always on touch), `always`, or `auto` (always on the last message, else as `hover`). */
export declare const MESSAGE_ACTIONS_VISIBILITY: readonly ["auto", "always", "hover"];
/** One of `MESSAGE_ACTIONS_VISIBILITY`. */
export type MessageActionsVisibility = (typeof MESSAGE_ACTIONS_VISIBILITY)[number];
interface MessageContextValue {
  readonly align: MessageAlign;
  readonly status: MessageStatusValue | undefined;
  readonly first: boolean;
  readonly last: boolean;
}
/** The enclosing `Message`'s align, status, first and last, or `null` outside one (for a part used on its own). */
declare function useMessage(): MessageContextValue | null;
type DivProps = React.ComponentProps<"div">;
/** `MessageGroup`'s props: every `<div>` prop (give it an `aria-label` naming the sender). */
export interface MessageGroupProps extends DivProps {}
/** Consecutive messages from one sender: a `role="group"` column (name it with `aria-label` when a reader should hear who). */
declare function MessageGroup({ className, ...props }: MessageGroupProps): import("react/jsx-runtime").JSX.Element;
export interface MessageProps extends DivProps {
  /** The side of the row: `start` (theirs) or `end` (yours, on the inline end). @default "start" */
  align?: MessageAlign;
  /** Where the message is; `streaming` sets `aria-busy` and hides the actions. */
  status?: MessageStatusValue;
  /** Heads its group: the avatar and header show; later rows show a gutter with the time. @default true */
  first?: boolean;
  /** The last message of the conversation: `MessageActions visible="auto"` stays shown. @default false */
  last?: boolean;
}
/** One message row: the avatar (or its gutter) beside the content, its state as data attributes, shared with its parts. */
declare function Message({ align, status, first, last, className, children, ...props }: MessageProps): import("react/jsx-runtime").JSX.Element;
export interface MessageAvatarProps extends DivProps {
  /** The message's time, shown in the gutter of a later row (not the first of its group) on hover or focus. */
  time?: Date | number | string;
  /** The gutter's time text, instead of the locale's hour and minute. */
  timeLabel?: React.ReactNode;
}
/**
 * The avatar column. On the first row of a group it shows `children` (an `Avatar`, an initial, a logo); on a later row it is
 * an empty 32px gutter (the default `Avatar` size; give `className` a width for another) whose `time` appears on hover or focus
 * within the row.
 */
declare function MessageAvatar({ time, timeLabel, className, children, ...props }: MessageAvatarProps): import("react/jsx-runtime").JSX.Element;
/** `MessageContent`'s props: every `<div>` prop. */
export interface MessageContentProps extends DivProps {}
/** The column beside the avatar: the header, bubble, attachments and footer. */
declare function MessageContent({ className, ...props }: MessageContentProps): import("react/jsx-runtime").JSX.Element;
export interface MessageHeaderProps extends Omit<DivProps, "children"> {
  /** The sender's name. */
  name: React.ReactNode;
  /** When it was sent; drawn as a `<time dateTime>`. */
  time?: Date | number | string;
  /** The time's text, instead of the locale's hour and minute. */
  timeLabel?: React.ReactNode;
  /** Anything after the time (a role badge, "edited"). */
  children?: React.ReactNode;
}
/** The name and the time above the message, on the message's side of the row. */
declare function MessageHeader({ name, time, timeLabel, className, children, ...props }: MessageHeaderProps): import("react/jsx-runtime").JSX.Element;
/** `MessageAttachments`' props: every `<div>` prop. */
export interface MessageAttachmentsProps extends DivProps {}
/** A wrapping row of `Attachment` cards, on the message's side; on the inline end it keeps to 85% of the row like the bubble. */
declare function MessageAttachments({ className, ...props }: MessageAttachmentsProps): import("react/jsx-runtime").JSX.Element;
/** `MessageFooter`'s props: every `<div>` prop. */
export interface MessageFooterProps extends DivProps {}
/** The line under the message: its status and its actions, on the message's side. */
declare function MessageFooter({ className, ...props }: MessageFooterProps): import("react/jsx-runtime").JSX.Element;
/** The words `MessageStatus` says, for another language. */
export interface MessageStatusLabels {
  /** @default "Sending…" */
  readonly sending?: string;
  /** The failed line's text before Retry. @default "Not sent." */
  readonly failed?: string;
  /** @default "Retry" */
  readonly retry?: string;
  /** @default "Stopped" */
  readonly stopped?: string;
}
/** How a failed status draws: `inline` (a red line with an underlined Retry; a chat's "Not sent. Retry") or `box` (a bordered row with the error and a small Retry button at its end; an assistant reply that failed). */
export declare const MESSAGE_STATUS_VARIANTS: readonly ["inline", "box"];
/** One of `MESSAGE_STATUS_VARIANTS`. */
export type MessageStatusVariant = (typeof MESSAGE_STATUS_VARIANTS)[number];
export interface MessageStatusProps extends DivProps {
  /** The status to state; defaults to the enclosing `Message`'s. */
  status?: MessageStatusValue;
  /** How a `failed` status draws: `inline` or `box` (see `MESSAGE_STATUS_VARIANTS`); the other statuses look the same in both. @default "inline" */
  variant?: MessageStatusVariant;
  /** Called by the Retry button of a `failed` message; without it the failed line has no button. */
  onRetry?: () => void;
  /** The failed line's text (the error), instead of `labels.failed`. */
  error?: React.ReactNode;
  /** Other words for the built-in texts. */
  labels?: MessageStatusLabels;
}
/**
 * The message's status in words: "Sending…" (muted), "Not sent. Retry" (`role="alert"`, with a Retry button when `onRetry`
 * is set), "Stopped". For `sent` and `streaming` it shows only `children` (seen or read receipts), and nothing without them.
 */
declare function MessageStatus({ status: statusProp, variant, onRetry, error, labels, className, children, ...props }: MessageStatusProps): import("react/jsx-runtime").JSX.Element | null;
/** Where the action row sits: `inline` in the footer, or `floating` over the row's top end corner (a Slack-style hover bar). */
export declare const MESSAGE_ACTIONS_PLACEMENTS: readonly ["inline", "floating"];
/** One of `MESSAGE_ACTIONS_PLACEMENTS`. */
export type MessageActionsPlacement = (typeof MESSAGE_ACTIONS_PLACEMENTS)[number];
export interface MessageActionsProps extends Omit<React.ComponentProps<typeof Toolbar>, "density"> {
  /** When it shows (see `MESSAGE_ACTIONS_VISIBILITY`). @default "auto" */
  visible?: MessageActionsVisibility;
  /** The toolbar's accessible name. @default "Message actions" */
  label?: string;
  /** `inline` (a plain row) or `floating` (a small bordered bar over the row's top end corner). @default "inline" */
  placement?: MessageActionsPlacement;
  /** The message's status, instead of the enclosing `Message`'s; the row is unmounted while it is `streaming`. */
  status?: MessageStatusValue;
}
/** The message's action buttons as one toolbar: one Tab stop, arrow keys between buttons; hidden while streaming. */
declare function MessageActions({ visible, label, placement, status: statusProp, className, ...props }: MessageActionsProps): import("react/jsx-runtime").JSX.Element | null;
export interface MessageActionProps extends Omit<React.ComponentProps<typeof ToolbarButton>, "size" | "aria-label"> {
  /** The button's accessible name, also its tooltip (`title`): an icon has no text. */
  label: string;
}
/** One icon button of `MessageActions`: a 24px ghost toolbar button with a name (44×44 hit area on touch). */
declare function MessageAction({ label, className, variant, ...props }: MessageActionProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Message, MessageAction, MessageActions, MessageAttachments, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader, MessageStatus, useMessage };