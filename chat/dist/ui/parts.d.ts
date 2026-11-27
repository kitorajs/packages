import { Attachment, ChatUser, Presence as Presence$1, Reactions } from "../core/model.js";
import { ReactNode } from "react";
import { Presence } from "@kitora/display";
//#region src/ui/parts.d.ts
/**
 * Chat presence onto display's presence set, whose `PresenceDot` draws every dot here: its "busy"
 * is our "do not disturb" (and it speaks it as "Do not disturb").
 */
export declare const DISPLAY_PRESENCE: Readonly<Record<Presence$1, Presence>>;
/** Initials for the fallback avatar: first letters of the first `max` words. */
export declare function initials(name: string, max?: number): string;
/**
 * Square-ish avatar (Slack style) with an optional presence dot: `@kitora/ui`'s Avatar (a broken
 * image falls back to initials without a flash) on the user's own colour, any pixel size, and
 * display's `PresenceDot` in the corner.
 */
export declare function ChatAvatar({ user, size, presence, className }: {
  /** The person drawn: their image, else initials on their colour. */
  readonly user: ChatUser;
  /** Width and height in pixels; below a small size the initials drop to one letter. @default 32 */
  readonly size?: number;
  /** Whether to draw the user's presence dot in the corner. @default false */
  readonly presence?: boolean;
  /** Classes for the avatar's wrapper element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Renders the kit's markup as elements. Mentions of `selfId` get the stronger highlight Slack
 * uses for "you were mentioned"; unknown handles stay plain text colour.
 */
export declare function MessageText({ text, users, selfId, onMention }: {
  /** The source text in the kit's light markup. */
  readonly text: string;
  /** The people `@handle` mentions resolve against. */
  readonly users: readonly ChatUser[];
  /** The signed-in user, whose mentions get the stronger highlight. */
  readonly selfId?: string;
  /** Called when a resolved mention is clicked, with its user id. */
  readonly onMention?: (userId: string) => void;
}): import("react/jsx-runtime").JSX.Element;
/** What a text renderer receives: the raw markup and who can be mentioned. */
export interface TextRenderProps {
  /** The source text in the kit's light markup. */
  readonly text: string;
  /** The people `@handle` mentions resolve against. */
  readonly users: readonly ChatUser[];
  /** The signed-in user, whose mentions get the stronger highlight. */
  readonly selfId?: string;
}
/**
 * The renderer seam: swap how message, comment and feed text is drawn (a Markdown library, a
 * rich-text viewer, link previews) without touching the parts. Unset renderers use ours.
 */
export interface ChatRenderers {
  readonly text?: (props: TextRenderProps) => ReactNode;
}
/** Sets renderers for every chat part below; unset ones keep the parent's. */
export declare function ChatRenderersProvider({ renderers, children }: {
  /** The renderers to set; the ones left out keep the parent's. */
  readonly renderers: ChatRenderers;
  /** The chat parts that use them. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The renderers in effect from the nearest {@link ChatRenderersProvider}; empty when there is none. */
export declare function useChatRenderers(): ChatRenderers;
/** Text through the host's `text` renderer when one is set, else {@link MessageText}. */
export declare function RenderedText(props: TextRenderProps): import("react/jsx-runtime").JSX.Element;
/**
 * The pills under a message: emoji + count, highlighted when `selfId` reacted. Hovering a pill
 * names who reacted. A trailing picker adds a new reaction.
 */
export declare function ReactionBar({ reactions, selfId, users, onToggle }: {
  /** The message's reactions; nothing renders when there are none. */
  readonly reactions: Reactions | undefined;
  /** The signed-in user, whose own reactions are highlighted. */
  readonly selfId: string;
  /** The people reactions are looked up in, for the hover names. */
  readonly users: readonly ChatUser[];
  /** Called when a pill is clicked or an emoji is picked, with the emoji to toggle. */
  readonly onToggle: (emoji: string) => void;
}): import("react/jsx-runtime").JSX.Element | null;
/** "Ana is typing…", "Ana and Ben are typing…", "Several people are typing…" with animated dots. */
export declare function TypingIndicator({ userIds, users, className }: {
  /** Ids of the people typing; empty shows nothing. */
  readonly userIds: readonly string[];
  /** The people the ids are looked up in, for first names. */
  readonly users: readonly ChatUser[];
  /** Classes for the line's element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Tiny stacked avatars of the people who have read up to this message. */
export declare function SeenReceipts({ userIds, users, max }: {
  /** Ids of the people who have seen the message. */
  readonly userIds: readonly string[];
  /** The people the ids are looked up in, for avatars and names. */
  readonly users: readonly ChatUser[];
  /** How many avatars to draw before a "+N" count. @default 4 */
  readonly max?: number;
}): import("react/jsx-runtime").JSX.Element | null;
/** The message's files as ui `Attachment` cards: an image as its thumbnail, everything else with a file icon, the size through the chat's formatters. `onRemove` adds a × on each card's corner (composer use). */
export declare function AttachmentList({ attachments, onRemove }: {
  /** The attachments to show; nothing renders when empty. */
  readonly attachments: readonly Attachment[];
  /** Called when an attachment's remove button is pressed, with its id; the button shows only when set. */
  readonly onRemove?: (id: string) => void;
}): import("react/jsx-runtime").JSX.Element | null;
//#endregion