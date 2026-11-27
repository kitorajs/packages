"use client";
import { siblingsOf } from "../core/thread.js";
import { messageText } from "../core/chunks.js";
import { useChatContext } from "../react/chat.js";
import { useControllable } from "../react/use-controllable.js";
import { CHAT_ICON_BUTTON_CLASS } from "./icon-class.js";
import { Markdown } from "./markdown.js";
import { Trace } from "./trace.js";
import { ArtifactCard, AttachmentChip, ReasoningView, SourceList, ToolCallCard, ToolCallStep } from "./parts.js";
import { createContext, memo, useContext, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Toolbar, useToolbarRootContext } from "@kitora/primitives/react";
import { ChevronLeft, ChevronRight, Pencil, RefreshCw, ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { CopyButton } from "@kitora/display";
import { IconButton } from "@kitora/ui/icon-button";
import { Button } from "@kitora/ui/button";
import { Bubble } from "@kitora/ui/bubble";
import { Message, MessageActions, MessageAttachments, MessageAvatar, MessageContent, MessageHeader, MessageStatus } from "@kitora/ui/message";
//#region src/ui/message.tsx
/** Sources of a message (all `sources` parts flattened), for citation chips. */
function sourcesOf(parts) {
	return parts.flatMap((p) => p.type === "sources" ? p.sources : []);
}
const MessageContext = /* @__PURE__ */ createContext(null);
/** The nearest Message.Root's message and editing state; throws outside one. */
function useMessageContext() {
	const ctx = useContext(MessageContext);
	if (!ctx) throw new Error("@kitora/ai-chat: Message parts must sit inside <Message.Root>");
	return ctx;
}
/** A chat message's status as ui `Message`'s (`complete` is `sent`, `error` is `failed`). */
const UI_STATUS = {
	complete: "sent",
	streaming: "streaming",
	stopped: "stopped",
	error: "failed"
};
/** The root of a message built from `Message` parts (ui `Message`): shares the message and its editing state, and carries `data-role`, `data-status` and `data-last`. */
function MessageRoot({ message, isLast = false, editing: editingProp, defaultEditing = false, onEditingChange, align = "start", className, children }) {
	const [editing, setEditing] = useControllable(editingProp, defaultEditing, onEditingChange);
	const streaming = message.status === "streaming";
	return /* @__PURE__ */ jsx(MessageContext.Provider, {
		value: {
			message,
			isLast,
			editing,
			setEditing
		},
		children: /* @__PURE__ */ jsx(Message, {
			align,
			status: UI_STATUS[message.status],
			last: isLast && message.role === "assistant",
			className: cn("group/msg", className),
			"data-role": message.role,
			"data-message-id": message.id,
			"data-status": message.status,
			"data-last": isLast ? "" : void 0,
			"data-editing": editing ? "" : void 0,
			"aria-busy": message.role === "assistant" ? streaming : void 0,
			children
		})
	});
}
/** The `Message` avatar slot; defaults to the kit's small assistant mark. */
function MessageAvatar$1({ children, className }) {
	return /* @__PURE__ */ jsx(MessageAvatar, {
		className: cn("mt-0.5", className),
		children: children ?? /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: "inline-flex size-6 items-center justify-center rounded-md bg-gradient-to-br from-primary to-primary/60 text-[11px] font-semibold text-primary-foreground",
			children: "✦"
		})
	});
}
/** The `Message` author name line (ui `MessageHeader`, 12px). */
function MessageName({ children, className }) {
	return /* @__PURE__ */ jsx(MessageHeader, {
		name: children,
		className: cn("mb-0.5 text-[12px] *:data-[slot=message-name]:text-[12px]", className)
	});
}
/** The `Message` column beside the avatar that holds the name, parts and actions. */
function MessageContent$1({ children, className }) {
	return /* @__PURE__ */ jsx(MessageContent, {
		className,
		children
	});
}
/** The `Message` part that shows the message's attached files as chips; renders nothing when there are none. */
function MessageAttachments$1({ className }) {
	const { message } = useMessageContext();
	if (!message.attachments || message.attachments.length === 0) return null;
	return /* @__PURE__ */ jsx(MessageAttachments, {
		className: cn("max-w-[85%] justify-end", className),
		children: message.attachments.map((a) => /* @__PURE__ */ jsx(AttachmentChip, { attachment: a }, a.id))
	});
}
/**
* Focuses the edit-message textarea once, when it mounts. A stable module-level ref callback runs only
* on mount and unmount; an inline one would run on every commit and pull focus back from wherever the
* user moved it whenever the editor re-rendered.
*/
function focusOnMount(el) {
	el?.focus();
}
/** The `Message` inline editor for a question: Enter sends the edit as a new branch, Escape cancels. */
function MessageEditor({ className }) {
	const { store } = useChatContext();
	const { message, setEditing } = useMessageContext();
	const [value, setValue] = useState(() => messageText(message));
	const save = () => {
		if (!value.trim()) return;
		setEditing(false);
		store.edit(message.id, value.trim());
	};
	const onKeyDown = (e) => {
		if (e.key === "Escape") {
			e.preventDefault();
			setEditing(false);
		} else if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
			e.preventDefault();
			save();
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("w-full max-w-[85%] rounded-xl border bg-card p-2 shadow-sm", className),
		"data-message-editor": "",
		children: [/* @__PURE__ */ jsx("textarea", {
			ref: focusOnMount,
			value,
			onChange: (e) => setValue(e.target.value),
			onKeyDown,
			"aria-label": "Edit message",
			rows: Math.min(8, Math.max(2, value.split("\n").length)),
			className: "w-full resize-none bg-transparent px-1 text-[13px] leading-relaxed outline-none"
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-end gap-1.5",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "me-auto ps-1 text-[11px] text-muted-foreground",
					children: "Sends as a new branch; the original stays."
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					onClick: () => setEditing(false),
					children: "Cancel"
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					size: "sm",
					onClick: save,
					disabled: !value.trim(),
					children: "Send"
				})
			]
		})]
	});
}
/**
* The question's markdown on one's own bubble: the text takes the bubble's colour (the design language's own text colour on its
* own fill, white on macOS blue), a link that colour too (Prose's primary otherwise, the fill it would vanish on), and an inline
* code chip keeps the page's text on its muted chip. In Kitora every one of these is the colour it was. The selectors carry one
* more attribute or class than Prose's, so they win without `!important`.
*/
const OWN_BUBBLE_TEXT_CLASS = "text-inherit [&_a[href]]:text-[color:var(--dk-bubble-own-fg,var(--primary))] [&_a[href]]:decoration-current/40 [&_:not(pre)>code:not(.not-prose)]:text-foreground";
/**
* A question's text as a bubble (ui `Bubble`, one's own: the tail on the inline end and the design language's own fill), or
* the inline editor while editing. It does not push itself to the end (`ms-0`): the row places it.
*/
function MessageBubble({ className, markdown }) {
	const { message, editing } = useMessageContext();
	if (editing) return /* @__PURE__ */ jsx(MessageEditor, {});
	const text = messageText(message);
	if (!text) return null;
	return /* @__PURE__ */ jsx(Bubble, {
		align: "end",
		className: cn("ms-0", className),
		"data-message-bubble": "",
		children: /* @__PURE__ */ jsx(Markdown, {
			text,
			renderers: markdown,
			className: OWN_BUBBLE_TEXT_CLASS
		})
	});
}
/** Three bouncing dots while a reply has started but no part has arrived yet. */
function TypingIndicator() {
	return /* @__PURE__ */ jsx("div", {
		className: "flex h-6 items-center gap-1",
		"aria-label": "Assistant is typing",
		role: "status",
		children: [
			0,
			1,
			2
		].map((d) => /* @__PURE__ */ jsx("span", {
			className: "size-1.5 animate-bounce rounded-full bg-muted-foreground/60 motion-reduce:animate-none",
			style: { animationDelay: `${d * 120}ms` }
		}, d))
	});
}
/** The answer's parts in order; each part type goes through `renderPart` when given, else its default view. With `groupSteps`, each run of reasoning and tool-call parts is one `Trace`. */
function MessageParts({ toolTitles, toolResults, onApproveTool, onDenyTool, onOpenArtifact, activeArtifactId, renderPart, markdown, groupSteps = false }) {
	const { message } = useMessageContext();
	const streaming = message.status === "streaming";
	const sources = sourcesOf(message.parts);
	if (message.parts.length === 0) return streaming ? /* @__PURE__ */ jsx(TypingIndicator, {}) : null;
	const approve = onApproveTool ? (toolId) => onApproveTool(message.id, toolId) : void 0;
	const deny = onDenyTool ? (toolId) => onDenyTool(message.id, toolId) : void 0;
	const renderOne = (part, index) => {
		const ctx = {
			message,
			index,
			streaming: streaming && index === message.parts.length - 1,
			sources
		};
		switch (part.type) {
			case "text": return /* @__PURE__ */ jsx(Slot, { children: renderPart?.text ? renderPart.text(part, ctx) : /* @__PURE__ */ jsx(Markdown, {
				text: part.text,
				sources,
				streaming: ctx.streaming,
				renderers: markdown
			}) }, index);
			case "reasoning": return /* @__PURE__ */ jsx(Slot, { children: renderPart?.reasoning ? renderPart.reasoning(part, ctx) : /* @__PURE__ */ jsx(ReasoningView, { part }) }, index);
			case "tool-call": {
				const custom = renderPart?.["tool-call"];
				return /* @__PURE__ */ jsx(Slot, { children: custom ? custom(part, ctx) : /* @__PURE__ */ jsx(ToolCallCard, {
					part,
					title: toolTitles?.[part.name],
					renderResult: toolResults?.[part.name],
					onApprove: approve,
					onDeny: deny
				}) }, part.id);
			}
			case "sources": return /* @__PURE__ */ jsx(Slot, { children: renderPart?.sources ? renderPart.sources(part, ctx) : /* @__PURE__ */ jsx(SourceList, { sources: part.sources }) }, index);
			case "artifact": return /* @__PURE__ */ jsx(Slot, { children: renderPart?.artifact ? renderPart.artifact(part, ctx) : /* @__PURE__ */ jsx(ArtifactCard, {
				artifact: part.artifact,
				active: activeArtifactId === part.artifact.id,
				onOpen: onOpenArtifact
			}) }, part.artifact.id);
		}
	};
	if (!groupSteps) return /* @__PURE__ */ jsx(Fragment$1, { children: message.parts.map(renderOne) });
	const isStep = (part) => part.type === "reasoning" && !renderPart?.reasoning || part.type === "tool-call" && !renderPart?.["tool-call"];
	const out = [];
	let run = null;
	const flush = () => {
		if (!run) return;
		out.push(/* @__PURE__ */ jsx(Trace, {
			label: "Steps",
			"data-message-steps": "",
			children: run.parts.map((part, i) => part.type === "reasoning" ? /* @__PURE__ */ jsx(ReasoningStep, { part }, `r-${run.start + i}`) : /* @__PURE__ */ jsx(ToolCallStep, {
				part,
				title: toolTitles?.[part.name],
				renderResult: toolResults?.[part.name],
				onApprove: approve,
				onDeny: deny
			}, part.id))
		}, `steps-${run.start}`));
		run = null;
	};
	message.parts.forEach((part, index) => {
		if (isStep(part)) {
			run ??= {
				start: index,
				parts: []
			};
			run.parts.push(part);
			return;
		}
		flush();
		out.push(renderOne(part, index));
	});
	flush();
	return /* @__PURE__ */ jsx(Fragment$1, { children: out });
}
/** A reasoning part as a step of a grouped trace: open while the model thinks, folded once it is done, until the reader toggles it. */
function ReasoningStep({ part }) {
	const [userOpen, setUserOpen] = useState();
	return /* @__PURE__ */ jsx(ReasoningView, {
		part,
		open: userOpen ?? !part.done,
		onOpenChange: setUserOpen,
		className: "my-0"
	});
}
/** A keyed wrapper with no box of its own, so renderers can return any node. */
function Slot({ children }) {
	return /* @__PURE__ */ jsx(Fragment$1, { children });
}
/** "Stopped" after a stopped reply; the error with Retry after a failed one (`role="alert"`); nothing otherwise (ui `MessageStatus`). */
function MessageStatus$1({ className }) {
	const { store } = useChatContext();
	const { message } = useMessageContext();
	if (message.status === "stopped") return /* @__PURE__ */ jsx(MessageStatus, {
		status: "stopped",
		className: cn("mt-1", className)
	});
	if (message.status !== "error") return null;
	return /* @__PURE__ */ jsx(MessageStatus, {
		status: "failed",
		variant: "box",
		error: message.error ?? "Something went wrong.",
		onRetry: () => void store.regenerate(message.id),
		className: cn("mt-1.5 border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-300", className)
	});
}
/**
* The action row (ui `MessageActions`): a toolbar named "Message actions", one Tab stop, the arrow keys between its buttons.
* Hidden while the message streams or is being edited. `visible="hover"` shows it on hover and focus only (and always on
* touch); `"auto"` (default) keeps the last answer's row visible.
*/
function MessageActions$1({ children, className, visible = "auto", label }) {
	const { editing } = useMessageContext();
	if (editing) return null;
	return /* @__PURE__ */ jsx(MessageActions, {
		visible,
		label,
		className,
		"data-message-actions": "",
		children
	});
}
/**
* One action button, as a stop of the enclosing `Message.Actions` toolbar (the primitives' `Toolbar.Button` rendering it, so the
* toolbar owns its tab stop and a disabled one stays reachable by the arrow keys); outside a toolbar it renders as it is.
*/
function ActionItem({ disabled = false, children }) {
	if (!useToolbarRootContext(true)) return children;
	return /* @__PURE__ */ jsx(Toolbar.Button, {
		disabled,
		render: children
	});
}
/** The `Message` Copy button: copies the message's text. */
function MessageCopy({ label }) {
	const { message } = useMessageContext();
	const text = messageText(message);
	return /* @__PURE__ */ jsx(ActionItem, {
		disabled: !text,
		children: /* @__PURE__ */ jsx(CopyButton, {
			value: text,
			label: label ?? (message.role === "user" ? "Copy message" : "Copy reply"),
			disabled: !text,
			className: "aria-disabled:pointer-events-none aria-disabled:opacity-50"
		})
	});
}
const FEEDBACK_LABEL = {
	up: "Good response",
	down: "Bad response"
};
/** The `Message` thumbs up or down button: sets the reply's feedback, pressed while it is set. */
function MessageFeedback({ value, label }) {
	const { store } = useChatContext();
	const { message } = useMessageContext();
	const on = message.feedback === value;
	const Icon = value === "up" ? ThumbsUp : ThumbsDown;
	return /* @__PURE__ */ jsx(ActionItem, { children: /* @__PURE__ */ jsx(IconButton, {
		size: "xs",
		label: label ?? FEEDBACK_LABEL[value],
		pressed: on,
		onClick: () => store.setFeedback(message.id, value),
		className: CHAT_ICON_BUTTON_CLASS,
		children: /* @__PURE__ */ jsx(Icon, { className: cn(on && "fill-current") })
	}) });
}
/** The `Message` Regenerate button: asks for a new answer as a sibling branch; disabled while a reply streams. */
function MessageRegenerate({ label = "Regenerate" }) {
	const { store, state } = useChatContext();
	const { message } = useMessageContext();
	const busy = state.status === "streaming";
	return /* @__PURE__ */ jsx(ActionItem, {
		disabled: busy,
		children: /* @__PURE__ */ jsx(IconButton, {
			size: "xs",
			label,
			onClick: () => void store.regenerate(message.id),
			disabled: busy,
			className: CHAT_ICON_BUTTON_CLASS,
			children: /* @__PURE__ */ jsx(RefreshCw, {})
		})
	});
}
/** The `Message` Edit button: opens the question's inline editor; disabled while a reply streams. */
function MessageEdit({ label = "Edit and resend" }) {
	const { state } = useChatContext();
	const { setEditing } = useMessageContext();
	const busy = state.status === "streaming";
	return /* @__PURE__ */ jsx(ActionItem, {
		disabled: busy,
		children: /* @__PURE__ */ jsx(IconButton, {
			size: "xs",
			label,
			onClick: () => setEditing(true),
			disabled: busy,
			className: CHAT_ICON_BUTTON_CLASS,
			children: /* @__PURE__ */ jsx(Pencil, {})
		})
	});
}
/** "‹ 2 / 3 ›" between alternatives of a message. Hidden when there is only one. */
function BranchSwitcher({ messageId, className }) {
	const { store, state } = useChatContext();
	const { index, count } = siblingsOf(state.thread, messageId);
	if (count < 2) return null;
	return /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex items-center text-[11px] text-muted-foreground tabular-nums", className),
		role: "group",
		"aria-label": "Alternatives",
		"data-branch-switcher": "",
		children: [
			/* @__PURE__ */ jsx(ActionItem, {
				disabled: index === 0,
				children: /* @__PURE__ */ jsx(IconButton, {
					size: "xs",
					label: "Previous version",
					disabled: index === 0,
					onClick: () => store.stepBranch(messageId, -1),
					className: CHAT_ICON_BUTTON_CLASS,
					children: /* @__PURE__ */ jsx(ChevronLeft, { className: "rtl:rotate-180" })
				})
			}),
			/* @__PURE__ */ jsxs("span", {
				"aria-live": "polite",
				className: "min-w-8 text-center",
				children: [
					index + 1,
					" / ",
					count
				]
			}),
			/* @__PURE__ */ jsx(ActionItem, {
				disabled: index === count - 1,
				children: /* @__PURE__ */ jsx(IconButton, {
					size: "xs",
					label: "Next version",
					disabled: index === count - 1,
					onClick: () => store.stepBranch(messageId, 1),
					className: CHAT_ICON_BUTTON_CLASS,
					children: /* @__PURE__ */ jsx(ChevronRight, { className: "rtl:rotate-180" })
				})
			})
		]
	});
}
/** The `Message` branch switcher ("‹ 2 / 3 ›") for the message's alternatives; hidden when there is only one. */
function MessageBranches({ className }) {
	const { message } = useMessageContext();
	return /* @__PURE__ */ jsx(BranchSwitcher, {
		messageId: message.id,
		className
	});
}
/** The preset message, built only from the `Message.*` parts. */
const ChatMessageView = /* @__PURE__ */ memo(function ChatMessageView({ message, isLast = false, classNames, assistantAvatar, assistantName, ...options }) {
	if (message.role === "user") return /* @__PURE__ */ jsxs(MessageRoot, {
		message,
		isLast,
		align: "end",
		className: cn("flex-col items-end gap-0.5 data-[align=end]:flex-col", classNames?.root),
		children: [
			/* @__PURE__ */ jsx(MessageAttachments$1, {}),
			/* @__PURE__ */ jsx(MessageBubble, {
				className: classNames?.bubble,
				markdown: options.markdown
			}),
			/* @__PURE__ */ jsxs(MessageActions$1, {
				visible: "hover",
				className: classNames?.actions,
				children: [
					/* @__PURE__ */ jsx(MessageBranches, {}),
					/* @__PURE__ */ jsx(MessageEdit, {}),
					/* @__PURE__ */ jsx(MessageCopy, {})
				]
			})
		]
	});
	return /* @__PURE__ */ jsxs(MessageRoot, {
		message,
		isLast,
		className: classNames?.root,
		children: [/* @__PURE__ */ jsx(MessageAvatar$1, {
			className: classNames?.avatar,
			children: assistantAvatar
		}), /* @__PURE__ */ jsxs(MessageContent$1, {
			className: classNames?.content,
			children: [
				assistantName ? /* @__PURE__ */ jsx(MessageName, { children: assistantName }) : null,
				/* @__PURE__ */ jsx(MessageParts, { ...options }),
				/* @__PURE__ */ jsx(MessageStatus$1, {}),
				/* @__PURE__ */ jsxs(MessageActions$1, {
					className: cn("-ms-1", classNames?.actions),
					children: [
						/* @__PURE__ */ jsx(MessageCopy, {}),
						/* @__PURE__ */ jsx(MessageFeedback, { value: "up" }),
						/* @__PURE__ */ jsx(MessageFeedback, { value: "down" }),
						/* @__PURE__ */ jsx(MessageRegenerate, {}),
						/* @__PURE__ */ jsx(MessageBranches, {})
					]
				})
			]
		})]
	});
});
/** The message parts, for building your own message layout. */
const Message$1 = {
	Root: MessageRoot,
	Avatar: MessageAvatar$1,
	Name: MessageName,
	Content: MessageContent$1,
	Attachments: MessageAttachments$1,
	Bubble: MessageBubble,
	Editor: MessageEditor,
	Parts: MessageParts,
	Status: MessageStatus$1,
	Actions: MessageActions$1,
	Copy: MessageCopy,
	Feedback: MessageFeedback,
	Regenerate: MessageRegenerate,
	Edit: MessageEdit,
	Branches: MessageBranches
};
//#endregion
export { BranchSwitcher, ChatMessageView, Message$1 as Message, useMessageContext };
