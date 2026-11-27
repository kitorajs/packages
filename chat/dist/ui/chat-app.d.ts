import { Channel, ChannelKind, ChatUser } from "../core/model.js";
import { ComposerProps } from "./composer.js";
import { MessageListProps } from "./message-list.js";
import { ReactNode } from "react";
//#region src/ui/chat-app.d.ts
interface ChatRootValue {
  /** The open channel: the controlled / picked one, else the first channel once the snapshot lands. */
  readonly channelId: string | undefined;
  readonly setChannelId: (id: string) => void;
  readonly threadId: string | null;
  readonly setThreadId: (id: string | null) => void;
}
/** The nearest {@link ChatRoot}'s open channel and thread, or null outside one (parts then need props). */
export declare function useChatRoot(): ChatRootValue | null;
export interface ChatRootProps {
  /** The open channel (controlled, with `onChannelChange`). */
  readonly channelId?: string;
  /** The channel open first when uncontrolled; defaults to the first channel. */
  readonly defaultChannelId?: string;
  /** Called when the open channel changes, with its id. */
  readonly onChannelChange?: (channelId: string) => void;
  /** The open thread's root message id, `null` = closed (controlled, with `onThreadChange`). */
  readonly threadId?: string | null;
  /** The thread open first when uncontrolled; `null` starts with no thread open. @default null */
  readonly defaultThreadId?: string | null;
  /** Called when a thread opens or closes, with its root message id or `null`. */
  readonly onThreadChange?: (threadId: string | null) => void;
  /** The channel list's accessible name (its sidebar label and phone-sheet title). @default "Conversations" */
  readonly sidebarLabel?: string;
  /** Classes for the root element. */
  readonly className?: string;
  /** The composed chat: usually a {@link ChatLayout} with the list, channel and thread parts. */
  readonly children: ReactNode;
}
/**
 * The container every composed chat starts from: holds the open channel and thread (switching
 * channel closes the thread) and the sidebar kit's provider the channel list and layout run on.
 * Carries `data-thread-open` for styling.
 */
export declare function ChatRoot({ channelId: channelProp, defaultChannelId, onChannelChange, threadId: threadProp, defaultThreadId, onThreadChange, sidebarLabel, className, children }: ChatRootProps): import("react/jsx-runtime").JSX.Element;
/** One heading in the channel list and the channel kinds listed under it. */
export interface ChannelSection {
  readonly label: string;
  readonly kinds: readonly ChannelKind[];
}
/** Slack's split: channels (public and private), then direct messages. Pass `sections` to regroup. */
export declare const DEFAULT_CHANNEL_SECTIONS: readonly ChannelSection[];
export interface ChannelListProps {
  /** The highlighted channel; defaults to the {@link ChatRoot}'s open one. */
  readonly activeId?: string;
  /** Called with the picked channel; defaults to opening it in the {@link ChatRoot}. */
  readonly onSelect?: (channelId: string) => void;
  /**
   * The headings and the kinds under each ({@link DEFAULT_CHANNEL_SECTIONS}).
   * @default [{ label: "Channels", kinds: ["channel", "private"] }, { label: "Direct messages", kinds: ["dm"] }]
   */
  readonly sections?: readonly ChannelSection[];
  /** Classes for the list's root element. */
  readonly className?: string;
}
/**
 * Channels and direct messages as the sidebar kit's nav: unread rows bold, mention pills, muted
 * rows, DM presence, collapsible sections. Needs the sidebar provider a {@link ChatRoot} supplies.
 */
