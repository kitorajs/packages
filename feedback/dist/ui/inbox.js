"use client";
import { badgeLabel, groupByDay, relativeTime, unreadCount } from "../core/inbox.js";
import { useControllableState } from "../react/controllable.js";
import { useInbox, useInboxView } from "../react/inbox.js";
import { createContext, useContext, useMemo } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { useCurrentTime, useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import { Bell, Check, CheckCheck, X } from "lucide-react";
import { EnsureOverlayUi, Popover } from "@kitora/overlay";
import { Badge } from "@kitora/ui/badge";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { CountBadge } from "@kitora/display";
import { Checkbox } from "@kitora/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@kitora/ui/tabs";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/inbox.tsx
/**
* The bell's red count; nothing at zero. Display's `CountBadge` (the one
* implementation, and the one to import for your own icons) pinned to the
* corner and hidden from assistive tech, because the bell's own name already
* says the count. Private: feedback no longer exports a second CountBadge.
*/
function BellCountBadge({ count, max = 99, dot = false, className }) {
	return /* @__PURE__ */ jsx(CountBadge, {
		count,
		max,
		dot,
		corner: true,
		decorative: true,
		className: cn("bg-red-500", className)
	});
}
const TONE_DOT = {
	default: "bg-sky-500",
	success: "bg-emerald-500",
	warning: "bg-amber-500",
	error: "bg-red-500"
};
function initials(name) {
	return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
}
const InboxContext = /* @__PURE__ */ createContext(null);
/** The inbox view a part is inside; parts throw outside `Inbox.Root`. */
function useInboxContext() {
	const v = useContext(InboxContext);
	if (!v) throw new Error("Inbox parts must be inside <Inbox.Root>.");
	return v;
}
/** The root of a notification centre: runs the inbox view (tab, unread filter) and gives it to every part inside. */
function Root({ children, className, classNames = {}, ...options }) {
	const view = useInboxView(options);
	return /* @__PURE__ */ jsx(InboxContext.Provider, {
		value: {
			...view,
			classNames
		},
		children: /* @__PURE__ */ jsx("div", {
			"data-part": "inbox",
			"data-unread-only": view.unreadOnly ? "" : void 0,
			className: cn("flex min-h-0 flex-col text-[13px]", classNames.root, className),
			children
		})
	});
}
/** The header row: a title, the unread count, and its children (the controls) on the right. */
function Header({ title = "Notifications", children, className }) {
	const { unread, classNames } = useInboxContext();
	return /* @__PURE__ */ jsxs("div", {
		"data-part": "header",
		className: cn("flex items-center gap-2 border-b px-3 py-2", classNames.header, className),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "font-semibold whitespace-nowrap",
				children: title
			}),
			unread > 0 ? /* @__PURE__ */ jsxs(Badge, {
				variant: "secondary",
				className: "h-4 px-1.5 text-[11px] font-normal text-muted-foreground tabular-nums",
				children: [unread, " unread"]
			}) : null,
			children ? /* @__PURE__ */ jsx("div", {
				className: "ms-auto flex items-center gap-1",
				children
			}) : null
		]
	});
}
/** A checkbox that shows only unread rows when checked. */
function UnreadToggle({ label = "Unread", className }) {
	const { unreadOnly, setUnreadOnly } = useInboxContext();
	return /* @__PURE__ */ jsxs("label", {
		"data-part": "unread-toggle",
		className: cn("flex h-6 cursor-pointer items-center gap-1.5 rounded px-1.5 text-[12px] whitespace-nowrap text-muted-foreground hover:bg-muted", className),
		children: [/* @__PURE__ */ jsx(Checkbox, {
			checked: unreadOnly,
			onCheckedChange: (checked) => setUnreadOnly(checked),
			className: "size-3.5"
		}), label]
	});
}
/** Marks every row in the current tab read. */
function MarkAllRead({ label = "Mark all read", className }) {
	const { unread, store, tab } = useInboxContext();
	return /* @__PURE__ */ jsxs(Button, {
		type: "button",
		size: "xs",
		variant: "ghost",
		"data-part": "mark-all-read",
		disabled: unread === 0,
		onClick: () => store.markAllRead(tab ?? void 0),
		className: cn("px-1.5 text-[12px] font-normal text-muted-foreground", className),
		children: [
			/* @__PURE__ */ jsx(CheckCheck, { className: "size-3.5" }),
			" ",
			label
		]
	});
}
/** The tab value standing for "All" inside the ui Tabs (group ids are host strings, so a NUL-led value cannot clash). */
const ALL_TAB = "\0all";
/** All plus one tab per group, each with its unread count, on the @kitora/ui Tabs (arrow keys included). Nothing when `groups` is empty. */
function Tabs$1({ groups, allLabel = "All", className }) {
	const { items, tab, setTab, classNames } = useInboxContext();
	if (groups.length === 0) return null;
	const tabs = [{
		id: null,
		label: allLabel
	}, ...groups];
	return /* @__PURE__ */ jsx(Tabs, {
		value: tab ?? ALL_TAB,
		onValueChange: (value) => setTab(value === ALL_TAB || typeof value !== "string" ? null : value),
		"data-part": "tabs",
		className: cn("gap-0 border-b px-2", classNames.tabs, className),
		children: /* @__PURE__ */ jsx(TabsList, {
			variant: "line",
			"aria-label": "Notification groups",
			className: "h-8 gap-0.5 p-0",
			children: tabs.map((g) => {
				const n = unreadCount(items, g.id ?? void 0);
				return /* @__PURE__ */ jsxs(TabsTrigger, {
					value: g.id ?? ALL_TAB,
					"data-selected": tab === g.id ? "" : void 0,
					className: cn("h-8 flex-none px-2 text-[12px]", classNames.tab),
					children: [g.label, n > 0 ? /* @__PURE__ */ jsx(Badge, {
						variant: "secondary",
						className: "h-4 px-1 text-[10px] tabular-nums",
						children: badgeLabel(n)
					}) : null]
				}, g.id ?? ALL_TAB);
			})
		})
	});
}
/** `own`, else {@link relativeTime} in the locale and zone in effect (the runtime's, or a HydrationDefaultsProvider's until hydration). */
function useDefaultFormatTime(own) {
	const locale = useDefaultLocale();
	const timeZone = useDefaultTimeZone();
	return useMemo(() => own ?? ((ms, now) => relativeTime(ms, now, locale, timeZone)), [
		own,
		locale,
		timeZone
	]);
}
/** The scrolling list, bucketed by day. */
function Items({ now: nowProp, formatTime: formatTimeProp, renderItem, onOpen, empty, className }) {
	const { view, unreadOnly, classNames } = useInboxContext();
	const clock = useCurrentTime();
	const now = nowProp ?? clock;
	const formatTime = useDefaultFormatTime(formatTimeProp);
	const timeZone = useDefaultTimeZone();
	return /* @__PURE__ */ jsx("div", {
		"data-part": "items",
		className: cn("min-h-0 flex-1 overflow-y-auto", classNames.items, className),
		children: view.length === 0 ? /* @__PURE__ */ jsx("div", {
			"data-part": "empty",
			className: cn("grid place-items-center px-6 py-10 text-center text-[12px] text-muted-foreground", classNames.empty),
			children: empty ?? (unreadOnly ? "You're all caught up." : "No notifications yet.")
		}) : groupByDay(view, now, timeZone).map((g) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
			"data-part": "day",
			className: cn("sticky top-0 z-10 bg-popover/95 px-3 pt-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase backdrop-blur", classNames.dayLabel),
			children: g.label
		}), /* @__PURE__ */ jsx("ul", { children: g.items.map((n) => renderItem ? /* @__PURE__ */ jsx("li", { children: renderItem(n, {
			now,
			formatTime
		}) }, n.id) : /* @__PURE__ */ jsx(Item, {
			notification: n,
			now,
			formatTime,
			onOpen
		}, n.id)) })] }, g.label))
	});
}
/** The default row: avatar with a tone dot, title, body, time, and read / remove on hover. */
function Item({ notification: n, now, formatTime: formatTimeProp, onOpen, className }) {
	const { store, classNames } = useInboxContext();
	const formatTime = useDefaultFormatTime(formatTimeProp);
	return /* @__PURE__ */ jsxs("li", {
		"data-part": "item",
		"data-read": n.read ? "" : void 0,
		className: cn("group/row relative flex gap-2.5 px-3 py-2 hover:bg-[color:var(--dk-list-hover,color-mix(in_oklab,var(--muted)_60%,transparent))]", !n.read && "bg-primary/[0.03]", classNames.item, className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "relative mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground",
				children: [n.actor ? initials(n.actor) : /* @__PURE__ */ jsx(Bell, { className: "size-3.5" }), /* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: cn("absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-popover", TONE_DOT[n.tone ?? "default"])
				})]
			}),
			/* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => {
					store.markRead(n.id);
					onOpen?.(n);
				},
				className: "min-w-0 flex-1 text-start outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset",
				children: [/* @__PURE__ */ jsxs("div", {
					className: cn("flex items-baseline gap-2 leading-5", n.read ? "text-muted-foreground" : "font-medium text-foreground"),
					children: [/* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "flex-1",
						children: n.title
					}), /* @__PURE__ */ jsx("time", {
						dateTime: new Date(n.createdAt).toISOString(),
						className: "shrink-0 text-[11px] font-normal text-muted-foreground tabular-nums",
						children: formatTime(n.createdAt, now)
					})]
				}), n.body ? /* @__PURE__ */ jsx("p", {
					className: "line-clamp-2 text-[12px] leading-4 text-muted-foreground",
					children: n.body
				}) : null]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "relative z-10 flex shrink-0 items-start gap-0.5",
				children: [!n.read ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: "mt-2 size-1.5 rounded-full bg-primary group-focus-within/row:hidden group-hover/row:hidden"
				}), /* @__PURE__ */ jsx("span", {
					className: "sr-only",
					children: "Unread"
				})] }) : null, /* @__PURE__ */ jsxs("div", {
					className: "hidden gap-0.5 group-focus-within/row:flex group-hover/row:flex",
					children: [/* @__PURE__ */ jsx(IconName, {
						label: n.read ? "Mark unread" : "Mark read",
						children: /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": n.read ? `Mark "${n.title}" unread` : `Mark "${n.title}" read`,
							onClick: () => store.markRead(n.id, !n.read),
							className: "text-muted-foreground hover:bg-background",
							children: /* @__PURE__ */ jsx(Check, { className: "size-3.5" })
						})
					}), /* @__PURE__ */ jsx(IconName, {
						label: "Remove",
						children: /* @__PURE__ */ jsx(Button, {
							type: "button",
							size: "icon-xs",
							variant: "ghost",
							"aria-label": `Remove "${n.title}"`,
							onClick: () => store.remove(n.id),
							className: "text-muted-foreground hover:bg-background",
							children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
						})
					})]
				})]
			})
		]
	});
}
/** The compound inbox parts. */
const Inbox$1 = {
	Root,
	Header,
	UnreadToggle,
	MarkAllRead,
	Tabs: Tabs$1,
	Items,
	Item
};
/** The preset inbox list, built only from {@link Inbox} parts: header with the filter and mark-all, group tabs, day groups. */
function NotificationList({ store, groups, now, formatTime, renderItem, onOpen, empty, className, classNames, ...view }) {
	return /* @__PURE__ */ jsxs(Inbox$1.Root, {
		store,
		className,
		classNames,
		...view,
		children: [
			/* @__PURE__ */ jsxs(Inbox$1.Header, { children: [/* @__PURE__ */ jsx(Inbox$1.UnreadToggle, {}), /* @__PURE__ */ jsx(Inbox$1.MarkAllRead, {})] }),
			/* @__PURE__ */ jsx(Inbox$1.Tabs, { groups: groups ?? [] }),
			/* @__PURE__ */ jsx(Inbox$1.Items, {
				now,
				formatTime,
				renderItem,
				onOpen,
				empty
			})
		]
	});
}
/**
* A bell button with the unread badge that opens {@link NotificationList} in an
* @kitora/overlay `Popover`: it joins the overlay stack, so Escape and outside
* presses close only the top entry and focus returns to the bell.
*/
function NotificationBell({ store, dot = false, align = "end", open: openProp, defaultOpen = false, onOpenChange, className, panelClassName, ...list }) {
	const items = useInbox(store);
	const unread = unreadCount(items);
	const [open, setOpen] = useControllableState({
		value: openProp,
		defaultValue: defaultOpen,
		onChange: onOpenChange
	});
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Popover, {
		name: "Notifications",
		align,
		open,
		onOpenChange: (next) => setOpen(next),
		className: cn("h-[26rem] w-[25rem] max-w-[calc(100vw-1rem)] gap-0 overflow-hidden p-0", panelClassName),
		trigger: /* @__PURE__ */ jsxs(Button, {
			type: "button",
			size: "icon-sm",
			variant: "ghost",
			"aria-label": unread > 0 ? `Notifications, ${unread} unread` : "Notifications",
			"data-unread": unread > 0 ? "" : void 0,
			className: cn("relative text-muted-foreground data-[popup-open]:bg-muted data-[popup-open]:text-foreground", className),
			children: [/* @__PURE__ */ jsx(Bell, { className: "size-4" }), /* @__PURE__ */ jsx(BellCountBadge, {
				count: unread,
				dot
			})]
		}),
		children: /* @__PURE__ */ jsx(NotificationList, {
			store,
			...list,
			className: "h-full"
		})
	}) });
}
//#endregion
export { Inbox$1 as Inbox, NotificationBell, NotificationList, useInboxContext };
