"use client";
import { parseMarkup } from "../core/markup.js";
import { readableInkOn } from "../core/color.js";
import { useChatFormatters } from "../react/formatters.js";
import { reactionItemLabel } from "./reaction-label.js";
import { createContext, useContext } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { EmojiPicker } from "@kitora/pickers/ui";
import { PresenceDot } from "@kitora/display";
import { Attachment } from "@kitora/ui/attachment";
import { IconName } from "@kitora/ui/icon-name";
import { Avatar, AvatarFallback, AvatarImage } from "@kitora/ui/avatar";
import { cn } from "@kitora/ui/utils";
//#region src/ui/parts.tsx
/**
* Chat presence onto display's presence set, whose `PresenceDot` draws every dot here: its "busy"
* is our "do not disturb" (and it speaks it as "Do not disturb").
*/
const DISPLAY_PRESENCE = {
	online: "online",
	away: "away",
	dnd: "busy",
	offline: "offline"
};
/** Avatar background when a user has no colour of their own. */
const FALLBACK_AVATAR_COLOR = "#64748b";
/** Below this pixel size an initials avatar shows one letter; two do not fit legibly. */
const TWO_LETTER_MIN_PX = 22;
/** Initials for the fallback avatar: first letters of the first `max` words. */
function initials(name, max = 2) {
	return name.split(/\s+/).filter(Boolean).slice(0, max).map((w) => w[0]?.toUpperCase() ?? "").join("");
}
/**
* Square-ish avatar (Slack style) with an optional presence dot: `@kitora/ui`'s Avatar (a broken
* image falls back to initials without a flash) on the user's own colour, any pixel size, and
* display's `PresenceDot` in the corner.
*/
function ChatAvatar({ user, size = 32, presence = false, className }) {
	const color = user.color ?? FALLBACK_AVATAR_COLOR;
	return /* @__PURE__ */ jsxs("span", {
		className: cn("relative inline-flex shrink-0", className),
		style: {
			width: size,
			height: size
		},
		"data-slot": "chat-user-avatar",
		children: [/* @__PURE__ */ jsxs(Avatar, {
			className: "size-full rounded-md after:rounded-md after:border-0",
			children: [user.avatarUrl ? /* @__PURE__ */ jsx(AvatarImage, {
				src: user.avatarUrl,
				alt: "",
				className: "rounded-md"
			}) : null, /* @__PURE__ */ jsx(AvatarFallback, {
				"aria-hidden": true,
				className: "rounded-md font-semibold",
				style: {
					background: color,
					color: readableInkOn(color),
					fontSize: Math.max(9, size * .38)
				},
				children: initials(user.name, size < TWO_LETTER_MIN_PX ? 1 : 2)
			})]
		}), presence && user.presence ? /* @__PURE__ */ jsx(PresenceDot, {
			presence: DISPLAY_PRESENCE[user.presence],
			className: "absolute -end-0.5 -bottom-0.5 size-2.5"
		}) : null]
	});
}
/**
* Renders the kit's markup as elements. Mentions of `selfId` get the stronger highlight Slack
* uses for "you were mentioned"; unknown handles stay plain text colour.
*/
function MessageText({ text, users, selfId, onMention }) {
	return /* @__PURE__ */ jsx(Fragment$1, { children: parseMarkup(text, users).map((s, i) => {
		switch (s.kind) {
			case "text": return /* @__PURE__ */ jsx("span", { children: s.text }, i);
			case "bold": return /* @__PURE__ */ jsx("strong", {
				className: "font-semibold",
				children: s.text
			}, i);
			case "italic": return /* @__PURE__ */ jsx("em", { children: s.text }, i);
			case "strike": return /* @__PURE__ */ jsx("s", { children: s.text }, i);
			case "code": return /* @__PURE__ */ jsx("code", {
				className: "rounded border bg-muted px-1 py-px font-mono text-[0.9em] text-rose-700 dark:text-rose-400",
				children: s.text
			}, i);
			case "link": return /* @__PURE__ */ jsx("a", {
				href: s.href,
				target: "_blank",
				rel: "noreferrer noopener",
				className: "text-sky-700 underline decoration-current/40 underline-offset-2 hover:decoration-current dark:text-sky-400",
				children: s.href
			}, i);
			case "break": return /* @__PURE__ */ jsx("br", {}, i);
			case "mention": {
				const known = s.userId !== void 0;
				const userId = s.userId;
				return /* @__PURE__ */ jsxs("button", {
					type: "button",
					disabled: !known,
					onClick: userId ? () => onMention?.(userId) : void 0,
					className: cn("rounded px-0.5 font-medium", !known && "cursor-default text-muted-foreground", known && s.userId === selfId && "bg-amber-200/70 text-amber-950 dark:bg-amber-400/25 dark:text-amber-100", known && s.userId !== selfId && "bg-sky-500/10 text-sky-700 hover:bg-sky-500/20 dark:text-sky-300"),
					children: ["@", s.handle]
				}, i);
			}
		}
	}) });
}
const RenderersContext = /* @__PURE__ */ createContext({});
/** Sets renderers for every chat part below; unset ones keep the parent's. */
function ChatRenderersProvider({ renderers, children }) {
	const parent = useContext(RenderersContext);
	return /* @__PURE__ */ jsx(RenderersContext.Provider, {
		value: {
			...parent,
			...renderers
		},
		children
	});
}
/** The renderers in effect from the nearest {@link ChatRenderersProvider}; empty when there is none. */
function useChatRenderers() {
	return useContext(RenderersContext);
}
/** Text through the host's `text` renderer when one is set, else {@link MessageText}. */
function RenderedText(props) {
	const { text } = useChatRenderers();
	return text ? /* @__PURE__ */ jsx(Fragment$1, { children: text(props) }) : /* @__PURE__ */ jsx(MessageText, { ...props });
}
/**
* The pills under a message: emoji + count, highlighted when `selfId` reacted. Hovering a pill
* names who reacted. A trailing picker adds a new reaction.
*/
function ReactionBar({ reactions, selfId, users, onToggle }) {
	const entries = Object.entries(reactions ?? {});
	if (entries.length === 0) return null;
	const name = (id) => id === selfId ? "You" : users.find((u) => u.id === id)?.name ?? "Someone";
	return /* @__PURE__ */ jsxs("div", {
		className: "mt-1 flex flex-wrap items-center gap-1",
		children: [entries.map(([emoji, ids]) => {
			const mine = ids.includes(selfId);
			return /* @__PURE__ */ jsx(IconName, {
				label: `${ids.map(name).join(", ")} reacted with ${emoji}`,
				children: /* @__PURE__ */ jsxs("button", {
					type: "button",
					"aria-pressed": mine,
					onClick: () => onToggle(emoji),
					className: cn("inline-flex h-6 items-center gap-1 rounded-full border px-1.5 text-xs tabular-nums transition-colors", mine ? "border-sky-500/50 bg-sky-500/10 text-sky-700 dark:text-sky-300" : "bg-muted/50 text-muted-foreground hover:border-border-strong hover:bg-muted"),
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-[13px] leading-none",
						children: emoji
					}), ids.length]
				})
			}, emoji);
		}), /* @__PURE__ */ jsx(EmojiPicker, {
			onPick: onToggle,
			itemLabel: reactionItemLabel
		})]
	});
}
/** "Ana is typing…", "Ana and Ben are typing…", "Several people are typing…" with animated dots. */
function TypingIndicator({ userIds, users, className }) {
	const names = userIds.map((id) => users.find((u) => u.id === id)?.name.split(" ")[0] ?? "Someone");
	const text = names.length === 0 ? "" : names.length === 1 ? `${names[0]} is typing…` : names.length === 2 ? `${names[0]} and ${names[1]} are typing…` : "Several people are typing…";
	return /* @__PURE__ */ jsx("div", {
		"aria-live": "polite",
		className: cn("flex h-5 items-center gap-1.5 text-xs text-muted-foreground", className),
		children: names.length > 0 ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: "inline-flex items-center gap-0.5",
			children: [
				0,
				1,
				2
			].map((i) => /* @__PURE__ */ jsx("span", {
				className: "size-1 animate-bounce rounded-full bg-muted-foreground/70",
				style: { animationDelay: `${i * 140}ms` }
			}, i))
		}), /* @__PURE__ */ jsx("span", { children: text })] }) : null
	});
}
/** Tiny stacked avatars of the people who have read up to this message. */
function SeenReceipts({ userIds, users, max = 4 }) {
	if (userIds.length === 0) return null;
	const shown = userIds.slice(0, max);
	const names = userIds.map((id) => users.find((u) => u.id === id)?.name ?? "Someone");
	return /* @__PURE__ */ jsx(IconName, {
		label: `Seen by ${names.join(", ")}`,
		hint: true,
		children: /* @__PURE__ */ jsxs("div", {
			className: "mt-0.5 flex items-center justify-end gap-1 text-[11px] text-muted-foreground",
			children: [
				/* @__PURE__ */ jsx("span", { children: "Seen" }),
				/* @__PURE__ */ jsx("span", {
					className: "flex -space-x-1",
					children: shown.map((id) => {
						const u = users.find((x) => x.id === id);
						return u ? /* @__PURE__ */ jsx(ChatAvatar, {
							user: u,
							size: 14,
							className: "rounded-sm ring-1 ring-background"
						}, id) : null;
					})
				}),
				userIds.length > max ? /* @__PURE__ */ jsxs("span", {
					className: "tabular-nums",
					children: ["+", userIds.length - max]
				}) : null,
				/* @__PURE__ */ jsxs("span", {
					className: "sr-only",
					children: ["by ", names.join(", ")]
				})
			]
		})
	});
}
/** The message's files as ui `Attachment` cards: an image as its thumbnail, everything else with a file icon, the size through the chat's formatters. `onRemove` adds a × on each card's corner (composer use). */
function AttachmentList({ attachments, onRemove }) {
	const fmt = useChatFormatters();
	if (attachments.length === 0) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "mt-1 flex flex-wrap gap-1.5",
		children: attachments.map((a) => {
			const image = a.mime.startsWith("image/");
			const card = /* @__PURE__ */ jsx(Attachment, {
				name: a.name,
				size: fmt.bytes(a.size),
				kind: a.mime,
				icon: image && a.url ? /* @__PURE__ */ jsx("img", {
					src: a.url,
					alt: a.name
				}) : void 0
			}, a.id);
			if (!onRemove) return card;
			return /* @__PURE__ */ jsxs("div", {
				className: "group/att relative",
				children: [card, /* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": `Remove ${a.name}`,
					onClick: () => onRemove(a.id),
					className: "absolute -top-[5px] -end-[5px] grid size-4 place-items-center rounded-full bg-foreground text-[10px] text-background",
					children: "×"
				})]
			}, a.id);
		})
	});
}
//#endregion
export { AttachmentList, ChatAvatar, ChatRenderersProvider, DISPLAY_PRESENCE, MessageText, ReactionBar, RenderedText, SeenReceipts, TypingIndicator, initials, useChatRenderers };
