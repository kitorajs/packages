"use client";
import { cn } from "./utils.js";
import { useIsoLayoutEffect, useStickToBottom } from "@kitora/primitives/react";
import * as React from "react";
import { ArrowDown } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/message-scroller.tsx
const MessageScrollerContext = /* @__PURE__ */ React.createContext(null);
function useMessageScrollerContext(part) {
	const ctx = React.useContext(MessageScrollerContext);
	if (!ctx) throw new Error(`@kitora/ui: <${part}> must sit inside <MessageScroller>`);
	return ctx;
}
/** The state and actions of the nearest `MessageScroller`: `{ away, following, toBottom, stick, scrollToItem }`. */
function useMessageScroller() {
	const { away, following, toBottom, stick, scrollToItem } = useMessageScrollerContext("useMessageScroller");
	return {
		away,
		following,
		toBottom,
		stick,
		scrollToItem
	};
}
/** The root: owns the stick-to-bottom engine; carries `data-away` and `data-following`. */
function MessageScroller({ autoScroll = true, threshold, following: followingProp, defaultFollowing, onFollowingChange, preserveOnPrepend, defaultPosition = "end", itemAttribute, className, children, ...props }) {
	const initial = followingProp ?? defaultFollowing ?? defaultPosition === "end";
	const { scrollerRef, contentRef, away, stuck: following, toBottom, stick, scrollToItem } = useStickToBottom({
		...threshold !== void 0 ? { threshold } : {},
		...preserveOnPrepend !== void 0 ? { preserveOnPrepend } : {},
		...itemAttribute !== void 0 ? { itemAttribute } : {},
		...autoScroll ? followingProp !== void 0 ? { stuck: followingProp } : {} : { stuck: false },
		defaultStuck: initial && autoScroll,
		onStuckChange: (next) => {
			if (autoScroll) onFollowingChange?.(next);
		}
	});
	const opensAtEnd = React.useRef(initial && autoScroll);
	useIsoLayoutEffect(() => {
		const el = scrollerRef.current;
		if (el && opensAtEnd.current) el.scrollTop = el.scrollHeight;
	}, [scrollerRef]);
	const value = React.useMemo(() => ({
		away,
		following,
		toBottom,
		stick,
		scrollToItem,
		scrollerRef,
		contentRef
	}), [
		away,
		following,
		toBottom,
		stick,
		scrollToItem,
		scrollerRef,
		contentRef
	]);
	return /* @__PURE__ */ jsx(MessageScrollerContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "message-scroller",
			"data-away": away ? "" : void 0,
			"data-following": following ? "" : void 0,
			className: cn("relative flex min-h-0 flex-col", className),
			...props,
			children
		})
	});
}
/** The scrolling `log`: focusable, named, a polite live region unless `announce="off"`. */
function MessageScrollerViewport({ label = "Messages", announce = "additions", className, children, ...props }) {
	const { scrollerRef } = useMessageScrollerContext("MessageScrollerViewport");
	return /* @__PURE__ */ jsx("div", {
		ref: scrollerRef,
		"data-slot": "message-scroller-viewport",
		role: "log",
		"aria-label": label,
		"aria-live": announce === "off" ? "off" : "polite",
		"aria-relevant": announce === "off" ? void 0 : "additions",
		tabIndex: 0,
		className: cn("min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", className),
		...props,
		children
	});
}
/** The element inside the viewport that holds the rows; its size changes are what the scroller follows. */
function MessageScrollerContent({ className, ...props }) {
	const { contentRef } = useMessageScrollerContext("MessageScrollerContent");
	return /* @__PURE__ */ jsx("div", {
		ref: contentRef,
		"data-slot": "message-scroller-content",
		className: cn("flex flex-col", className),
		...props
	});
}
/** Shown only while the reader is away: scrolls to the newest content, follows again and puts focus on the log. */
function MessageScrollerJump({ label = "Jump to latest", count, className, children, onClick, ...props }) {
	const { away, toBottom, scrollerRef } = useMessageScrollerContext("MessageScrollerJump");
	if (!away) return null;
	const withCount = count !== void 0 && count > 0;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"data-slot": "message-scroller-jump",
		"aria-label": withCount ? `${label}, ${count} new` : label,
		onClick: (event) => {
			onClick?.(event);
			if (event.defaultPrevented) return;
			scrollerRef.current?.focus({ preventScroll: true });
			toBottom(true);
		},
		className: cn("absolute bottom-3 left-1/2 inline-flex h-7 -translate-x-1/2 items-center justify-center gap-1 rounded-full border bg-background text-muted-foreground shadow-md hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", "pointer-coarse:after:absolute pointer-coarse:after:inset-x-[min(0px,calc((100%-44px)/2))] pointer-coarse:after:inset-y-[min(0px,calc((100%-44px)/2))]", withCount ? "px-3 text-xs" : "w-7", className),
		...props,
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ArrowDown, {
			"aria-hidden": true,
			className: "size-3.5"
		}), withCount ? /* @__PURE__ */ jsxs("span", {
			className: "tabular-nums",
			children: [count, " new"]
		}) : null] })
	});
}
//#endregion
export { MessageScroller, MessageScrollerContent, MessageScrollerJump, MessageScrollerViewport, useMessageScroller };
