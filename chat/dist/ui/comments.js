"use client";
import { COMMENT_FILTERS, highlightPieces, matchesCommentFilter } from "../core/comments.js";
import { selectionIn } from "../dom/selection.js";
import { useChatFormatters } from "../react/formatters.js";
import { useCommentsContext } from "../react/comments.js";
import { useControllable } from "../react/controllable.js";
import { ChatAvatar, RenderedText } from "./parts.js";
import { Composer } from "./composer.js";
import { scrollIntoOwnScroller } from "./scroll-into-own-scroller.js";
import { useEffect, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { Check, MessageSquarePlus, RotateCcw, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kitora/ui/tabs";
//#region src/ui/comments.tsx
/** The rail's tab labels, one per filter in the closed `COMMENT_FILTERS` set. */
const FILTER_LABEL = {
	open: "Open",
	resolved: "Resolved",
	all: "All"
};
/**
* A block readers can comment on as a whole (an image, a table, a paragraph). Hovering shows a
* comment button in the right margin; open threads show a count badge; the active thread
* outlines the block.
*/
function CommentableBlock({ id, children, className }) {
	const api = useCommentsContext();
	const threads = api.threads.filter((t) => t.anchor.kind === "element" && t.anchor.elementId === id && !t.resolved);
	const active = threads.some((t) => t.id === api.activeId) || api.draft?.kind === "element" && api.draft.elementId === id;
	return /* @__PURE__ */ jsxs("div", {
		"data-comment-anchor": id,
		"data-commented": threads.length > 0 ? "" : void 0,
		"data-active": active ? "" : void 0,
		className: cn("group/cb relative rounded-md transition-shadow", threads.length > 0 && "bg-amber-400/5", active && "ring-2 ring-amber-400/70", className),
		children: [children, /* @__PURE__ */ jsx("div", {
			className: "absolute top-1 -end-9 flex flex-col items-center gap-1",
			children: threads.length > 0 ? /* @__PURE__ */ jsxs("button", {
				type: "button",
				"aria-label": `${threads.length} ${threads.length === 1 ? "comment" : "comments"} on this block`,
				onClick: () => api.setActive(threads[0]?.id ?? null),
				className: "flex h-6 items-center gap-0.5 rounded-full bg-amber-400 px-1.5 text-[11px] font-semibold text-amber-950 tabular-nums shadow-sm",
				children: [/* @__PURE__ */ jsx(MessageSquarePlus, { className: "size-3" }), threads.length]
			}) : /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": "Comment on this block",
				onClick: () => api.startDraft({
					kind: "element",
					elementId: id
				}),
				className: "grid size-6 place-items-center rounded-full border bg-background text-muted-foreground opacity-0 shadow-sm group-hover/cb:opacity-100 hover:text-foreground focus-visible:opacity-100",
				children: /* @__PURE__ */ jsx(MessageSquarePlus, { className: "size-3.5" })
			})
		})]
	});
}
/**
* Plain text whose selected ranges can be commented. Select text and a "Comment" button appears
* above the selection; open range threads are highlighted (darker where they overlap), and
* clicking a highlight activates its thread in the rail.
*/
function CommentableText({ id, text, as: Tag = "p", className }) {
	const api = useCommentsContext();
	const ref = useRef(null);
	const [pending, setPending] = useState(null);
	const threads = api.threads.filter((t) => t.anchor.kind === "range" && t.anchor.elementId === id && !t.resolved);
	const draftRange = api.draft?.kind === "range" && api.draft.elementId === id ? api.draft : null;
	const pieces = highlightPieces(text, draftRange ? [...threads, {
		id: "__draft",
		anchor: draftRange,
		comments: [],
		resolved: false
	}] : threads);
	const onMouseUp = () => {
		const root = ref.current;
		setPending(root ? selectionIn(root) : null);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "relative",
		children: [/* @__PURE__ */ jsx(Tag, {
			ref: (el) => {
				ref.current = el;
			},
			"data-comment-anchor": id,
			onMouseUp,
			onKeyUp: (e) => {
				if (e.shiftKey) onMouseUp();
			},
			className,
			children: pieces.map((p) => p.threadIds.length === 0 ? /* @__PURE__ */ jsx("span", { children: p.text }, p.start) : /* @__PURE__ */ jsx("mark", {
				"data-thread-ids": p.threadIds.join(" "),
				role: "button",
				tabIndex: 0,
				onClick: () => api.setActive(p.threadIds.find((t) => t !== "__draft") ?? null),
				onKeyDown: (e) => {
					if (e.key !== "Enter" && e.key !== " ") return;
					e.preventDefault();
					api.setActive(p.threadIds.find((t) => t !== "__draft") ?? null);
				},
				className: cn("cursor-pointer rounded-[2px] text-inherit", p.threadIds.includes(api.activeId ?? "") || p.threadIds.includes("__draft") ? "bg-amber-300/80 dark:bg-amber-400/40" : p.threadIds.length > 1 ? "bg-amber-300/60 dark:bg-amber-400/30" : "bg-amber-200/60 dark:bg-amber-400/15"),
				children: p.text
			}, p.start))
		}), pending ? /* @__PURE__ */ jsxs("button", {
			type: "button",
			onMouseDown: (e) => e.preventDefault(),
			onClick: () => {
				api.startDraft({
					kind: "range",
					elementId: id,
					start: pending.start,
					end: pending.end,
					quote: text.slice(pending.start, pending.end)
				});
				setPending(null);
				window.getSelection()?.removeAllRanges();
			},
			className: "absolute z-20 flex h-7 -translate-x-1/2 -translate-y-full items-center gap-1 rounded-md bg-foreground px-2 text-xs font-medium text-background shadow-lg",
			style: {
				left: pending.x,
				top: pending.y - 6
			},
			children: [/* @__PURE__ */ jsx(MessageSquarePlus, { className: "size-3.5" }), " Comment"]
		}) : null]
	});
}
/** Narrows a tab value Base UI reports (`unknown`) back to the closed filter set. */
function isCommentFilter(value) {
	return COMMENT_FILTERS.some((f) => f === value);
}
/**
* The rail of thread cards: filter tabs, the new-comment card, then one card per thread. The
* filter is the ui kit's `Tabs` (a real tablist with one tabpanel per filter, arrow keys included),
* and the Tabs root itself is the rail's `complementary` landmark, so the rail adds no element of
* its own. Place it in a host column, or in the sidebar kit's `SidebarLayout` `aside` slot next to
* a nav sidebar, the way `ChatApp` places its thread panel.
*/
function CommentsRail({ className, order, filter: filterProp, defaultFilter = "open", onFilterChange }) {
	const api = useCommentsContext();
	const [filter, setFilter] = useControllable({
		value: filterProp,
		defaultValue: defaultFilter,
		onChange: onFilterChange
	});
	const rank = (t) => {
		const i = order?.indexOf(t.anchor.elementId) ?? -1;
		return (i === -1 ? 999 : i) * 1e5 + (t.anchor.kind === "range" ? t.anchor.start : 0);
	};
	const shown = api.threads.filter((t) => matchesCommentFilter(t, filter)).toSorted((a, b) => rank(a) - rank(b));
	const counts = {
		open: api.threads.filter((t) => !t.resolved).length,
		resolved: api.threads.filter((t) => t.resolved).length,
		all: api.threads.length
	};
	const list = /* @__PURE__ */ jsxs(Fragment$1, { children: [
		api.draft ? /* @__PURE__ */ jsxs("div", {
			className: "rounded-lg border border-amber-400/60 bg-card p-2 shadow-sm",
			children: [api.draft.kind === "range" ? /* @__PURE__ */ jsx(Quote, { text: api.draft.quote }) : null, /* @__PURE__ */ jsx(Composer, {
				autoFocus: true,
				users: api.users,
				placeholder: "Add a comment… @ to mention",
				submitLabel: "Comment",
				showToolbar: false,
				allowAttachments: false,
				compact: true,
				onSend: (text) => api.submitDraft(text),
				onCancel: api.cancelDraft
			})]
		}) : null,
		shown.length === 0 && !api.draft ? /* @__PURE__ */ jsx("p", {
			className: "px-2 py-6 text-center text-xs text-muted-foreground",
			children: filter === "resolved" ? "No resolved comments." : "No comments yet. Select text or hover a block to add one."
		}) : null,
		shown.map((t) => /* @__PURE__ */ jsx(ThreadCard, { thread: t }, t.id))
	] });
	return /* @__PURE__ */ jsxs(Tabs, {
		value: filter,
		onValueChange: (next) => {
			if (isCommentFilter(next)) setFilter(next);
		},
		render: /* @__PURE__ */ jsx("aside", { "aria-label": "Comments" }),
		"data-filter": filter,
		className: cn("min-h-0 gap-0", className),
		children: [/* @__PURE__ */ jsx(TabsList, {
			variant: "line",
			"aria-label": "Filter comments",
			className: "h-9 w-full shrink-0 justify-start gap-1 rounded-none border-b px-2",
			children: COMMENT_FILTERS.map((f) => /* @__PURE__ */ jsxs(TabsTrigger, {
				value: f,
				className: "h-6 flex-none px-2 text-xs",
				children: [
					FILTER_LABEL[f],
					" ",
					/* @__PURE__ */ jsx("span", {
						className: "tabular-nums opacity-70",
						children: counts[f]
					})
				]
			}, f))
		}), COMMENT_FILTERS.map((f) => /* @__PURE__ */ jsx(TabsContent, {
			value: f,
			className: "min-h-0 space-y-2 overflow-y-auto p-2 text-[13px]",
			children: f === filter ? list : null
		}, f))]
	});
}
function Quote({ text }) {
	return /* @__PURE__ */ jsx("p", {
		className: "mb-1.5 line-clamp-2 border-s-2 border-amber-400 ps-2 text-xs text-muted-foreground",
		children: text
	});
}
/** One thread: quote, comments, resolve / reopen, delete own comments, reply composer when active. */
function ThreadCard({ thread: t }) {
	const api = useCommentsContext();
	const fmt = useChatFormatters();
	const active = api.activeId === t.id;
	const ref = useRef(null);
	const user = (id) => api.users.find((u) => u.id === id) ?? {
		id,
		name: "Unknown",
		handle: "unknown"
	};
	useEffect(() => {
		if (active && ref.current) scrollIntoOwnScroller(ref.current, "smooth");
	}, [active]);
	return /* @__PURE__ */ jsxs("div", {
		ref,
		"data-thread-id": t.id,
		"data-state": t.resolved ? "resolved" : "open",
		"data-active": active ? "" : void 0,
		role: "group",
		"aria-label": t.anchor.kind === "range" ? `Comment thread on “${t.anchor.quote}”` : `Comment thread on block ${t.anchor.elementId}`,
		tabIndex: 0,
		onClick: () => api.setActive(t.id),
		onKeyDown: (e) => {
			if (e.target !== e.currentTarget || e.key !== "Enter" && e.key !== " ") return;
			e.preventDefault();
			api.setActive(t.id);
		},
		className: cn("rounded-lg border bg-card p-2 text-[13px] transition-shadow", active ? "border-amber-400/70 shadow-md" : "hover:border-border-strong", t.resolved && "opacity-75"),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-1 flex items-center gap-1",
				children: [
					t.anchor.kind === "range" ? /* @__PURE__ */ jsx(Quote, { text: t.anchor.quote }) : /* @__PURE__ */ jsxs("span", {
						className: "text-[11px] text-muted-foreground",
						children: ["On block · ", t.anchor.elementId]
					}),
					/* @__PURE__ */ jsx("span", { className: "ms-auto" }),
					t.resolved ? /* @__PURE__ */ jsx(IconName, {
						label: "Reopen",
						children: /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": "Reopen thread",
							onClick: (e) => {
								e.stopPropagation();
								api.reopen(t.id);
							},
							className: "grid size-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground",
							children: /* @__PURE__ */ jsx(RotateCcw, { className: "size-3.5" })
						})
					}) : /* @__PURE__ */ jsx(IconName, {
						label: "Resolve",
						children: /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": "Resolve thread",
							onClick: (e) => {
								e.stopPropagation();
								api.resolve(t.id);
							},
							className: "grid size-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-600",
							children: /* @__PURE__ */ jsx(Check, { className: "size-3.5" })
						})
					})
				]
			}),
			/* @__PURE__ */ jsx("ul", {
				className: "space-y-2",
				children: t.comments.map((c) => {
					const a = user(c.authorId);
					return /* @__PURE__ */ jsxs("li", {
						className: "group/c flex gap-2",
						children: [/* @__PURE__ */ jsx(ChatAvatar, {
							user: a,
							size: 22
						}), /* @__PURE__ */ jsxs("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-baseline gap-1.5",
								children: [
									/* @__PURE__ */ jsx("span", {
										className: "text-xs font-semibold",
										children: a.name
									}),
									/* @__PURE__ */ jsx("span", {
										className: "text-[11px] text-muted-foreground",
										children: fmt.relative(c.createdAt)
									}),
									c.authorId === api.selfId ? /* @__PURE__ */ jsx("button", {
										type: "button",
										"aria-label": "Delete comment",
										onClick: (e) => {
											e.stopPropagation();
											api.deleteComment(t.id, c.id);
										},
										className: "ms-auto hidden size-5 place-items-center rounded text-muted-foreground group-hover/c:grid hover:text-destructive",
										children: /* @__PURE__ */ jsx(Trash2, { className: "size-3" })
									}) : null
								]
							}), /* @__PURE__ */ jsx("div", {
								className: "leading-5 break-words whitespace-pre-wrap",
								children: /* @__PURE__ */ jsx(RenderedText, {
									text: c.text,
									users: api.users,
									selfId: api.selfId
								})
							})]
						})]
					}, c.id);
				})
			}),
			t.resolved && t.resolvedBy ? /* @__PURE__ */ jsxs("p", {
				className: "mt-1.5 flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400",
				children: [
					/* @__PURE__ */ jsx(Check, { className: "size-3" }),
					" Resolved by ",
					user(t.resolvedBy).name,
					t.resolvedAt ? ` · ${fmt.relative(t.resolvedAt)}` : ""
				]
			}) : null,
			active ? /* @__PURE__ */ jsx("div", {
				role: "presentation",
				className: "mt-2",
				onClick: (e) => e.stopPropagation(),
				children: /* @__PURE__ */ jsx(Composer, {
					users: api.users,
					placeholder: t.resolved ? "Reply to reopen…" : "Reply… @ to mention",
					submitLabel: "Reply",
					showToolbar: false,
					allowAttachments: false,
					compact: true,
					onSend: (text) => api.reply(t.id, text)
				})
			}) : null
		]
	});
}
//#endregion
export { CommentableBlock, CommentableText, CommentsRail, ThreadCard };
