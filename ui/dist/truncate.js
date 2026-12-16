"use client";
import { cn } from "./utils.js";
import { Tooltip as Tooltip$1, TooltipContent, TooltipTrigger } from "./tooltip.js";
import { useTruncated } from "@kitora/primitives/react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { matchesFocusVisible } from "@kitora/primitives/dom";
//#region src/truncate.tsx
/** Literal class per line count, so Tailwind sees each class whole. */
const CLAMP_CLASS = {
	1: "truncate",
	2: "line-clamp-2",
	3: "line-clamp-3",
	4: "line-clamp-4",
	5: "line-clamp-5",
	6: "line-clamp-6"
};
/**
* The controls whose keyboard focus opens the tooltip of a cut text inside them. A roving item (a tree row, an option, a
* menu item) has `tabindex="-1"` until it is current and is still focused by the arrow keys, so any `tabindex` counts.
*/
const TRUNCATED_TEXT_FOCUS_HOST = "a[href],button,summary,[tabindex],[role=\"treeitem\"],[role=\"option\"],[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"],[role=\"tab\"],[role=\"columnheader\"],[role=\"gridcell\"]";
/** Focusable containers that are not one control (a menu, a list box, a dialog): focus on them does not open the tooltip. */
const CONTAINER_ROLES = "[role=\"menu\"],[role=\"listbox\"],[role=\"dialog\"],[role=\"alertdialog\"],[role=\"tree\"],[role=\"grid\"],[role=\"treegrid\"],[role=\"tablist\"],[role=\"tooltip\"]";
/** How long the pointer rests on a `host` before the tooltip opens, in ms (the tooltip's own rest delay). */
const HOST_HOVER_DELAY_MS = 600;
/**
* Text cut to one line (or clamped to `lines`) that shows its whole content in Kitora's tooltip on hover and on
* keyboard focus, only while part of it is hidden. Carries `data-truncated` while it is cut.
*/
function TruncatedText({ children, lines = 1, tooltip = true, content, side = "top", align = "start", focusable = "auto", host: hostSelector, onTruncatedChange, tooltipClassName, render, className, ...rest }) {
	const { ref, element, truncated } = useTruncated({ axis: lines > 1 ? "block" : "inline" });
	const [host, setHost] = React.useState(null);
	const [pointerOpen, setPointerOpen] = React.useState(false);
	const [hostFocused, setHostFocused] = React.useState(false);
	const [hostHovered, setHostHovered] = React.useState(false);
	const autoId = React.useId();
	const id = rest.id ?? `truncated-${autoId}`;
	const notify = React.useRef(onTruncatedChange);
	notify.current = onTruncatedChange;
	React.useEffect(() => {
		notify.current?.(truncated);
	}, [truncated]);
	React.useEffect(() => {
		const found = element?.parentElement?.closest(hostSelector ?? "a[href],button,summary,[tabindex],[role=\"treeitem\"],[role=\"option\"],[role=\"menuitem\"],[role=\"menuitemcheckbox\"],[role=\"menuitemradio\"],[role=\"tab\"],[role=\"columnheader\"],[role=\"gridcell\"]") ?? null;
		setHost(found && (hostSelector !== void 0 || !found.matches(CONTAINER_ROLES)) ? found : null);
	}, [element, hostSelector]);
	React.useEffect(() => {
		if (!host || !tooltip) return void 0;
		const onFocus = () => setHostFocused(matchesFocusVisible(host));
		const onBlur = (event) => {
			if (!host.contains(event.relatedTarget)) setHostFocused(false);
		};
		const onKey = (event) => {
			if (event.key !== "Escape") return;
			setHostFocused(false);
			setHostHovered(false);
		};
		const hover = hostSelector !== void 0;
		let timer;
		const onEnter = () => {
			clearTimeout(timer);
			timer = setTimeout(() => setHostHovered(true), HOST_HOVER_DELAY_MS);
		};
		const onLeave = () => {
			clearTimeout(timer);
			setHostHovered(false);
		};
		if (host.ownerDocument.activeElement === host) onFocus();
		host.addEventListener("focus", onFocus);
		host.addEventListener("blur", onBlur);
		host.addEventListener("keydown", onKey);
		if (hover) {
			host.addEventListener("pointerenter", onEnter);
			host.addEventListener("pointerleave", onLeave);
			host.addEventListener("pointerdown", onLeave);
		}
		return () => {
			clearTimeout(timer);
			host.removeEventListener("pointerenter", onEnter);
			host.removeEventListener("pointerleave", onLeave);
			host.removeEventListener("pointerdown", onLeave);
			host.removeEventListener("focus", onFocus);
			host.removeEventListener("blur", onBlur);
			host.removeEventListener("keydown", onKey);
		};
	}, [
		host,
		tooltip,
		hostSelector
	]);
	const active = tooltip && truncated;
	const ownFocus = active && focusable === "auto" && host === null;
	return /* @__PURE__ */ jsxs(Tooltip$1, {
		triggerId: id,
		open: active && (pointerOpen || hostFocused || hostHovered),
		onOpenChange: (open) => setPointerOpen(open),
		disabled: !active,
		children: [/* @__PURE__ */ jsx(TooltipTrigger, {
			ref,
			render: render ?? /* @__PURE__ */ jsx("span", {}),
			"data-slot": "truncated-text",
			"data-truncated": truncated ? "" : void 0,
			tabIndex: ownFocus ? 0 : void 0,
			className: cn(CLAMP_CLASS[lines], "min-w-0", ownFocus && "rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring/50", className),
			...rest,
			id,
			"aria-describedby": rest["aria-describedby"],
			children
		}), active ? /* @__PURE__ */ jsx(TooltipContent, {
			side,
			align,
			"aria-hidden": "true",
			className: cn("max-w-[min(32rem,calc(100vw-1rem))] [overflow-wrap:anywhere] whitespace-normal", tooltipClassName),
			children: content ?? children
		}) : null]
	});
}
//#endregion
export { TRUNCATED_TEXT_FOCUS_HOST, TruncatedText };
