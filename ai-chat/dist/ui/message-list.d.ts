import { ChatMessage } from "../core/types.js";
import { ChatMessageClassNames, MessageRenderOptions } from "./message.js";
import { ReactNode } from "react";
//#region src/ui/message-list.d.ts
/** Default width of the reading column, px. */
export declare const READING_WIDTH_PX = 720;
declare function TranscriptRoot({ children, className, threshold }: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly threshold?: number;
}): import("react/jsx-runtime").JSX.Element;
declare function TranscriptViewport({ children, className, contentClassName, maxWidth }: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly contentClassName?: string;
  readonly maxWidth?: number;
}): import("react/jsx-runtime").JSX.Element;
export interface TranscriptItemsProps extends MessageRenderOptions {
  /** Shown while the thread is empty (an empty state with suggestions). */
  readonly empty?: ReactNode;
  /** Draws one message; default the `ChatMessageView` preset. */
  readonly renderMessage?: (message: ChatMessage, isLast: boolean) => ReactNode;
  /** Classes for each part of every preset message. */
  readonly messageClassNames?: ChatMessageClassNames;
}
declare function TranscriptItems({ empty, renderMessage, messageClassNames, ...options }: TranscriptItemsProps): import("react/jsx-runtime").JSX.Element;
/** A round button that scrolls back to the latest message; shown only while the reader is away. */
declare function TranscriptJumpToLatest({ className, label }: {
  readonly className?: string;
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
declare function TranscriptAnnouncer(): import("react/jsx-runtime").JSX.Element;
/** Per-part classes for the preset. */
export interface ChatMessagesClassNames {
  readonly viewport?: string;
  readonly content?: string;
  readonly jump?: string;
  readonly message?: ChatMessageClassNames;
}
export interface ChatMessagesProps extends MessageRenderOptions {
  /** Shown while the thread is empty (an empty state with suggestions). */
  readonly empty?: ReactNode;
  /** Classes for the scrolling viewport. */
  readonly className?: string;
  /** Classes for the viewport, the reading column, the jump-to-latest button and each message. */
  readonly classNames?: ChatMessagesClassNames;
  /** Max width of the reading column, px; default READING_WIDTH_PX. */
  readonly maxWidth?: number;
  /** Draws one message, with whether it is the last of the visible path; defaults to the `ChatMessageView` preset. */
  readonly renderMessage?: (message: ChatMessage, isLast: boolean) => ReactNode;
}
declare function ChatMessagesPreset({ empty, className, classNames, maxWidth, renderMessage, ...options }: ChatMessagesProps): import("react/jsx-runtime").JSX.Element;
/** The transcript preset, with its parts as `ChatMessages.Root`, `ChatMessages.Viewport`, … */
export declare const ChatMessages: typeof ChatMessagesPreset & {
  Root: typeof TranscriptRoot;
  Viewport: typeof TranscriptViewport;
  Items: typeof TranscriptItems;
  JumpToLatest: typeof TranscriptJumpToLatest;
  Announcer: typeof TranscriptAnnouncer;
};
//#endregion
export {};