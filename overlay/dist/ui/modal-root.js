"use client";
import { PERSISTENT_SELECTOR, isPersistentTarget } from "./anchored/layers.js";
import { AUTOFOCUS_ATTRIBUTE } from "./autofocus.js";
import { useUiMessages } from "./messages.js";
import { SHEET_MAX_VIEWPORT_FRACTION, sheetWidthPx, usePresentation } from "./presentation.js";
import { insetVars, useViewportInsets } from "./keyboard.js";
import { MODAL_SURFACES } from "./responsive.js";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { SWIPE_IGNORE_ATTRIBUTE } from "@kitora/primitives/dom";
import { Drawer } from "@kitora/primitives/react";
import { cn } from "@kitora/ui/utils";
//#region src/ui/modal-root.tsx
/**
* The drawer's close reason → ours, exhaustive over the primitives' set (a new reason
* breaks this type). `null` = not a dismissal the stack should hear:
* `focus-out` (focus left a non-modal drawer), `trigger-press` (the kit's
* triggers are its own), `imperative-action` / `none` (the drawer acting on our
* own controlled `open`).
*/
const BASE_UI_REASON = {
	"escape-key": "escape",
	"close-watcher": "back",
	"outside-press": "outside",
	"close-press": "close-button",
	swipe: "swipe",
	"focus-out": null,
	"trigger-press": null,
	"imperative-action": null,
	none: null
};
/** ARIA role per kind for the modal surfaces; popover/panel get theirs from later phases' renderers. */
const ROLE = {
	dialog: "dialog",
	alertdialog: "alertdialog",
	popover: "dialog",
	panel: "dialog"
};
function isModalSurface(s) {
	return MODAL_SURFACES.some((m) => m === s);
}
function isSnapPoint(v) {
	return typeof v === "number" || typeof v === "string" && /^\d+(\.\d+)?(px|rem)$/.test(v);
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
/** `start`/`end` → the physical edge for the document's direction. */
function physicalSide(side, rtl) {
	if (side === "start") return rtl ? "right" : "left";
	if (side === "end") return rtl ? "left" : "right";
	return side;
}
const SWIPE_FOR_SIDE = {
	left: "left",
	right: "right",
	top: "up",
	bottom: "down"
};
/** Which way a surface swipes to dismiss; `null` = swipe off. */
function swipeFor(surface, side) {
	if (surface === "sheet") return SWIPE_FOR_SIDE[side];
	if (surface === "bottom-sheet") return "down";
	return null;
}
const BACKDROP_CLASS = "fixed inset-0 z-50 touch-none bg-black/20 transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 dark:bg-black/50 motion-reduce:transition-none";
const VIEWPORT_CLASS = {
	center: "fixed inset-x-0 top-[var(--overlay-viewport-top,0px)] bottom-[var(--overlay-keyboard-inset,0px)] z-50 flex flex-col items-center p-4",
	sheet: "pointer-events-none fixed inset-0 z-50 touch-none",
	"bottom-sheet": "pointer-events-none fixed inset-0 z-50 touch-none",
	fullscreen: "fixed inset-0 z-50 touch-none"
};
const POPUP_BASE = "pointer-events-auto relative flex flex-col bg-popover text-[13px] text-popover-foreground outline-none data-swiping:select-none";
const SIZE_CLASS = {
	xs: "w-full max-w-[320px]",
	sm: "w-full max-w-[400px]",
	md: "w-full max-w-[480px]",
	lg: "w-full max-w-[640px]",
	xl: "w-full max-w-[880px]",
	auto: "w-auto max-w-full",
	fit: "w-fit max-w-none"
};
const CENTER_SCROLL = {
	body: {
		viewport: "justify-center touch-none",
		popup: "max-h-full"
	},
	overlay: {
		viewport: "overflow-y-auto overscroll-contain",
		popup: "my-auto shrink-0"
	}
};
const CENTER_POPUP = "rounded-xl shadow-lg ring-1 ring-foreground/10 transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none";
const SHEET_POPUP = {
	right: "fixed top-[var(--overlay-viewport-top,0px)] bottom-[var(--overlay-keyboard-inset,0px)] right-0 max-w-[100vw] border-l [transform:translateX(var(--drawer-swipe-movement-x))] data-starting-style:translate-x-full data-ending-style:translate-x-full",
	left: "fixed top-[var(--overlay-viewport-top,0px)] bottom-[var(--overlay-keyboard-inset,0px)] left-0 max-w-[100vw] border-r [transform:translateX(var(--drawer-swipe-movement-x))] data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
	top: "fixed inset-x-0 top-[var(--overlay-viewport-top,0px)] max-h-[85dvh] border-b [transform:translateY(var(--drawer-swipe-movement-y))] data-starting-style:-translate-y-full data-ending-style:-translate-y-full",
	bottom: "fixed inset-x-0 bottom-[var(--overlay-keyboard-inset,0px)] max-h-[calc(85dvh-var(--overlay-keyboard-inset,0px))] border-t [transform:translateY(var(--drawer-swipe-movement-y))] data-starting-style:translate-y-full data-ending-style:translate-y-full"
};
const SLIDE = "shadow-xl transition-[translate] duration-200 ease-out data-swiping:transition-none motion-reduce:transition-none";
/**
* A bottom sheet is a drawer: its top corners, fill, blur and lift follow the design language's `drawer` slot (Kitora's values are the
* classes it had: `rounded-t-xl`, `bg-popover`, `shadow-xl`). The backdrop and the grab handle keep the overlay kit's own.
*/
const BOTTOM_SHEET_SLOT = "rounded-t-[var(--dk-drawer-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-drawer-bg,var(--popover))] [backdrop-filter:var(--dk-drawer-filter,none)] shadow-[shadow:var(--dk-drawer-shadow,0_24px_48px_-12px_rgb(0_0_0/0.18))]";
const BOTTOM_SHEET_POPUP = "fixed inset-x-0 bottom-[var(--overlay-keyboard-inset,0px)] mx-auto w-full max-w-2xl border-t pb-[env(safe-area-inset-bottom)] [transform:translateY(calc(var(--drawer-snap-point-offset)+var(--drawer-swipe-movement-y)))] data-starting-style:translate-y-full data-ending-style:translate-y-full";
const FULLSCREEN_POPUP = "fixed inset-x-0 top-[var(--overlay-viewport-top,0px)] bottom-[var(--overlay-keyboard-inset,0px)] w-full transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none";
function popupClass(surface, side, p) {
	switch (surface) {
		case "center": return cn(CENTER_POPUP, SIZE_CLASS[p.size], CENTER_SCROLL[p.scroll].popup);
		case "sheet": return cn(SHEET_POPUP[side], SLIDE);
		case "bottom-sheet": return cn(BOTTOM_SHEET_POPUP, SLIDE, BOTTOM_SHEET_SLOT, p.snapPoints ? "h-[calc(100dvh-2rem-var(--overlay-keyboard-inset,0px))] data-keyboard:[transform:translateY(var(--drawer-swipe-movement-y))]" : "max-h-[calc(100dvh-2rem-var(--overlay-keyboard-inset,0px))]");
		case "fullscreen": return FULLSCREEN_POPUP;
	}
}
function readStoredWidth(key) {
	if (!key || typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(key);
		const n = raw === null ? NaN : Number(raw);
		return Number.isFinite(n) ? n : null;
	} catch {
		return null;
	}
}
function storeWidth(key, width) {
	if (!key) return;
	try {
		window.localStorage.setItem(key, String(Math.round(width)));
	} catch {}
}
/** Clamp to [SHEET_MIN_WIDTH, a fraction of the viewport]. */
function clampSheetWidth(width, viewport) {
	return Math.round(Math.min(Math.max(width, 280), Math.max(280, viewport * SHEET_MAX_VIEWPORT_FRACTION)));
}
/** Keyboard step for the resize separator, and the larger step with Shift. */
const RESIZE_STEP = 16;
const RESIZE_STEP_LARGE = 64;
/**
* The sheet's inner-edge resize grip: pointer drag plus a keyboard-operable
* `separator` (←/→, Shift for bigger steps). Lives in the renderer, so the
* width survives a responsive switch and is the same state whatever the body.
*/
function ResizeGrip({ side, width, onWidth, onCommit }) {
	const messages = useUiMessages();
	const drag = useRef(null);
	const dir = side === "right" ? -1 : 1;
	const set = (w) => onWidth(clampSheetWidth(w, window.innerWidth));
	return /* @__PURE__ */ jsx("div", {
		role: "separator",
		"aria-orientation": "vertical",
		"aria-label": messages.resize,
		"aria-valuenow": width,
		"aria-valuemin": 280,
		tabIndex: 0,
		[SWIPE_IGNORE_ATTRIBUTE]: "",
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
			if (d) set(d.width + (e.clientX - d.x) * dir);
		},
		onPointerUp: () => {
			drag.current = null;
			onCommit(width);
		},
		onKeyDown: (e) => {
			const step = e.shiftKey ? RESIZE_STEP_LARGE : RESIZE_STEP;
			const grow = side === "right" ? "ArrowLeft" : "ArrowRight";
			const shrink = side === "right" ? "ArrowRight" : "ArrowLeft";
			if (e.key !== grow && e.key !== shrink) return;
			e.preventDefault();
			const next = clampSheetWidth(width + (e.key === grow ? step : -step), window.innerWidth);
			onWidth(next);
			onCommit(next);
		}
	});
}
/** The renderer every preset draws through. Pass it to `OverlayProvider renderer` (or use `OverlayUiProvider`). */
function ModalRoot({ entry, surface: requested, open, onDismiss, onEnterComplete, onExitComplete, contentRef, options, children }) {
	const p = usePresentation(entry.kind, options.presentation);
	const surface = isModalSurface(requested) ? requested : "center";
	const rtl = useSyncExternalStore(subscribeDir, readRtl, serverRtl);
	const side = surface === "bottom-sheet" ? "bottom" : physicalSide(p.side, rtl);
	const swipe = swipeFor(surface, side);
	const horizontalSheet = surface === "sheet" && (side === "left" || side === "right");
	const [width, setWidth] = useState(() => readStoredWidth(p.persistWidthKey) ?? sheetWidthPx(p.width));
	const commitWidth = useCallback((w) => storeWidth(p.persistWidthKey, w), [p.persistWidthKey]);
	const popupRef = useRef(null);
	const setPopup = useCallback((el) => {
		popupRef.current = el;
		contentRef(el);
	}, [contentRef]);
	const initialFocus = useCallback(() => popupRef.current?.querySelector(`[data-overlay-autofocus]`) ?? true, []);
	const insets = useViewportInsets(open);
	const snaps = surface === "bottom-sheet" && p.snapPoints ? [...p.snapPoints] : void 0;
	const onSnap = p.onSnapPointChange;
	const style = horizontalSheet ? { width } : void 0;
	return /* @__PURE__ */ jsx(Drawer.Root, {
		open,
		modal: entry.modal,
		layerId: entry.id,
		keepInteractive: PERSISTENT_SELECTOR,
		swipeDirection: swipe ?? "down",
		indent: p.indent === true && surface === "bottom-sheet",
		closeWatcher: entry.dismiss.back,
		snapPoints: snaps,
		snapPoint: p.snapPoint,
		defaultSnapPoint: p.defaultSnapPoint ?? p.snapPoints?.[0] ?? null,
		onSnapPointChange: snaps && onSnap ? (point) => {
			if (point === null || isSnapPoint(point)) onSnap(point);
		} : void 0,
		onOpenChange: (next, details) => {
			if (next) return;
			if (details.reason === "outside-press" && isPersistentTarget(details.event.target)) return;
			const reason = BASE_UI_REASON[details.reason];
			if (reason) onDismiss(reason);
		},
		onOpenChangeComplete: (isOpen) => {
			if (isOpen) onEnterComplete();
			else onExitComplete();
		},
		children: /* @__PURE__ */ jsxs(Drawer.Portal, { children: [entry.modal === true ? /* @__PURE__ */ jsx(Drawer.Backdrop, {
			className: BACKDROP_CLASS,
			"data-overlay-backdrop": ""
		}) : null, /* @__PURE__ */ jsx(Drawer.Viewport, {
			className: cn(VIEWPORT_CLASS[surface], surface === "center" && CENTER_SCROLL[p.scroll].viewport),
			style: insetVars(insets),
			children: /* @__PURE__ */ jsxs(Drawer.Popup, {
				ref: setPopup,
				role: ROLE[entry.kind],
				"aria-modal": entry.modal === true ? "true" : void 0,
				"aria-busy": entry.busy || void 0,
				initialFocus,
				finalFocus: false,
				className: cn(POPUP_BASE, popupClass(surface, side, p), p.className),
				style,
				"data-overlay-id": entry.id,
				"data-overlay-kind": entry.kind,
				"data-overlay-surface": surface,
				"data-overlay-side": surface === "sheet" ? side : void 0,
				"data-state": entry.status,
				"data-keyboard": insets.bottom > 0 ? "" : void 0,
				...swipe === null ? { [SWIPE_IGNORE_ATTRIBUTE]: "" } : {},
				children: [
					surface === "bottom-sheet" && p.handle ? /* @__PURE__ */ jsx("div", {
						"aria-hidden": "true",
						"data-overlay-handle": "",
						className: "mx-auto mt-2 mb-0.5 h-1 w-10 shrink-0 rounded-full bg-muted-foreground/30"
					}) : null,
					horizontalSheet && p.resizable && (side === "left" || side === "right") ? /* @__PURE__ */ jsx(ResizeGrip, {
						side,
						width,
						onWidth: setWidth,
						onCommit: commitWidth
					}) : null,
					children
				]
			})
		})] })
	});
}
//#endregion
export { AUTOFOCUS_ATTRIBUTE, BASE_UI_REASON, ModalRoot, SWIPE_IGNORE_ATTRIBUTE, clampSheetWidth, physicalSide, swipeFor };
