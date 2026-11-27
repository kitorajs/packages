import * as React from "react";
//#region src/message-scroller.d.ts
/** What `useMessageScroller` returns: the nearest `MessageScroller`'s state and actions. */
interface MessageScrollerState {
  /** True while the reader has scrolled up, away from the newest content. */
  readonly away: boolean;
  /** True while the view follows the newest content. */
  readonly following: boolean;
  /** Scrolls to the newest content and follows again. */
  readonly toBottom: (smooth?: boolean) => void;
  /** Follows and jumps to the newest content at once (a message the reader just sent). */
  readonly stick: () => void;
  /** Scrolls the row with that id into view; false when no row carries it. */
  readonly scrollToItem: (id: string, options?: {
    readonly block?: "start" | "center" | "end";
    readonly smooth?: boolean;
  }) => boolean;
}
/** The state and actions of the nearest `MessageScroller`: `{ away, following, toBottom, stick, scrollToItem }`. */
declare function useMessageScroller(): MessageScrollerState;
interface MessageScrollerProps extends React.ComponentProps<"div"> {
  /** Follow the newest content while the reader is at the live edge. False never follows on its own. @default true */
  autoScroll?: boolean;
  /** Px from the bottom that still counts as at the live edge. @default 48 */
  threshold?: number;
  /** Whether the view follows the newest content (controlled, with `onFollowingChange`). */
  following?: boolean;
  /** Whether the view follows at first (uncontrolled). @default true, or false with `defaultPosition="start"` */
  defaultFollowing?: boolean;
  /** Called when the reader (or `toBottom`, `stick`, `scrollToItem`) starts or stops following. */
  onFollowingChange?: (following: boolean) => void;
  /** Keep the first visible row in place when older rows are inserted above it. @default true */
  preserveOnPrepend?: boolean;
  /** Where the log opens: at the newest content (`end`) or at the top (`start`). @default "end" */
  defaultPosition?: "end" | "start";
  /** The attribute that marks a row and holds its id. @default "data-message-id" */
  itemAttribute?: string;
}
/** The root: owns the stick-to-bottom engine; carries `data-away` and `data-following`. */
declare function MessageScroller({ autoScroll, threshold, following: followingProp, defaultFollowing, onFollowingChange, preserveOnPrepend, defaultPosition, itemAttribute, className, children, ...props }: MessageScrollerProps): import("react/jsx-runtime").JSX.Element;
interface MessageScrollerViewportProps extends React.ComponentProps<"div"> {
  /** The log's accessible name. @default "Messages" */
  label?: string;
  /** `additions` = a polite live region for added rows; `off` = silent, for a host that announces on its own. @default "additions" */
  announce?: "additions" | "off";
}
/** The scrolling `log`: focusable, named, a polite live region unless `announce="off"`. */
declare function MessageScrollerViewport({ label, announce, className, children, ...props }: MessageScrollerViewportProps): import("react/jsx-runtime").JSX.Element;
/** The element inside the viewport that holds the rows; its size changes are what the scroller follows. */
declare function MessageScrollerContent({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
interface MessageScrollerJumpProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** The button's accessible name. @default "Jump to latest" */
  label?: string;
  /** New rows since the reader scrolled away: shown as "N new" when above 0. */
  count?: number;
  /** Replaces the arrow (and the count) inside the button. */
  children?: React.ReactNode;
}
/** Shown only while the reader is away: scrolls to the newest content, follows again and puts focus on the log. */
declare function MessageScrollerJump({ label, count, className, children, onClick, ...props }: MessageScrollerJumpProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
export { MessageScroller, MessageScrollerContent, MessageScrollerJump, type MessageScrollerJumpProps, type MessageScrollerProps, type MessageScrollerState, MessageScrollerViewport, type MessageScrollerViewportProps, useMessageScroller };