"use client";
import { Overlay } from "../../react/overlay.js";
import { AUTOFOCUS_ATTRIBUTE } from "../autofocus.js";
import { useUiMessages } from "../messages.js";
import { CloseIcon } from "../parts.js";
import { PresetOverlay } from "../preset.js";
import { formatMessage, useSpecialsMessages } from "./messages.js";
import { MORPH_TARGET_ATTRIBUTE } from "./morph.js";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Drawer } from "@kitora/primitives/react";
import { cn } from "@kitora/ui/utils";
//#region src/ui/specials/lightbox.tsx
/** A horizontal drag shorter than this (px) is a tap, not a swipe. */
const SWIPE_THRESHOLD_PX = 48;
/**
* The index `delta` steps from `index`; wraps when `loop`, else clamps at the
* ends (so a swipe past the last item stays on it).
*/
function stepIndex(index, delta, count, loop) {
	if (count <= 0) return 0;
	const next = index + delta;
	if (loop) return (next % count + count) % count;
	return Math.min(Math.max(next, 0), count - 1);
}
/**
* A finished drag → the gallery step: `1` (next), `-1` (previous) or `0`.
* Mostly-vertical or short drags are not swipes. Left is next in LTR; `rtl`
* mirrors it, as it mirrors the arrow keys.
*/
function swipeStep(dx, dy, rtl, threshold = 48) {
	if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy)) return 0;
	return (rtl ? dx > 0 : dx < 0) ? 1 : -1;
}
const subscribeDir = (onChange) => {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["dir"]
	});
	return () => observer.disconnect();
};
const readRtl = () => document.documentElement.dir === "rtl";
const serverRtl = () => false;
/** A full-screen media viewer: one item at a time with previous and next, swipe, arrow keys, a counter and a thumbnail strip. */
function Lightbox({ items, index, defaultIndex = 0, onIndexChange, loop = false, thumbnails, title, renderItem, ...preset }) {
	const [localIndex, setLocalIndex] = useState(defaultIndex);
	const current = stepIndex(index ?? localIndex, 0, items.length, false);
	const go = (next) => {
		if (next === current) return;
		if (index === void 0) setLocalIndex(next);
		onIndexChange?.(next);
	};
	return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		kind: "dialog",
		surface: "lightbox",
		presentation: { className: "bg-neutral-950 text-neutral-100" },
		content: /* @__PURE__ */ jsx(LightboxBody, {
			items,
			index: current,
			onIndex: go,
			loop,
			thumbnails: thumbnails ?? items.length > 1,
			title,
			renderItem
		})
	});
}
const CHROME_BUTTON = "inline-flex size-8 items-center justify-center rounded-md text-neutral-200 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 disabled:pointer-events-none disabled:opacity-30 [&_svg]:size-4";
function LightboxBody({ items, index, onIndex, loop, thumbnails, title, renderItem }) {
	const messages = useSpecialsMessages();
	const ui = useUiMessages();
	const rtl = useSyncExternalStore(subscribeDir, readRtl, serverRtl);
	const count = items.length;
	const item = items[index];
	const canPrev = loop ? count > 1 : index > 0;
	const canNext = loop ? count > 1 : index < count - 1;
	const step = (delta) => onIndex(stepIndex(index, delta, count, loop));
	useEffect(() => {
		for (const delta of [-1, 1]) {
			const neighbour = items[stepIndex(index, delta, count, loop)];
			if (neighbour && typeof Image === "function") new Image().src = neighbour.src;
		}
	}, [
		items,
		index,
		count,
		loop
	]);
	const [drag, setDrag] = useState(null);
	const onKeyDown = (e) => {
		const forward = rtl ? "ArrowLeft" : "ArrowRight";
		const back = rtl ? "ArrowRight" : "ArrowLeft";
		let handled = true;
		if (e.key === forward) step(1);
		else if (e.key === back) step(-1);
		else if (e.key === "Home") onIndex(0);
		else if (e.key === "End") onIndex(count - 1);
		else handled = false;
		if (handled) e.preventDefault();
	};
	const onPointerDown = (e) => {
		if (!e.isPrimary || e.button !== 0 || e.target instanceof Element && e.target.closest("button")) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		setDrag({
			x: e.clientX,
			y: e.clientY,
			dx: 0,
			id: e.pointerId
		});
	};
	const onPointerMove = (e) => {
		if (drag?.id === e.pointerId) setDrag({
			...drag,
			dx: e.clientX - drag.x
		});
	};
	const onPointerUp = (e) => {
		if (drag?.id !== e.pointerId) return;
		setDrag(null);
		const s = swipeStep(e.clientX - drag.x, e.clientY - drag.y, rtl);
		if (s !== 0) step(s);
	};
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		tabIndex: -1,
		[AUTOFOCUS_ATTRIBUTE]: "",
		onKeyDown,
		className: "flex h-full min-h-0 flex-col outline-none",
		"data-lightbox": "",
		"data-lightbox-index": index,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex h-10 shrink-0 items-center gap-2 px-2",
				children: [
					/* @__PURE__ */ jsx(Drawer.Title, {
						className: "sr-only",
						children: title ?? messages.lightbox
					}),
					/* @__PURE__ */ jsx("span", {
						"aria-live": "polite",
						className: "px-1 text-xs text-neutral-300 tabular-nums",
						"data-lightbox-counter": "",
						children: formatMessage(messages.counter, {
							index: index + 1,
							count
						})
					}),
					/* @__PURE__ */ jsx("span", { className: "flex-1" }),
					/* @__PURE__ */ jsx(Overlay.Close, {
						render: /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": ui.close,
							className: CHROME_BUTTON
						}),
						children: /* @__PURE__ */ jsx(CloseIcon, {})
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "relative flex min-h-0 flex-1 touch-pan-y items-center justify-center overflow-hidden px-2 select-none",
				onPointerDown,
				onPointerMove,
				onPointerUp,
				onPointerCancel: () => setDrag(null),
				"data-lightbox-stage": "",
				children: [item ? /* @__PURE__ */ jsx("div", {
					className: cn("flex size-full items-center justify-center", drag ? "transition-none" : "transition-transform duration-200 ease-out"),
					style: { transform: `translateX(${drag?.dx ?? 0}px)` },
					children: renderItem ? renderItem(item, index) : /* @__PURE__ */ jsx("img", {
						src: item.src,
						alt: item.alt,
						draggable: false,
						className: "max-h-full max-w-full object-contain",
						[MORPH_TARGET_ATTRIBUTE]: ""
					})
				}, index) : null, count > 1 ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": messages.previous,
					disabled: !canPrev,
					onClick: () => step(-1),
					className: cn(CHROME_BUTTON, "absolute start-2 top-1/2 size-9 -translate-y-1/2 bg-black/40"),
					"data-lightbox-prev": "",
					children: /* @__PURE__ */ jsx(Chevron, { direction: rtl ? "right" : "left" })
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": messages.next,
					disabled: !canNext,
					onClick: () => step(1),
					className: cn(CHROME_BUTTON, "absolute end-2 top-1/2 size-9 -translate-y-1/2 bg-black/40"),
					"data-lightbox-next": "",
					children: /* @__PURE__ */ jsx(Chevron, { direction: rtl ? "left" : "right" })
				})] }) : null]
			}),
			item?.caption ? /* @__PURE__ */ jsx("div", {
				className: "shrink-0 px-4 py-1.5 text-center text-xs text-neutral-300",
				"data-lightbox-caption": "",
				children: item.caption
			}) : null,
			thumbnails ? /* @__PURE__ */ jsx("div", {
				role: "group",
				"aria-label": messages.thumbnails,
				className: "flex shrink-0 justify-center-safe gap-1 overflow-x-auto px-2 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))]",
				children: items.map((it, i) => /* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": it.alt,
					"aria-current": i === index || void 0,
					onClick: () => onIndex(i),
					className: cn("h-11 w-14 shrink-0 overflow-hidden rounded outline-none ring-offset-1 ring-offset-neutral-950 focus-visible:ring-2 focus-visible:ring-white/70", i === index ? "opacity-100 ring-2 ring-white" : "opacity-50 hover:opacity-80"),
					children: /* @__PURE__ */ jsx("img", {
						src: it.thumb ?? it.src,
						alt: "",
						draggable: false,
						className: "size-full object-cover"
					})
				}, i))
			}) : null
		]
	});
}
function Chevron({ direction }) {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 2,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("path", { d: direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6" })
	});
}
//#endregion
export { Lightbox, SWIPE_THRESHOLD_PX, stepIndex, swipeStep };
