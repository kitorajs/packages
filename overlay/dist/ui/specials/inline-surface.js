"use client";
import { Overlay } from "../../react/overlay.js";
import "../autofocus.js";
import { useUiMessages } from "../messages.js";
import { CloseIcon } from "../parts.js";
import { sheetWidthPx, usePresentation } from "../presentation.js";
import { useSpecialsMessages } from "./messages.js";
import { clampSheetWidth, physicalSide } from "../modal-root.js";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
//#region src/ui/specials/inline-surface.tsx
/** The width transition; enter/exit complete after it (immediately with reduced motion). */
const INLINE_TRANSITION_MS = 200;
/** Keyboard steps of the resize separator (Shift = large), the same feel as the sheet grip. */
const RESIZE_STEP = 16;
const RESIZE_STEP_LARGE = 64;
/**
* The stored width under `key`, or null. Per-viewer convenience only: any
* storage failure (private mode, blocked site data, a sandbox) reads as "none".
*/
function readPanelWidth(key) {
	if (!key || typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(key);
		const n = raw === null ? NaN : Number(raw);
		return Number.isFinite(n) && n > 0 ? n : null;
	} catch {
		return null;
	}
}
/** Persists a resized panel's width (rounded px) under `key` in localStorage; does nothing without a key or storage. */
function writePanelWidth(key, width) {
	if (!key) return;
	try {
		window.localStorage.setItem(key, String(Math.round(width)));
	} catch {}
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
function prefersReducedMotion() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/** The id the inline layout's heading uses, so the region is labelled by it. */
const InlineTitleContext = /* @__PURE__ */ createContext(null);
function InlineResizeGrip({ side, width, onWidth }) {
	const messages = useSpecialsMessages();
	const drag = useRef(null);
	const dir = side === "right" ? -1 : 1;
	return /* @__PURE__ */ jsx("div", {
		role: "separator",
		"aria-orientation": "vertical",
		"aria-label": messages.resizePanel,
		"aria-valuenow": width,
		"aria-valuemin": 280,
		tabIndex: 0,
		"data-overlay-resize": "",
		className: cn("absolute inset-y-0 z-10 w-2 cursor-ew-resize touch-none outline-none", "after:absolute after:inset-y-0 after:w-px after:bg-transparent hover:after:bg-ring focus-visible:after:bg-ring", side === "right" ? "-left-1 after:left-1" : "-right-1 after:right-1"),
		onPointerDown: (e) => {
			e.currentTarget.setPointerCapture(e.pointerId);
			drag.current = {
				x: e.clientX,
				width
			};
		},
		onPointerMove: (e) => {
			const d = drag.current;
			if (d) onWidth(clampSheetWidth(d.width + (e.clientX - d.x) * dir, window.innerWidth), false);
		},
		onPointerUp: () => {
			drag.current = null;
			onWidth(width, true);
		},
		onKeyDown: (e) => {
			const grow = side === "right" ? "ArrowLeft" : "ArrowRight";
			const shrink = side === "right" ? "ArrowRight" : "ArrowLeft";
			if (e.key !== grow && e.key !== shrink) return;
			e.preventDefault();
			const step = e.shiftKey ? RESIZE_STEP_LARGE : RESIZE_STEP;
			onWidth(clampSheetWidth(width + (e.key === grow ? step : -step), window.innerWidth), true);
		}
	});
}
/** The renderer for `surface: "inline"`; compose it into a provider renderer with `withSpecialSurfaces`. */
function InlineSurface({ entry, open, onDismiss, onEnterComplete, onExitComplete, contentRef, options, children }) {
	const p = usePresentation(entry.kind, options.presentation);
	const rtl = useSyncExternalStore(subscribeDir, readRtl, serverRtl);
	const logical = p.side === "start" ? "start" : "end";
	const side = physicalSide(logical, rtl) === "left" ? "left" : "right";
	const titleId = useId();
	const [width, setWidth] = useState(() => readPanelWidth(p.persistWidthKey) ?? sheetWidthPx(p.width));
	const onWidth = useCallback((w, commit) => {
		setWidth(w);
		if (commit) writePanelWidth(p.persistWidthKey, w);
	}, [p.persistWidthKey]);
	const [shown, setShown] = useState(false);
	const [animating, setAnimating] = useState(true);
	const latest = useRef({
		onEnterComplete,
		onExitComplete
	});
	useEffect(() => {
		latest.current = {
			onEnterComplete,
			onExitComplete
		};
	});
	useEffect(() => {
		const instant = prefersReducedMotion();
		let frame = 0;
		setAnimating(true);
		if (open) frame = requestAnimationFrame(() => setShown(true));
		else setShown(false);
		const done = window.setTimeout(() => {
			setAnimating(false);
			if (open) latest.current.onEnterComplete();
			else latest.current.onExitComplete();
		}, instant ? 0 : 200);
		return () => {
			cancelAnimationFrame(frame);
			window.clearTimeout(done);
		};
	}, [open]);
	const panelRef = useRef(null);
	const setPanel = useCallback((el) => {
		panelRef.current = el;
		contentRef(el);
	}, [contentRef]);
	useEffect(() => {
		if (!open) return;
		const el = panelRef.current;
		if (!el) return;
		(el.querySelector(`[data-overlay-autofocus]`) ?? el).focus({ preventScroll: true });
	}, [open]);
	const onKeyDown = (e) => {
		if (e.key !== "Escape" || e.defaultPrevented) return;
		if (!(e.target instanceof Node) || !e.currentTarget.contains(e.target)) return;
		e.preventDefault();
		onDismiss("escape");
	};
	const outerStyle = { width: shown && open ? width : 0 };
	return /* @__PURE__ */ jsx(InlineTitleContext, {
		value: titleId,
		children: /* @__PURE__ */ jsxs("div", {
			ref: setPanel,
			role: "region",
			"aria-labelledby": titleId,
			"aria-busy": entry.busy || void 0,
			tabIndex: -1,
			onKeyDown,
			style: outerStyle,
			className: cn("relative h-full max-w-[85%] shrink-0 overflow-hidden bg-background text-[13px] outline-none", animating && "transition-[width] duration-200 ease-out motion-reduce:transition-none", side === "right" ? "border-l" : "border-r", p.className),
			"data-overlay-id": entry.id,
			"data-overlay-kind": entry.kind,
			"data-overlay-surface": "inline",
			"data-overlay-side": side,
			"data-state": entry.status,
			children: [p.resizable ? /* @__PURE__ */ jsx(InlineResizeGrip, {
				side,
				width,
				onWidth
			}) : null, /* @__PURE__ */ jsx("div", {
				className: cn("flex h-full flex-col", side === "right" ? "ml-auto" : "mr-auto", !animating && "max-w-full"),
				style: { width },
				children
			})]
		})
	});
}
/** Header for an inline panel: the heading that labels the region, extra actions, the ×. */
function InlineHeader({ title, description, closeButton = true, actions }) {
	const titleId = useContext(InlineTitleContext);
	const messages = useUiMessages();
	return /* @__PURE__ */ jsxs("div", {
		"data-overlay-header": "",
		className: "flex shrink-0 items-start gap-2 border-b px-3 py-2",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex min-w-0 flex-1 flex-col gap-0.5",
				children: [/* @__PURE__ */ jsx("h2", {
					id: titleId ?? void 0,
					className: "font-heading text-sm leading-6 font-medium",
					children: title
				}), description ? /* @__PURE__ */ jsx("p", {
					className: "text-xs text-muted-foreground",
					children: description
				}) : null]
			}),
			actions,
			closeButton ? /* @__PURE__ */ jsx(Overlay.Close, {
				render: /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "icon-sm",
					"aria-label": messages.close,
					className: "-me-1"
				}),
				children: /* @__PURE__ */ jsx(CloseIcon, {})
			}) : null
		]
	});
}
/**
* A provider renderer that draws `inline` entries with `InlineSurface`,
* `lightbox` entries with `base` as `fullscreen` (the Lightbox brings its own
* chrome), and every other surface with `base`. Call once at module level: a
* new component per render would remount every overlay.
*/
function withSpecialSurfaces(base) {
	const Base = base;
	function SpecialSurface(props) {
		if (props.surface === "inline") return /* @__PURE__ */ jsx(InlineSurface, { ...props });
		if (props.surface === "lightbox") return /* @__PURE__ */ jsx(Base, {
			...props,
			surface: "fullscreen"
		});
		return /* @__PURE__ */ jsx(Base, { ...props });
	}
	return SpecialSurface;
}
//#endregion
export { INLINE_TRANSITION_MS, InlineHeader, InlineSurface, readPanelWidth, withSpecialSurfaces, writePanelWidth };
