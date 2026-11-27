"use client";
import { clampWidth } from "../core/state.js";
import { createHoverIntent } from "../dom/hover.js";
import { SidebarModeOverride, useSidebar, useSidebarContext } from "./context.js";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { SplitView } from "@kitora/dock";
//#region src/react/layout.tsx
/** The px the size fractions are expressed against; any positive number works, a typical desktop width reads best in devtools. */
const BASIS_PX = 1600;
/** Width of the invisible strip on the edge that starts a hover-peek, px. */
const PEEK_ZONE_PX = 8;
/** How far a swipe from the edge must travel inward before it opens the phone sheet, px (S85). */
const EDGE_SWIPE_OPEN_PX = 40;
/** Width of the edge strip that starts a swipe, px (wide enough for a thumb, narrow enough to leave the content's own gestures alone). */
const EDGE_SWIPE_ZONE_PX = 16;
/** Stacking of the overlay layer inside the layout: above the content and its sticky headers, below the app's overlays (menus portal to the body). */
const OVERLAY_Z = 30;
const OverlayContext = /* @__PURE__ */ createContext(null);
/** The overlay layer around this subtree (S7, S8), or null outside it; `SidebarNav` closes it after navigating. */
function useSidebarOverlay() {
	return useContext(OverlayContext);
}
const AppearanceContext = /* @__PURE__ */ createContext({
	surface: "solid",
	activeRow: "bar"
});
/** The nearest layout's surface and active-row style; the defaults outside one. Context, not CSS, so a nested layout, the portaled phone sheet and the rail each follow their own layout. */
function useSidebarAppearance() {
	return useContext(AppearanceContext);
}
/** The page frame that puts a sidebar beside the content on a resizable split, with an optional rail, top bar and second panel; goes inside a `SidebarProvider`. */
function SidebarLayout({ sidebar, children, rail, aside, asideWidth = 280, topBar, shape = "sidebar", surface = "solid", activeRow = "bar", presentation = "push", peek = false, edgeSwipe = false, contentRegion = "main", contentLabel = "Main content", minWidth = 200, maxWidth = 480, className, style }) {
	const { side, railWidth, collapse, label } = useSidebarContext();
	const appearance = useMemo(() => ({
		surface,
		activeRow
	}), [surface, activeRow]);
	const api = useSidebar();
	const { mode, width } = api;
	const desktop = api.band === "desktop";
	const [peeking, setPeeking] = useState(false);
	const intent = useRef(null);
	useEffect(() => {
		const created = createHoverIntent(setPeeking);
		intent.current = created;
		return () => {
			created.dispose();
			intent.current = null;
		};
	}, []);
	const canPeek = peek && desktop && mode === "hidden";
	useEffect(() => {
		if (!canPeek) intent.current?.set(false);
	}, [canPeek]);
	const overlaid = presentation === "overlay" && desktop;
	const overlayOpen = overlaid && mode === "panel" || canPeek && peeking;
	/** What the split's sidebar slot draws while the overlay owns the open panel. */
	const underneath = collapse === "offcanvas" ? "hidden" : "rail";
	const slotMode = overlaid ? underneath : mode;
	const collapsedPx = slotMode === "rail" ? railWidth : 0;
	const collapsed = slotMode !== "panel";
	const sidebarFraction = clampWidth(width, minWidth, maxWidth) / BASIS_PX;
	const right = side === "right";
	const sizes = right ? [1 - sidebarFraction, sidebarFraction] : [sidebarFraction, 1 - sidebarFraction];
	const sidebarIndex = right ? 1 : 0;
	const sidebarPane = {
		minPx: minWidth,
		maxPx: maxWidth,
		collapsible: collapse !== "none",
		collapsedPx,
		priority: "low"
	};
	const contentPane = {
		minPx: 0,
		priority: "high"
	};
	const panes = right ? [contentPane, sidebarPane] : [sidebarPane, contentPane];
	const flags = right ? [false, collapsed] : [collapsed, false];
	const onSizesChange = (change) => {
		const nowCollapsed = change.collapsed[sidebarIndex] ?? false;
		if (overlaid) return;
		if (desktop && nowCollapsed !== api.collapsed) api.setCollapsed(nowCollapsed);
		if (!nowCollapsed) api.setWidth(Math.round((change.sizes[sidebarIndex] ?? sidebarFraction) * change.basisPx));
	};
	const rootRef = useRef(null);
	const close = () => {
		if (canPeek && peeking) intent.current?.set(false);
		if (overlaid && mode === "panel") {
			api.setCollapsed(true);
			requestAnimationFrame(() => rootRef.current?.querySelector("[data-sidebar-trigger]")?.focus());
		}
	};
	const onOverlayKey = (event) => {
		if (event.key !== "Escape" || event.defaultPrevented) return;
		event.preventDefault();
		close();
	};
	const sidebarSlot = /* @__PURE__ */ jsx("div", {
		"data-sidebar-slot": "",
		className: "flex h-full w-full min-w-0",
		children: overlaid ? /* @__PURE__ */ jsx(SidebarModeOverride, {
			value: underneath,
			children: sidebar
		}) : sidebar
	}, "sidebar");
	const contentSlot = /* @__PURE__ */ jsx("div", {
		"data-sidebar-content": "",
		"data-kb-region": contentRegion ?? void 0,
		"data-kb-region-label": contentRegion ? contentLabel : void 0,
		inert: overlaid && overlayOpen,
		className: "flex h-full w-full min-w-0 flex-col",
		children
	}, "content");
	const edge = right ? { insetInlineEnd: 0 } : { insetInlineStart: 0 };
	const swipe = useRef(null);
	const swipeZone = edgeSwipe && !desktop && !api.mobileOpen ? /* @__PURE__ */ jsx("div", {
		"aria-hidden": "true",
		"data-sidebar-edge-swipe": "",
		onPointerDown: (e) => {
			const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
			swipe.current = {
				id: e.pointerId,
				x: e.clientX,
				inward: right !== rtl ? -1 : 1
			};
			e.currentTarget.setPointerCapture?.(e.pointerId);
		},
		onPointerMove: (e) => {
			const s = swipe.current;
			if (!s || s.id !== e.pointerId || (e.clientX - s.x) * s.inward < 40) return;
			swipe.current = null;
			api.setMobileOpen(true);
		},
		onPointerUp: () => {
			swipe.current = null;
		},
		onPointerCancel: () => {
			swipe.current = null;
		},
		style: {
			position: "absolute",
			insetBlock: 0,
			width: 16,
			zIndex: OVERLAY_Z,
			touchAction: "pan-y",
			...edge
		}
	}) : null;
	const body = /* @__PURE__ */ jsxs("div", {
		"data-sidebar-body": "",
		style: {
			display: "flex",
			flex: "1 1 0%",
			minHeight: 0,
			flexDirection: right ? "row-reverse" : "row"
		},
		children: [
			rail,
			/* @__PURE__ */ jsxs("div", {
				"data-sidebar-frame": "",
				style: {
					position: "relative",
					flex: "1 1 0%",
					minWidth: 0,
					minHeight: 0,
					display: "flex"
				},
				children: [
					/* @__PURE__ */ jsx(SplitView, {
						orientation: "horizontal",
						className: "sidebar-split",
						sizes,
						basisPx: BASIS_PX,
						collapsed: flags,
						panes,
						onSizesChange,
						paneLabels: right ? ["Content", label] : [label, "Content"],
						children: right ? [contentSlot, sidebarSlot] : [sidebarSlot, contentSlot]
					}),
					swipeZone,
					canPeek && !peeking ? /* @__PURE__ */ jsx("div", {
						"aria-hidden": "true",
						"data-sidebar-peek-zone": "",
						onPointerEnter: () => intent.current?.enter(),
						onPointerLeave: () => intent.current?.leave(),
						style: {
							position: "absolute",
							insetBlock: 0,
							width: 8,
							zIndex: OVERLAY_Z,
							...edge
						}
					}) : null,
					overlaid && overlayOpen && !peeking ? /* @__PURE__ */ jsx("div", {
						"aria-hidden": "true",
						"data-sidebar-scrim": "",
						onClick: close,
						style: {
							position: "absolute",
							inset: 0,
							zIndex: OVERLAY_Z
						}
					}) : null,
					overlayOpen ? /* @__PURE__ */ jsx(OverlayContext.Provider, {
						value: { close },
						children: /* @__PURE__ */ jsx("div", {
							role: "presentation",
							"data-sidebar-overlay": peeking ? "peek" : "overlay",
							onKeyDown: onOverlayKey,
							onPointerEnter: peeking ? () => intent.current?.enter() : void 0,
							onPointerLeave: peeking ? () => intent.current?.leave() : void 0,
							style: {
								position: "absolute",
								insetBlock: 0,
								width: clampWidth(width, minWidth, maxWidth),
								zIndex: 31,
								display: "flex",
								...edge
							},
							children: /* @__PURE__ */ jsx(SidebarModeOverride, {
								value: "panel",
								children: sidebar
							})
						})
					}) : null
				]
			}),
			aside ? /* @__PURE__ */ jsx("div", {
				"data-sidebar-aside": "",
				style: {
					flex: `0 0 ${asideWidth}px`,
					minWidth: 0,
					minHeight: 0,
					display: "flex"
				},
				children: aside
			}) : null
		]
	});
	return /* @__PURE__ */ jsx(AppearanceContext.Provider, {
		value: appearance,
		children: /* @__PURE__ */ jsxs("div", {
			ref: rootRef,
			"data-sidebar-layout": "",
			"data-shape": shape,
			"data-surface": surface === "solid" ? void 0 : surface,
			"data-active-row": activeRow === "bar" ? void 0 : activeRow,
			"data-side": side,
			"data-mode": mode,
			"data-band": api.band,
			"data-presentation": presentation,
			className,
			style: {
				display: "flex",
				flexDirection: "column",
				height: "100%",
				minHeight: 0,
				...style
			},
			children: [topBar ? /* @__PURE__ */ jsx("div", {
				"data-sidebar-topbar": "",
				children: topBar
			}) : null, body]
		})
	});
}
//#endregion
export { EDGE_SWIPE_OPEN_PX, EDGE_SWIPE_ZONE_PX, PEEK_ZONE_PX, SidebarLayout, useSidebarAppearance, useSidebarOverlay };
