"use client";
import { useDataGrid } from "../provider.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowDown } from "lucide-react";
import { Button } from "@kitora/ui/button";
//#region src/ui/data-grid-live-tail.tsx
/**
* <DataGridLiveTail> — sticky "N new" badge + auto-scroll-to-bottom.
*
* Behavior (tail -f / Datadog Logs / Slack-newest-message shape):
*
*   following  → new rows appended? Scroll container to bottom. No badge.
*   paused     → new rows appended? Stash count; show "N new ↓" badge.
*                  Click badge → resume following + scroll to bottom.
*
* Transitions:
*
*   following → paused   on user hover (configurable) OR user scrolling
*                          up past the auto-stick threshold.
*   paused    → following on badge click OR scrolling back to the bottom
*                          OR `enabled` toggling false→true (resync).
*
* Implementation note — change detection:
*
*   v1 watches `useDataGrid().rows.length` as the "new rows appended"
*   signal. That covers the common cases (cursor `loadMore`, infinite
*   append, manual refresh after a server push). When `adapter.subscribe`
*   lands (planned, not decided yet),
*   that becomes the authoritative signal and length-tracking falls back
*   to a sanity check.
*
* Composes with any pagination mode. Live tail is about *rendering*
* newly-arrived rows, not about how the backlog was paginated — the
* provider keeps tracking pages the usual way and this primitive just
* watches the result.
*/
/** Follows new rows like `tail -f`: keeps the scroll container at the bottom, and while paused shows an "N new" badge that resumes following. */
function DataGridLiveTail({ scrollContainerRef, enabled = true, pauseWhen = ["hover", "manualScroll"], stickThreshold = 48, badgePlacement = "bottom", badge, className }) {
	const { rows } = useDataGrid();
	const rowsLen = rows.length;
	const prevLenRef = React.useRef(rowsLen);
	const [state, setState] = React.useState("following");
	const [pendingCount, setPendingCount] = React.useState(0);
	const scrollToBottom = React.useCallback(() => {
		const el = scrollContainerRef.current;
		if (!el) return;
		el.scrollTop = el.scrollHeight;
	}, [scrollContainerRef]);
	const isStuckToBottom = React.useCallback(() => {
		const el = scrollContainerRef.current;
		if (!el) return true;
		return el.scrollHeight - el.scrollTop - el.clientHeight <= stickThreshold;
	}, [scrollContainerRef, stickThreshold]);
	React.useEffect(() => {
		if (!enabled) {
			prevLenRef.current = rowsLen;
			return;
		}
		const delta = rowsLen - prevLenRef.current;
		prevLenRef.current = rowsLen;
		if (delta <= 0) return;
		if (state === "following") requestAnimationFrame(scrollToBottom);
		else setPendingCount((c) => c + delta);
	}, [
		rowsLen,
		enabled,
		state,
		scrollToBottom
	]);
	React.useEffect(() => {
		if (enabled) {
			setState("following");
			setPendingCount(0);
			requestAnimationFrame(scrollToBottom);
		}
	}, [enabled, scrollToBottom]);
	React.useEffect(() => {
		if (!enabled) return;
		const el = scrollContainerRef.current;
		if (!el) return;
		const onPointerEnter = () => {
			if (pauseWhen.includes("hover")) setState("paused");
		};
		const onPointerLeave = () => {
			if (pauseWhen.includes("hover") && isStuckToBottom()) {
				setState("following");
				setPendingCount(0);
			}
		};
		const onScroll = () => {
			if (!pauseWhen.includes("manualScroll")) return;
			if (isStuckToBottom()) {
				if (state === "paused") {
					setState("following");
					setPendingCount(0);
				}
			} else if (state === "following") setState("paused");
		};
		el.addEventListener("pointerenter", onPointerEnter);
		el.addEventListener("pointerleave", onPointerLeave);
		el.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			el.removeEventListener("pointerenter", onPointerEnter);
			el.removeEventListener("pointerleave", onPointerLeave);
			el.removeEventListener("scroll", onScroll);
		};
	}, [
		enabled,
		pauseWhen,
		scrollContainerRef,
		isStuckToBottom,
		state
	]);
	const resume = React.useCallback(() => {
		setState("following");
		setPendingCount(0);
		requestAnimationFrame(scrollToBottom);
	}, [scrollToBottom]);
	if (!enabled || state !== "paused" || pendingCount === 0) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-direction": badgePlacement,
		className: cn("pointer-events-none absolute left-1/2 z-30 -translate-x-1/2", badgePlacement === "bottom" ? "bottom-4" : "top-4", className),
		children: /* @__PURE__ */ jsx("div", {
			className: "pointer-events-auto",
			children: badge ? badge({
				count: pendingCount,
				resume
			}) : /* @__PURE__ */ jsxs(Button, {
				size: "xs",
				variant: "default",
				onClick: resume,
				className: "shadow-md",
				children: [
					/* @__PURE__ */ jsx(ArrowDown, {
						className: "size-3.5",
						"aria-hidden": true
					}),
					pendingCount,
					" new"
				]
			})
		})
	});
}
//#endregion
export { DataGridLiveTail };
