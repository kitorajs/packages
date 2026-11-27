import { Artifact, ArtifactPart, ChatMessage, Feedback, JsonValue, ReasoningPart, Source, SourcesPart, TextPart, ToolCallPart } from "../core/types.js";
import { MarkdownRenderers } from "./markdown.js";
import { ReactNode } from "react";
import { MessageAlign } from "@kitora/ui/message";
//#region src/ui/message.d.ts
/** What a part renderer gets besides the part: its message, its position, and the message's sources. */
export interface PartContext {
  readonly message: ChatMessage;
  readonly index: number;
  /** True for the last part of a streaming message (where the caret goes). */
  readonly streaming: boolean;
  readonly sources: readonly Source[];
}
/** One renderer per part type; any type left out keeps the default view. */
export interface PartRenderers {
  readonly text?: (part: TextPart, ctx: PartContext) => ReactNode;
  readonly reasoning?: (part: ReasoningPart, ctx: PartContext) => ReactNode;
  readonly "tool-call"?: (part: ToolCallPart, ctx: PartContext) => ReactNode;
  readonly sources?: (part: SourcesPart, ctx: PartContext) => ReactNode;
  readonly artifact?: (part: ArtifactPart, ctx: PartContext) => ReactNode;
}
/** How the parts of a message render: tool titles and result views, tool approval, artifacts, the assistant's avatar and name, and renderer overrides. */
export interface MessageRenderOptions {
  /** Friendly titles per tool name for the tool cards. */
  readonly toolTitles?: {
    readonly [tool: string]: string;
  };
  /** Custom result bodies per tool name. */
  readonly toolResults?: {
    readonly [tool: string]: (result: JsonValue) => ReactNode;
  };
  /** Called when Approve is pressed on a pending tool call, with the message and tool call ids; the buttons show only when set. */
  readonly onApproveTool?: (messageId: string, toolId: string) => void;
  /** Called when Deny is pressed on a pending tool call, with the message and tool call ids. */
  readonly onDenyTool?: (messageId: string, toolId: string) => void;
  /** Called when an artifact card is clicked, with its artifact. */
  readonly onOpenArtifact?: (artifact: Artifact) => void;
  /** Id of the artifact open in the panel, so its card shows as active. */
  readonly activeArtifactId?: string | null;
  /** Avatar or initials for assistant messages; default a small mark. */
  readonly assistantAvatar?: ReactNode;
  /** Display name over assistant messages; default none. */
  readonly assistantName?: string;
  /** Replaces the view of any part type (a custom tool card, your own markdown engine). */
  readonly renderPart?: PartRenderers;
  /** Replaces pieces of the default markdown (code blocks with highlighting, links, citations). */
  readonly markdown?: MarkdownRenderers;
  /**
   * Draws each run of consecutive reasoning and tool-call parts as one `Trace` (a step each, open while it runs) instead of
   * a reasoning fold and a card per call. A part with its own `renderPart` renderer ends the run. @default false
   */
  readonly groupSteps?: boolean;
}
interface MessageContextValue {
  readonly message: ChatMessage;
  readonly isLast: boolean;
  readonly editing: boolean;
  readonly setEditing: (editing: boolean) => void;
}
/** The nearest Message.Root's message and editing state; throws outside one. */
export declare function useMessageContext(): MessageContextValue;
export interface MessageRootProps {
  /** The message the parts inside show. */
  readonly message: ChatMessage;
  /** Whether it is the last message of the visible path. @default false */
  readonly isLast?: boolean;
  /** A question's inline editor, controlled or not. */
  readonly editing?: boolean;
  /** Whether the inline editor starts open when uncontrolled. @default false */
  readonly defaultEditing?: boolean;
  /** Called when the inline editor opens or closes, with whether it is open. */
  readonly onEditingChange?: (editing: boolean) => void;
  /**
   * The side of the row, as ui `Message`'s `align` (`end` reverses the row and moves the attachments and footer to the inline end).
   * The preset passes `end` for a question; a row you lay out yourself keeps `start`, so its `className` decides. @default "start"
   */
  readonly align?: MessageAlign;
  /** Classes for the message's root element (ui `Message`: a flex row with a 10px gap). */
  readonly className?: string;
  /** The message parts (`Message.Avatar`, `Message.Bubble`, `Message.Parts`, `Message.Actions`…) in your layout. */
  readonly children: ReactNode;
}
/** The root of a message built from `Message` parts (ui `Message`): shares the message and its editing state, and carries `data-role`, `data-status` and `data-last`. */
declare function MessageRoot({ message, isLast, editing: editingProp, defaultEditing, onEditingChange, align, className, children }: MessageRootProps): import("react/jsx-runtime").JSX.Element;
/** The `Message` avatar slot; defaults to the kit's small assistant mark. */
declare function MessageAvatar$1({ children, className }: {
  /** The avatar to show instead of the default mark. */
  readonly children?: ReactNode;
  /** Classes for the slot. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The `Message` author name line (ui `MessageHeader`, 12px). */
declare function MessageName({ children, className }: {
  /** The name shown. */
  readonly children: ReactNode;
  /** Classes for the line. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The `Message` column beside the avatar that holds the name, parts and actions. */
declare function MessageContent$1({ children, className }: {
  /** The parts in the column. */
  readonly children: ReactNode;
  /** Classes for the column. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The `Message` part that shows the message's attached files as chips; renders nothing when there are none. */
declare function MessageAttachments$1({ className }: {
  /** Classes for the chip row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The `Message` inline editor for a question: Enter sends the edit as a new branch, Escape cancels. */
declare function MessageEditor({ className }: {
  /** Classes for the editor's frame. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * A question's text as a bubble (ui `Bubble`, one's own: the tail on the inline end and the design language's own fill), or
 * the inline editor while editing. It does not push itself to the end (`ms-0`): the row places it.
 */
declare function MessageBubble({ className, markdown }: {
  /** Classes for the bubble. */
  readonly className?: string;
  /** Pieces of the markdown the text renders with. */
  readonly markdown?: MarkdownRenderers;
}): import("react/jsx-runtime").JSX.Element | null;
/** The answer's parts in order; each part type goes through `renderPart` when given, else its default view. With `groupSteps`, each run of reasoning and tool-call parts is one `Trace`. */
declare function MessageParts({ toolTitles, toolResults, onApproveTool, onDenyTool, onOpenArtifact, activeArtifactId, renderPart, markdown, groupSteps }: Omit<MessageRenderOptions, "assistantAvatar" | "assistantName">): import("react/jsx-runtime").JSX.Element | null;
/** "Stopped" after a stopped reply; the error with Retry after a failed one (`role="alert"`); nothing otherwise (ui `MessageStatus`). */
declare function MessageStatus$1({ className }: {
  /** Classes for the status line or error row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/**
 * The action row (ui `MessageActions`): a toolbar named "Message actions", one Tab stop, the arrow keys between its buttons.
 * Hidden while the message streams or is being edited. `visible="hover"` shows it on hover and focus only (and always on
 * touch); `"auto"` (default) keeps the last answer's row visible.
 */
declare function MessageActions$1({ children, className, visible, label }: {
  /** The action buttons (`Message.Copy`, `Message.Feedback`, `Message.Regenerate`…). */
  readonly children: ReactNode;
  /** Classes for the row. */
  readonly className?: string;
  /** When the row shows: `always`, on `hover` and focus only, or `auto` (always for the last answer, else on hover). @default "auto" */
  readonly visible?: "auto" | "always" | "hover";
  /** The toolbar's accessible name. @default "Message actions" */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The `Message` Copy button: copies the message's text. */
declare function MessageCopy({ label }: {
  /** The button's accessible name; defaults to "Copy message" or "Copy reply". */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The `Message` thumbs up or down button: sets the reply's feedback, pressed while it is set. */
declare function MessageFeedback({ value, label }: {
  /** Which rating the button gives. */
  readonly value: Feedback;
  /** The button's accessible name; defaults to "Good response" or "Bad response". */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The `Message` Regenerate button: asks for a new answer as a sibling branch; disabled while a reply streams. */
declare function MessageRegenerate({ label }: {
  /** The button's accessible name. @default "Regenerate" */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The `Message` Edit button: opens the question's inline editor; disabled while a reply streams. */
declare function MessageEdit({ label }: {
  /** The button's accessible name. @default "Edit and resend" */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** "‹ 2 / 3 ›" between alternatives of a message. Hidden when there is only one. */
export declare function BranchSwitcher({ messageId, className }: {
  /** The message whose alternatives it steps through. */
  readonly messageId: string;
  /** Classes for the switcher. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The `Message` branch switcher ("‹ 2 / 3 ›") for the message's alternatives; hidden when there is only one. */
declare function MessageBranches({ className }: {
  /** Classes for the switcher. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Per-part classes for the preset. */
export interface ChatMessageClassNames {
  readonly root?: string;
  readonly avatar?: string;
  readonly content?: string;
  readonly bubble?: string;
  readonly actions?: string;
}
export interface ChatMessageViewProps extends MessageRenderOptions {
  /** The message to show. */
  readonly message: ChatMessage;
  /** Whether it is the last message of the visible path: its actions stay visible instead of on hover. @default false */
  readonly isLast?: boolean;
  /** Classes for each part of the message. */
  readonly classNames?: ChatMessageClassNames;
}
/** The preset message, built only from the `Message.*` parts. */
export declare const ChatMessageView: import("react").MemoExoticComponent<({ message, isLast, classNames, assistantAvatar, assistantName, ...options }: ChatMessageViewProps) => import("react/jsx-runtime").JSX.Element>;
/** The message parts, for building your own message layout. */
declare const Message$1: {
  readonly Root: typeof MessageRoot;
  readonly Avatar: typeof MessageAvatar$1;
  readonly Name: typeof MessageName;
  readonly Content: typeof MessageContent$1;
  readonly Attachments: typeof MessageAttachments$1;
  readonly Bubble: typeof MessageBubble;
  readonly Editor: typeof MessageEditor;
  readonly Parts: typeof MessageParts;
  readonly Status: typeof MessageStatus$1;
  readonly Actions: typeof MessageActions$1;
  readonly Copy: typeof MessageCopy;
  readonly Feedback: typeof MessageFeedback;
  readonly Regenerate: typeof MessageRegenerate;
  readonly Edit: typeof MessageEdit;
  readonly Branches: typeof MessageBranches;
};
//#endregion
export { Message$1 as Message };