export declare function ChannelList({ activeId: activeProp, onSelect: onSelectProp, sections, className }: ChannelListProps): import("react/jsx-runtime").JSX.Element;
/** The workspace badge, name and your presence: the usual top of a channel list. */
export declare function WorkspaceHeader({ name, className }: {
  /** The workspace name; its first letter is the badge. */
  readonly name: string;
  /** Classes for the header's root element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The channel list's panel: the sidebar kit's `Sidebar` (resizable, a sheet on phones) with an optional header. */
export declare function ChatSidebar({ header, children, className }: {
  /** Shown above the list, usually a {@link WorkspaceHeader}. */
  readonly header?: ReactNode;
  /** The panel's content, usually a {@link ChannelList}. */
  readonly children: ReactNode;
  /** Classes for the sidebar's root element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ChatLayoutProps {
  /** The channel list panel, usually a {@link ChatSidebar}. */
  readonly sidebar: ReactNode;
  /** The thread, usually a {@link ThreadPanel}: beside the channel on desktops, an overlay sheet on phones and tablets. */
  readonly thread?: ReactNode;
  /** Classes for the layout's root element. */
  readonly className?: string;
  /** The open channel, usually a {@link ChannelView} or a {@link ChannelRoot} with its parts. */
  readonly children: ReactNode;
}
/** The sidebar kit's `SidebarLayout`: list, channel, and the open thread in its `aside` slot. */
export declare function ChatLayout({ sidebar, thread, className, children }: ChatLayoutProps): import("react/jsx-runtime").JSX.Element;
interface ChannelValue {
  readonly channelId: string;
  readonly channel: Channel | undefined;
  readonly title: string;
  /** The DM partner, for avatars and wording. */
  readonly other: ChatUser | undefined;
  readonly editingId: string | null;
  readonly setEditingId: (id: string | null) => void;
  readonly onOpenThread: ((rootId: string) => void) | undefined;
}
/** The nearest {@link ChannelRoot}'s channel and edit state; throws outside one so a missing root is loud. */
export declare function useChannelPart(): ChannelValue;
export interface ChannelRootProps {
  /** The channel shown; defaults to the {@link ChatRoot}'s open one. */
  readonly channelId?: string;
  /** Shows thread summaries and the reply action; defaults to opening the thread in the {@link ChatRoot}. */
  readonly onOpenThread?: (rootId: string) => void;
  /** Shown while no channel is known yet (before the first snapshot). */
  readonly loading?: ReactNode;
  /** Classes for the channel's `section` element. */
  readonly className?: string;
  /** The channel parts: header, messages, footer, composer or your own. */
  readonly children: ReactNode;
}
/** One channel's frame: shares its id and inline-edit state with the parts inside, and marks it read while shown. */
export declare function ChannelRoot({ channelId: channelProp, onOpenThread: openProp, loading, className, children }: ChannelRootProps): import("react/jsx-runtime").JSX.Element;
/** The channel bar: icon or avatar, name, topic, a connecting notice, member count, then `actions`. */
export declare function ChannelHeader({ actions, className }: {
  /** Extra controls at the right end of the bar. */
  readonly actions?: ReactNode;
  /** Classes for the header element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The channel's message list, bound to the channel's edit state and thread opener. */
export declare function ChannelMessages(props: Omit<MessageListProps, "channelId" | "editingId" | "onEditingChange" | "onOpenThread">): import("react/jsx-runtime").JSX.Element;
/** The strip under the list that holds the typing line and the composer. */
export declare function ChannelFooter({ className, children }: {
  /** Classes for the strip. */
  readonly className?: string;
  /** Its content, usually a {@link ChannelTyping} and a {@link ChannelComposer}. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** "Ana is typing…" for this channel. */
export declare function ChannelTyping({ className }: {
  /** Classes for the typing line. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The composer bound to this channel: sends, signals typing, ↑ edits your last message. */
export declare function ChannelComposer(props: Omit<ComposerProps, "onSend" | "users" | "onTypingChange" | "onEditLast">): import("react/jsx-runtime").JSX.Element;
export interface ChannelViewProps {
  /** The channel shown; defaults to the {@link ChatRoot}'s open one. */
  readonly channelId?: string;
  /** Called when a thread is opened, with its root message id; defaults to opening it in the {@link ChatRoot}. */
  readonly onOpenThread?: (rootId: string) => void;
  /** Extra controls on the right of the header. */
  readonly headerActions?: ReactNode;
  /** Classes for the channel's root element. */
  readonly className?: string;
  /** Per-part classes, merged after ours. */
  readonly classNames?: {
    readonly header?: string;
    readonly messages?: string;
    readonly footer?: string;
    readonly composer?: string;
  };
}
/** The preset: header + message list + typing line + composer, made only of the channel parts above. */
export declare function ChannelView({ channelId, onOpenThread, headerActions, className, classNames }: ChannelViewProps): import("react/jsx-runtime").JSX.Element;
export interface ThreadPanelProps {
  /** The thread's root message; defaults to the {@link ChatRoot}'s open thread (renders nothing when none). */
  readonly rootId?: string;
  /** Defaults to closing the thread in the {@link ChatRoot}. */
  readonly onClose?: () => void;
  /** Classes for the panel's root element. */
  readonly className?: string;
}
/** The side panel for one thread: the root message, a replies divider, replies and a reply composer. Escape closes. */
export declare function ThreadPanel({ rootId: rootProp, onClose: closeProp, className }: ThreadPanelProps): import("react/jsx-runtime").JSX.Element | null;
export interface ChatAppProps extends Omit<ChatRootProps, "children" | "className"> {
  /** Initially open channel; an alias of `defaultChannelId` kept for existing callers. */
  readonly initialChannelId?: string;
  /** Classes for the root element. */
  readonly className?: string;
  /** Per-part classes, merged after ours. */
  readonly classNames?: {
    readonly sidebar?: string;
    readonly channel?: string;
    readonly thread?: string;
  };
  /** Shown at the top of the channel list. @default "Workspace" */
  readonly workspaceName?: string;
  /** Extra controls on the right of the channel header. */
  readonly headerActions?: ReactNode;
}
/**
 * The preset: channel list + channel view + thread panel, made only of the public parts. The list
 * and the thread run on the sidebar kit's layout (the list becomes a sheet on phones, the thread
 * an overlay sheet off desktops).
 */
export declare function ChatApp({ initialChannelId, defaultChannelId, className, classNames, workspaceName, headerActions, ...root }: ChatAppProps): import("react/jsx-runtime").JSX.Element;
/** Every chat part under one name, for `<Chat.Root>` / `<Chat.Messages>` style composition. */
export declare const Chat: {
  readonly Root: typeof ChatRoot;
  readonly Layout: typeof ChatLayout;
  readonly Sidebar: typeof ChatSidebar;
  readonly ChannelList: typeof ChannelList;
  readonly WorkspaceHeader: typeof WorkspaceHeader;
  readonly Channel: typeof ChannelView;
  readonly ChannelRoot: typeof ChannelRoot;
  readonly ChannelHeader: typeof ChannelHeader;
  readonly Messages: typeof ChannelMessages;
  readonly Footer: typeof ChannelFooter;
  readonly Typing: typeof ChannelTyping;
  readonly Composer: typeof ChannelComposer;
  readonly Thread: typeof ThreadPanel;
};
//#endregion
export {};