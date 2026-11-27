import { ReactNode } from "react";
import { PaneConstraints } from "@kitora/dock";
//#region src/ui/layout.d.ts
/** Pane limits, px: the list is a narrow column, the chat keeps a readable width, the artifact gets room for code. */
export declare const CHAT_LAYOUT_PANES: readonly PaneConstraints[];
/**
 * Starting fractions for list | chat | artifact, of the first measured width (SplitView's default
 * basis). Against a basis the side panes keep their px width and the chat (priority high) takes
 * whatever the container adds or a collapsed pane frees, instead of every pane scaling by its share.
 */
export declare const CHAT_LAYOUT_SIZES: readonly number[];
export interface ChatLayoutProps {
  /** The conversation list; omit for a chat without one. */
  readonly sidebar?: ReactNode;
  /** Whether the conversation list pane is open. @default true */
  readonly sidebarOpen?: boolean;
  /** The artifact panel's content; the pane is collapsed while this is null. @default null */
  readonly artifact?: ReactNode;
  /** Called when a drag collapses or reopens a side pane, so the host keeps its flags in sync. */
  readonly onSidebarOpenChange?: (open: boolean) => void;
  /** Called when a drag collapses or reopens the artifact pane, with whether it is open. */
  readonly onArtifactOpenChange?: (open: boolean) => void;
  /** The thread: messages and composer, in the middle pane. */
  readonly children: ReactNode;
  /** Classes for the layout's root element. */
  readonly className?: string;
}
/** The chat page layout: conversation list, thread and artifact panel as resizable panes that collapse when closed. */
export declare function ChatLayout({ sidebar, sidebarOpen, artifact, onSidebarOpenChange, onArtifactOpenChange, children, className }: ChatLayoutProps): import("react/jsx-runtime").JSX.Element;
//#endregion