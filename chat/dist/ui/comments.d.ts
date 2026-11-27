import { CommentThread } from "../core/model.js";
import { CommentFilter } from "../core/comments.js";
import { ReactNode } from "react";
//#region src/ui/comments.d.ts
/**
 * A block readers can comment on as a whole (an image, a table, a paragraph). Hovering shows a
 * comment button in the right margin; open threads show a count badge; the active thread
 * outlines the block.
 */
export declare function CommentableBlock({ id, children, className }: {
  /** The block's id, which its element-anchored threads point at. */
  readonly id: string;
  /** The block's content. */
  readonly children: ReactNode;
  /** Classes for the wrapper element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Plain text whose selected ranges can be commented. Select text and a "Comment" button appears
 * above the selection; open range threads are highlighted (darker where they overlap), and
 * clicking a highlight activates its thread in the rail.
 */
export declare function CommentableText({ id, text, as: Tag, className }: {
  /** The block's id, which its range-anchored threads point at. */
  readonly id: string;
  /** The plain text shown; range offsets count characters in it. */
  readonly text: string;
  /** The element to render. @default "p" */
  readonly as?: "p" | "div" | "h2" | "h3" | "li" | "blockquote";
  /** Classes for the text element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface CommentsRailProps {
  /** Classes for the rail's root element. */
  readonly className?: string;
  /** Element ids in document order, so threads list top to bottom as their anchors appear. */
  readonly order?: readonly string[];
  /** The shown tab (controlled, with `onFilterChange`); uncontrolled from `defaultFilter` when omitted. */
  readonly filter?: CommentFilter;
  /** The tab shown first when uncontrolled. @default "open" */
  readonly defaultFilter?: CommentFilter;
  /** Called when the shown tab changes, with its filter. */
  readonly onFilterChange?: (filter: CommentFilter) => void;
}
/**
 * The rail of thread cards: filter tabs, the new-comment card, then one card per thread. The
 * filter is the ui kit's `Tabs` (a real tablist with one tabpanel per filter, arrow keys included),
 * and the Tabs root itself is the rail's `complementary` landmark, so the rail adds no element of
 * its own. Place it in a host column, or in the sidebar kit's `SidebarLayout` `aside` slot next to
 * a nav sidebar, the way `ChatApp` places its thread panel.
 */
export declare function CommentsRail({ className, order, filter: filterProp, defaultFilter, onFilterChange }: CommentsRailProps): import("react/jsx-runtime").JSX.Element;
/** One thread: quote, comments, resolve / reopen, delete own comments, reply composer when active. */
export declare function ThreadCard({ thread: t }: {
  /** The thread to show. */
  readonly thread: CommentThread;
}): import("react/jsx-runtime").JSX.Element;
//#endregion