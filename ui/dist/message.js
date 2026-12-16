"use client";
import { cn } from "./utils.js";
import { BUTTON_HIT_AREA_CLASS } from "./button.js";
import { IconName } from "./icon-name.js";
import { TruncatedText } from "./truncate.js";
import { Toolbar as Toolbar$1, ToolbarButton } from "./toolbar.js";
import { useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import * as React from "react";
import { AlertCircle } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/message.tsx
/** A message's side of the row: `start` (theirs, an answer) or `end` (yours). */
const MESSAGE_ALIGNS = ["start", "end"];
/** Where a message is: being sent, sent, failed to send, still streaming in, or stopped before it finished. */
const MESSAGE_STATUSES = [
	"sending",
	"sent",
	"failed",
	"streaming",
	"stopped"
];
/** When the action row shows: `hover` (on hover and focus, always on touch), `always`, or `auto` (always on the last message, else as `hover`). */
const MESSAGE_ACTIONS_VISIBILITY = [
	"auto",
	"always",
	"hover"
];
const MessageContext = /* @__PURE__ */ React.createContext(null);
/** The enclosing `Message`'s align, status, first and last, or `null` outside one (for a part used on its own). */
function useMessage() {
	return React.useContext(MessageContext);
}
/** Consecutive messages from one sender: a `role="group"` column (name it with `aria-label` when a reader should hear who). */
function MessageGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		role: "group",
		"data-slot": "message-group",
		className: cn("flex flex-col", className),
		...props
	});
}
/** One message row: the avatar (or its gutter) beside the content, its state as data attributes, shared with its parts. */
function Message({ align = "start", status, first = true, last = false, className, children, ...props }) {
	const value = React.useMemo(() => ({
		align,
		status,
		first,
		last
	}), [
		align,
		status,
		first,
		last
	]);
	return /* @__PURE__ */ jsx(MessageContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "message",
			"data-align": align,
			"data-status": status,
			"data-first": first ? "" : void 0,
			"data-last": last ? "" : void 0,
			"aria-busy": status === "streaming" ? true : void 0,
			className: cn("group/message relative flex w-full min-w-0 gap-2.5 data-[align=end]:flex-row-reverse", className),
			...props,
			children
		})
	});
}
/** A time as a `Date`, from a date, epoch milliseconds or an ISO string. */
function toDate(time) {
	return time instanceof Date ? time : new Date(time);
}
/** "9:41 AM" in the locale and zone in effect (the same text on the server and while hydrating, through primitives' hydration defaults). */
function useTimeText(time) {
	const locale = useDefaultLocale();
	const timeZone = useDefaultTimeZone();
	return React.useMemo(() => time === void 0 ? void 0 : new Intl.DateTimeFormat(locale, {
		hour: "numeric",
		minute: "2-digit",
		timeZone
	}).format(toDate(time)), [
		time,
		locale,
		timeZone
	]);
}
/**
* The avatar column. On the first row of a group it shows `children` (an `Avatar`, an initial, a logo); on a later row it is
* an empty 32px gutter (the default `Avatar` size; give `className` a width for another) whose `time` appears on hover or focus
* within the row.
*/
function MessageAvatar({ time, timeLabel, className, children, ...props }) {
	const message = useMessage();
	const text = useTimeText(time);
	const first = message?.first ?? true;
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "message-avatar",
		"data-gutter": first ? void 0 : "",
		className: cn("shrink-0", !first && "w-8", className),
		...props,
		children: first ? children : time === void 0 && timeLabel === void 0 ? null : /* @__PURE__ */ jsx("time", {
			dateTime: time === void 0 ? void 0 : toDate(time).toISOString(),
			className: "invisible block pt-0.5 text-end text-[10px] text-muted-foreground tabular-nums group-hover/message:visible group-focus-within/message:visible",
			children: timeLabel ?? text
		})
	});
}
/** The column beside the avatar: the header, bubble, attachments and footer. */
function MessageContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "message-content",
		className: cn("min-w-0 flex-1", className),
		...props
	});
}
/** The name and the time above the message, on the message's side of the row. */
function MessageHeader({ name, time, timeLabel, className, children, ...props }) {
	const text = useTimeText(time);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "message-header",
		className: cn("flex min-w-0 flex-wrap items-baseline gap-x-2 group-data-[align=end]/message:justify-end", className),
		...props,
		children: [
			/* @__PURE__ */ jsx("span", {
				"data-slot": "message-name",
				className: "min-w-0 text-[13px] font-semibold",
				children: /* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					className: "block",
					children: name
				})
			}),
			time === void 0 && timeLabel === void 0 ? null : /* @__PURE__ */ jsx("time", {
				"data-slot": "message-time",
				dateTime: time === void 0 ? void 0 : toDate(time).toISOString(),
				className: "text-[11px] text-muted-foreground tabular-nums",
				children: timeLabel ?? text
			}),
			children
		]
	});
}
/** A wrapping row of `Attachment` cards, on the message's side; on the inline end it keeps to 85% of the row like the bubble. */
function MessageAttachments({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "message-attachments",
		className: cn("flex flex-wrap gap-1.5 group-data-[align=end]/message:ms-auto group-data-[align=end]/message:max-w-[85%] group-data-[align=end]/message:justify-end", className),
		...props
	});
}
/** The line under the message: its status and its actions, on the message's side. */
function MessageFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "message-footer",
		className: cn("flex min-w-0 flex-wrap items-center gap-x-2 group-data-[align=end]/message:justify-end", className),
		...props
	});
}
const STATUS_LABELS = {
	sending: "Sending…",
	failed: "Not sent.",
	retry: "Retry",
	stopped: "Stopped"
};
/** How a failed status draws: `inline` (a red line with an underlined Retry; a chat's "Not sent. Retry") or `box` (a bordered row with the error and a small Retry button at its end; an assistant reply that failed). */
const MESSAGE_STATUS_VARIANTS = ["inline", "box"];
/**
* The message's status in words: "Sending…" (muted), "Not sent. Retry" (`role="alert"`, with a Retry button when `onRetry`
* is set), "Stopped". For `sent` and `streaming` it shows only `children` (seen or read receipts), and nothing without them.
*/
function MessageStatus({ status: statusProp, variant = "inline", onRetry, error, labels, className, children, ...props }) {
	const message = useMessage();
	const status = statusProp ?? message?.status;
	const text = {
		...STATUS_LABELS,
		...labels
	};
	if (status === "failed") {
		const box = variant === "box";
		return /* @__PURE__ */ jsxs("div", {
			role: "alert",
			"data-slot": "message-status",
			"data-status": status,
			"data-variant": variant,
			className: cn(box ? "flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-[12px] text-destructive" : "flex items-center gap-1 text-xs text-destructive", className),
			...props,
			children: [
				/* @__PURE__ */ jsx(AlertCircle, {
					"aria-hidden": true,
					className: "size-3.5 shrink-0"
				}),
				/* @__PURE__ */ jsx("span", {
					className: cn("min-w-0 break-words", box && "flex-1"),
					children: error ?? text.failed
				}),
				onRetry ? /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onRetry,
					className: cn("relative shrink-0 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", box ? "h-6 rounded-md border border-current/30 px-2 hover:bg-destructive/10" : "rounded-sm underline underline-offset-2", BUTTON_HIT_AREA_CLASS),
					children: text.retry
				}) : null,
				children
			]
		});
	}
	if (status === "sending" || status === "stopped") return /* @__PURE__ */ jsxs("div", {
		"data-slot": "message-status",
		"data-status": status,
		className: cn("text-[11px] text-muted-foreground", status === "stopped" && "italic", className),
		...props,
		children: [status === "sending" ? text.sending : text.stopped, children]
	});
	if (children === void 0 || children === null || children === false) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "message-status",
		"data-status": status,
		className: cn("flex items-center gap-1 text-[11px] text-muted-foreground", className),
		...props,
		children
	});
}
/** Where the action row sits: `inline` in the footer, or `floating` over the row's top end corner (a Slack-style hover bar). */
const MESSAGE_ACTIONS_PLACEMENTS = ["inline", "floating"];
/** The message's action buttons as one toolbar: one Tab stop, arrow keys between buttons; hidden while streaming. */
function MessageActions({ visible = "auto", label = "Message actions", placement = "inline", status: statusProp, className, ...props }) {
	const message = useMessage();
	if ((statusProp ?? message?.status) === "streaming") return null;
	const always = visible === "always" || visible === "auto" && (message?.last ?? false);
	return /* @__PURE__ */ jsx(Toolbar$1, {
		"aria-label": label,
		"data-slot": "message-actions",
		"data-visible": visible,
		"data-placement": placement,
		className: cn("transition-opacity motion-reduce:transition-none", placement === "inline" ? "h-6 gap-0.5 rounded-none border-0 bg-transparent p-0" : "absolute -top-3 end-3 z-10 gap-0.5 rounded-md bg-popover p-0.5 shadow-sm", always ? "opacity-100" : "opacity-0 group-hover/message:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100", className),
		...props
	});
}
/** One icon button of `MessageActions`: a 24px ghost toolbar button with a name (44×44 hit area on touch). */
function MessageAction({ label, className, variant = "ghost", ...props }) {
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(ToolbarButton, {
			"data-slot": "message-action",
			"aria-label": label,
			variant,
			size: "icon-xs",
			className: cn("text-muted-foreground hover:text-foreground", className),
			...props
		})
	});
}
//#endregion
export { MESSAGE_ACTIONS_PLACEMENTS, MESSAGE_ACTIONS_VISIBILITY, MESSAGE_ALIGNS, MESSAGE_STATUSES, MESSAGE_STATUS_VARIANTS, Message, MessageAction, MessageActions, MessageAttachments, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader, MessageStatus, useMessage };
