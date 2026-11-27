import { ConversationSummary } from "../core/conversations.js";
import { ReactNode } from "react";
//#region src/ui/conversation-list.d.ts
export interface ConversationListProps {
  /** The conversations to list; the list groups them by recency and filters them by the search text. */
  readonly conversations: readonly ConversationSummary[];
  /** The open conversation's id, highlighted in the list; `null` when none is open. @default null */
  readonly activeId?: string | null;
  /** Called when a conversation is picked, with its id. */
  readonly onSelect: (id: string) => void;
  /** Called when the New chat button is pressed; the button shows only when set. */
  readonly onNew?: () => void;
  /** Called when a conversation is renamed (F2 or the rename action), with its id and new title; renaming is offered only when set. */
  readonly onRename?: (id: string, title: string) => void;
  /** Called when a conversation's delete action is used, with its id; offered only when set. */
  readonly onDelete?: (id: string) => void;
  /** Called when a conversation's pin action is used, with its id; offered only when set. */
  readonly onTogglePin?: (id: string) => void;
  /** Clock for the recency groups; default now. */
  readonly now?: number;
  /** Controlled search text. */
  readonly query?: string;
  /** The search text it starts with when uncontrolled. @default "" */
  readonly defaultQuery?: string;
  /** Called when the search text changes, with the new text. */
  readonly onQueryChange?: (query: string) => void;
  /** Draws one row; default the title button with pin / rename / delete on hover. Give the focusable element `data-roving-item` to keep ↑/↓. */
  readonly renderRow?: (item: ConversationSummary, active: boolean) => ReactNode;
  /** Classes for the list's root element. */
  readonly className?: string;
  /** Classes for the header, the list, each group and each row. */
  readonly classNames?: {
    readonly header?: string;
    readonly list?: string;
    readonly group?: string;
    readonly row?: string;
  };
}
/** The conversation sidebar: search, New chat, and conversations grouped by recency (Pinned, Today, Yesterday…) with pin, rename and delete. */
export declare function ConversationList({ conversations, activeId, onSelect, onNew, onRename, onDelete, onTogglePin, now, query: queryProp, defaultQuery, onQueryChange, renderRow, className, classNames }: ConversationListProps): import("react/jsx-runtime").JSX.Element;
//#endregion