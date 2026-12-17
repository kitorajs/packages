"use client";
import { resolveRegions } from "../core/layout.js";
import { ShellContext, useOptionalShell, useShell } from "../react/context.js";
import { useInspectorState } from "../react/inspector.js";
import { ShellLinkProvider } from "../react/link.js";
import { ShellStyles } from "./styles.js";
import { useEffect, useId, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { SidebarLayout, SidebarProvider, SidebarStyles, useSidebar, useSidebarContext } from "@kitora/sidebar";
import { SplitView } from "@kitora/dock";
import { EnsureOverlayUi, Sheet } from "@kitora/overlay";
import { cn } from "@kitora/ui/utils";
//#region src/ui/app-shell.tsx
/** The px the inspector fractions are expressed against (the sidebar layout uses the same trick). */
const BASIS_PX = 1600;
/** Width of the inspector sheet off desktop, px: a phone's width minus a tap-out margin. */
const SHEET_WIDTH_PX = 340;
/** Providers and state; renders no element of its own. */
function ShellRoot({ provider, location, band, layout, children, ...rest }) {
	return /* @__PURE__ */ jsxs(SidebarProvider, {
		collapse: layout === "top-nav" ? "offcanvas" : void 0,
		...provider,
		location,
		band,
		children: [
			/* @__PURE__ */ jsx(SidebarStyles, {}),
			/* @__PURE__ */ jsx(ShellStyles, {}),
			/* @__PURE__ */ jsx(ShellState, {
				layout,
				...rest,
				children
			})
		]
	});
}
function ShellState({ layout = "sidebar", headerPlacement = "content", withRail = false, withInspector = false, withBottomNav = false, inspectorOpen, defaultInspectorOpen, onInspectorOpenChange, inspectorWidth, defaultInspectorWidth, onInspectorWidthChange, inspectorStore, renderLink, children }) {
	const api = useSidebar();
	const { location } = useSidebarContext();
	const inspectorId = useId();
	const inspector = useInspectorState({
		open: inspectorOpen,
		defaultOpen: defaultInspectorOpen,
		onOpenChange: onInspectorOpenChange,
		width: inspectorWidth,
		defaultWidth: defaultInspectorWidth,
		onWidthChange: onInspectorWidthChange,
		store: inspectorStore
	});
	const regions = resolveRegions({
		layout,
		band: api.band,
		headerPlacement,
		hasRail: withRail,
		hasInspector: withInspector,
		hasBottomNav: withBottomNav
	});
	const value = {
		layout,
		band: api.band,
		regions,
		location,
		inspectorOpen: inspector.open,
		setInspectorOpen: inspector.setOpen,
		inspectorWidth: inspector.width,
		setInspectorWidth: inspector.setWidth,
		inspectorId
	};
	return /* @__PURE__ */ jsx(ShellContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx(ShellLinkProvider, {
			renderLink,
			children
		})
	});
}
/**
* The main region's end padding while a bottom nav is drawn: the bar's height (`BOTTOM_NAV_HEIGHT_PX`, 57) plus the safe-area inset it
* sits above. Written out because Tailwind only sees literal class names; a test checks it against the constant.
*/
const BOTTOM_NAV_CLEARANCE_CLASS = "pb-[calc(57px+env(safe-area-inset-bottom,0px))]";
/** The scrolling page region; a Tailwind container named `main`. Pads its end clear of a bottom nav when one is drawn. */
function ShellMain({ children, className }) {
	const bottomNav = useOptionalShell()?.regions.bottomNav ?? false;
	return /* @__PURE__ */ jsx("main", {
		"data-shell-main": "",
		className: cn("@container/main min-h-0 min-w-0 flex-1 overflow-auto", bottomNav && "pb-[calc(57px+env(safe-area-inset-bottom,0px))]", className),
		children
	});
}
/** The markup: places each slot for the layout and band. Render inside `Shell.Root`. */
function ShellFrame({ sidebar, rail, header, footer, inspector, bottomNav, inspectorLabel = "Details", sidebarShape, sidebarSurface, sidebarActiveRow, children, className, classNames = {} }) {
	const shell = useShell();
	const { regions, inspectorOpen: open, setInspectorOpen, inspectorWidth: width, setInspectorWidth, inspectorId } = shell;
	const [animate, setAnimate] = useState(false);
	useEffect(() => {
		const id = setTimeout(() => setAnimate(true), 300);
		return () => clearTimeout(id);
	}, []);
	const lastMode = useRef(void 0);
	const sheetOpen = open && lastMode.current === "sheet";
	useEffect(() => {
		const entered = regions.inspector === "sheet" && lastMode.current !== "sheet";
		lastMode.current = regions.inspector;
		if (entered && open) setInspectorOpen(false);
	});
	const fraction = width / BASIS_PX;
	const onSizesChange = (change) => {
		if (change.collapsed[1]) {
			setInspectorOpen(false);
			return;
		}
		setInspectorWidth((change.sizes[1] ?? fraction) * change.basisPx);
	};
	const main = /* @__PURE__ */ jsx(ShellMain, {
		className: classNames.main,
		children
	});
	const translucent = sidebarSurface === "translucent" && regions.sidebar;
	const inspectorState = open ? "open" : "closed";
	const body = regions.inspector === "split" ? /* @__PURE__ */ jsxs(SplitView, {
		orientation: "horizontal",
		className: animate ? "shell-split shell-split-animate" : "shell-split",
		sizes: [1 - fraction, fraction],
		basisPx: BASIS_PX,
		collapsed: [false, !open],
		panes: [{
			minPx: 0,
			priority: "high"
		}, {
			minPx: 240,
			maxPx: 640,
			collapsible: true,
			collapsedPx: 0,
			priority: "low"
		}],
		onSizesChange,
		paneLabels: ["Content", inspectorLabel],
		children: [/* @__PURE__ */ jsx("div", {
			className: "flex h-full w-full min-w-0 flex-col",
			children: main
		}, "main"), /* @__PURE__ */ jsx("aside", {
			id: inspectorId,
			"aria-label": inspectorLabel,
			"data-shell-inspector": "",
			"data-state": inspectorState,
			"data-mode": "split",
			className: cn("flex h-full w-full min-w-0 flex-col bg-background", classNames.inspector),
			children: open ? inspector : null
		}, "inspector")]
	}) : /* @__PURE__ */ jsxs(Fragment$1, { children: [main, regions.inspector === "sheet" ? /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Sheet, {
		open: sheetOpen,
		onOpenChange: (next) => setInspectorOpen(next),
		side: "end",
		width: SHEET_WIDTH_PX,
		title: inspectorLabel,
		bodyClassName: "p-0",
		children: /* @__PURE__ */ jsx("div", {
			id: inspectorId,
			"data-shell-inspector": "",
			"data-state": inspectorState,
			"data-mode": "sheet",
			className: cn("flex h-full min-h-0 flex-col", classNames.inspector),
			children: inspector
		})
	}) }) : null] });
	const content = /* @__PURE__ */ jsxs("div", {
		"data-shell-content": "",
		className: cn("flex h-full min-h-0 w-full min-w-0 flex-col", classNames.content),
		children: [regions.fullHeader ? null : header, /* @__PURE__ */ jsx("div", {
			className: "flex min-h-0 flex-1",
			children: body
		})]
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-shell": "",
		"data-shell-layout": shell.layout,
		"data-band": shell.band,
		"data-inspector": regions.inspector === null ? void 0 : inspectorState,
		className: cn("flex h-full min-h-0 flex-col text-[13px] text-foreground", translucent ? "bg-transparent" : "bg-background", regions.bottomNav && "relative", className, classNames.root),
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "flex min-h-0 flex-1 flex-col",
				children: regions.sidebar ? /* @__PURE__ */ jsx(SidebarLayout, {
					sidebar,
					rail: regions.rail ? rail : void 0,
					topBar: regions.fullHeader ? header : void 0,
					shape: sidebarShape,
					surface: sidebarSurface,
					activeRow: sidebarActiveRow,
					children: content
				}) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
					header,
					regions.drawer ? sidebar : null,
					content
				] })
			}),
			translucent && footer ? /* @__PURE__ */ jsx("div", {
				className: "bg-background",
				children: footer
			}) : footer,
			regions.bottomNav ? /* @__PURE__ */ jsx("div", {
				"data-shell-bottom-nav": "",
				className: "absolute inset-x-0 bottom-0 z-20",
				children: bottomNav
			}) : null
		]
	});
}
/** The shell as compound parts: `Shell.Root` (providers and state) around `Shell.Frame` (markup), `Shell.Main` for a custom frame. */
const Shell = {
	Root: ShellRoot,
	Frame: ShellFrame,
	Main: ShellMain
};
/** The preset: `Shell.Root` around `Shell.Frame`, with the rail and inspector flags read off the slots. */
function AppShell({ sidebar, rail, header, footer, inspector, bottomNav, inspectorLabel, sidebarShape, sidebarSurface, sidebarActiveRow, children, className, classNames, ...root }) {
	return /* @__PURE__ */ jsx(Shell.Root, {
		...root,
		withRail: rail !== void 0 && rail !== null,
		withInspector: inspector !== void 0 && inspector !== null,
		withBottomNav: bottomNav !== void 0 && bottomNav !== null,
		children: /* @__PURE__ */ jsx(Shell.Frame, {
			sidebar,
			rail,
			header,
			footer,
			inspector,
			bottomNav,
			inspectorLabel,
			sidebarShape,
			sidebarSurface,
			sidebarActiveRow,
			className,
			classNames,
			children
		})
	});
}
//#endregion
export { AppShell, BOTTOM_NAV_CLEARANCE_CLASS, Shell };
