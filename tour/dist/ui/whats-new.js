"use client";
import { useControllable } from "../react/controllable.js";
import { DEFAULT_TOUR_MESSAGES, resolveMessages } from "./messages.js";
import { createContext, useContext, useMemo, useState } from "react";
import { Popover } from "@kitora/overlay";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Sparkles } from "lucide-react";
//#region src/ui/whats-new.tsx
/** A small count pill; renders nothing at zero. */
function UnseenCount({ count, className }) {
	if (count <= 0) return null;
	return /* @__PURE__ */ jsx("span", {
		className: cn("inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums", className),
		children: count > 9 ? "9+" : count
	});
}
const dateFormat = /* @__PURE__ */ new Intl.DateTimeFormat("en", {
	month: "short",
	day: "numeric",
	timeZone: "UTC"
});
/** `2026-10-14` → `Oct 14`. The default date formatter; every part takes `formatDate` so a host can localise. */
function formatAnnouncementDate(iso) {
	const time = Date.parse(iso);
	return Number.isNaN(time) ? iso : dateFormat.format(time);
}
/** One entry of the feed: tag, date, title (a link when it has an `href`), body and a "new" dot when unseen. */
function AnnouncementItem({ announcement: a, unseen, formatDate = formatAnnouncementDate, className, classNames: cx, newLabel = DEFAULT_TOUR_MESSAGES.newBadge, ...props }) {
	return /* @__PURE__ */ jsxs("article", {
		"data-announcement": a.id,
		"data-unseen": unseen ? "" : void 0,
		className: cn("relative flex flex-col gap-0.5 px-3 py-2", className),
		...props,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: cn("flex items-center gap-1.5 text-[11px] text-muted-foreground", cx?.meta),
				children: [
					unseen ? /* @__PURE__ */ jsx("span", {
						role: "img",
						"aria-label": newLabel,
						className: "size-1.5 rounded-full bg-primary"
					}) : null,
					a.tag ? /* @__PURE__ */ jsx("span", {
						className: cn("rounded bg-muted px-1 py-px font-medium text-foreground/80", cx?.tag),
						children: a.tag
					}) : null,
					/* @__PURE__ */ jsx("time", {
						dateTime: a.date,
						className: cn("tabular-nums", cx?.date),
						children: formatDate(a.date)
					})
				]
			}),
			/* @__PURE__ */ jsx("h3", {
				className: cn("text-[13px] leading-5 font-medium", cx?.title),
				children: a.href ? /* @__PURE__ */ jsx("a", {
					href: a.href,
					className: "hover:underline",
					children: a.title
				}) : a.title
			}),
			a.body ? /* @__PURE__ */ jsx("p", {
				className: cn("text-[13px] leading-5 text-muted-foreground", cx?.body),
				children: a.body
			}) : null
		]
	});
}
/** A divided list of announcements, or the `empty` content when there are none. */
function AnnouncementList({ items, isUnseen, empty, formatDate, renderItem, className, itemClassName }) {
	if (items.length === 0) return /* @__PURE__ */ jsx("div", {
		className: cn("px-3 py-6 text-center text-muted-foreground", className),
		children: empty
	});
	return /* @__PURE__ */ jsx("div", {
		className: cn("divide-y", className),
		children: items.map((a) => /* @__PURE__ */ jsx("div", {
			className: "contents",
			children: renderItem ? renderItem(a, isUnseen(a.id)) : /* @__PURE__ */ jsx(AnnouncementItem, {
				announcement: a,
				unseen: isUnseen(a.id),
				formatDate,
				className: itemClassName
			})
		}, a.id))
	});
}
const FeedContext = /* @__PURE__ */ createContext(null);
function useFeedContext() {
	const value = useContext(FeedContext);
	if (!value) throw new Error("tour: Feed.* parts must sit inside <Feed.Root>");
	return value;
}
/** The root of a composed feed: a popover on `trigger` that hands the announcements to every `Feed.*` part; opening it marks everything seen. */
function FeedRoot({ announcements, trigger, open: controlledOpen, defaultOpen = false, onOpenChange, side = "bottom", align = "end", messages, formatDate = formatAnnouncementDate, className, children }) {
	const m = useMemo(() => resolveMessages(messages), [messages]);
	const [open, setOpen] = useControllable(controlledOpen, defaultOpen, onOpenChange);
	const [fresh, setFresh] = useState([]);
	const change = (next) => {
		setOpen(next);
		if (next) {
			setFresh(announcements.unseen.map((a) => a.id));
			announcements.markAllSeen();
		}
	};
	return /* @__PURE__ */ jsx(FeedContext, {
		value: {
			announcements,
			messages: m,
			formatDate,
			fresh,
			clearFresh: () => setFresh([])
		},
		children: /* @__PURE__ */ jsx(Popover, {
			name: m.whatsNew,
			trigger,
			open,
			onOpenChange: change,
			side,
			align,
			className: cn("w-80 gap-0 p-0", className),
			children
		})
	});
}
/** The default trigger: "✦ What's new" with the unseen count. */
function FeedTrigger({ className, children, ...props }) {
	const { announcements, messages } = useFeedContext();
	const count = announcements.unseenCount;
	return /* @__PURE__ */ jsxs(Button, {
		size: "sm",
		variant: "ghost",
		"data-whats-new-trigger": "",
		"aria-label": count > 0 ? `${messages.whatsNew}, ${count} new` : messages.whatsNew,
		className,
		...props,
		children: [children ?? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Sparkles, {}), messages.whatsNew] }), /* @__PURE__ */ jsx(UnseenCount, { count })]
	});
}
/** The feed's top row, holding the title and "Mark all read". */
function FeedHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-center gap-2 border-b px-3 py-2", className),
		...props
	});
}
/** The feed's heading; shows the "What's new" text unless given children. */
function FeedTitle({ className, children, ...props }) {
	const { messages } = useFeedContext();
	return /* @__PURE__ */ jsx("h2", {
		className: cn("flex-1 text-[13px] font-semibold", className),
		...props,
		children: children ?? messages.whatsNew
	});
}
/** Clears this visit's "new" dots (the badge already cleared on open). */
function FeedMarkAllRead({ className, children }) {
	const { messages, clearFresh } = useFeedContext();
	return /* @__PURE__ */ jsx(Button, {
		size: "xs",
		variant: "ghost",
		className: cn("text-muted-foreground", className),
		onClick: clearFresh,
		"data-feed-action": "mark-all-read",
		children: children ?? messages.markAllRead
	});
}
/** The scrolling list of announcements, with "new" dots on the ones unseen when the feed opened. */
function FeedList({ renderItem, className, itemClassName }) {
	const { announcements, messages, formatDate, fresh } = useFeedContext();
	return /* @__PURE__ */ jsx("div", {
		className: cn("max-h-80 overflow-y-auto", className),
		children: /* @__PURE__ */ jsx(AnnouncementList, {
			items: announcements.items,
			isUnseen: (id) => fresh.includes(id),
			empty: messages.nothingNew,
			formatDate,
			renderItem,
			itemClassName
		})
	});
}
/** The feed's bottom row, for a link to the full changelog. */
function FeedFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("border-t px-3 py-2", className),
		...props
	});
}
/** The what's-new feed's parts; `WhatsNew` is built from these. */
const Feed = {
	Root: FeedRoot,
	Trigger: FeedTrigger,
	Header: FeedHeader,
	Title: FeedTitle,
	MarkAllRead: FeedMarkAllRead,
	List: FeedList,
	Footer: FeedFooter
};
/** The ready-made feed, built only from the `Feed.*` parts. */
function WhatsNew({ announcements, trigger, footer, renderItem, className, classNames: cx, ...root }) {
	return /* @__PURE__ */ jsxs(Feed.Root, {
		announcements,
		trigger: trigger ?? /* @__PURE__ */ jsx(Feed.Trigger, { className: cx?.trigger }),
		className: cn(className, cx?.popup),
		...root,
		children: [
			/* @__PURE__ */ jsxs(Feed.Header, {
				className: cx?.header,
				children: [/* @__PURE__ */ jsx(Feed.Title, { className: cx?.title }), /* @__PURE__ */ jsx(Feed.MarkAllRead, { className: cx?.markAllRead })]
			}),
			/* @__PURE__ */ jsx(Feed.List, {
				renderItem,
				className: cx?.list,
				itemClassName: cx?.item
			}),
			footer ? /* @__PURE__ */ jsx(Feed.Footer, {
				className: cx?.footer,
				children: footer
			}) : null
		]
	});
}
//#endregion
export { AnnouncementItem, AnnouncementList, Feed, UnseenCount, WhatsNew, formatAnnouncementDate };
