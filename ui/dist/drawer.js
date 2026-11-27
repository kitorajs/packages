"use client";
import { asChildProp, cn } from "./utils.js";
import { Drawer as Drawer$1, useDirection } from "@kitora/primitives/react";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { resolveLogicalSide } from "@kitora/primitives/core";
//#region src/drawer.tsx
/** A panel that slides in from an edge and is swiped away, with snap points and nested drawers; `Drawer.Root` from @kitora/primitives, a bottom sheet by default and a side drawer with `side`. */
function Drawer({ swipeDirection, side, ...props }) {
	const direction = useDirection();
	const resolved = swipeDirection ?? (side ? resolveLogicalSide(side, direction) : "down");
	return /* @__PURE__ */ jsx(Drawer$1.Root, {
		"data-slot": "drawer",
		swipeDirection: resolved,
		...props
	});
}
/** Shares which drawers are open with `DrawerIndent` and `DrawerIndentBackground`. Renders no element. */
function DrawerProvider({ ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.Provider, { ...props });
}
/** Wrap the page in this: it scales back and rounds while a drawer is open, in step with a swipe. */
function DrawerIndent({ className, ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.Indent, {
		"data-slot": "drawer-indent",
		className: (state) => cn("relative origin-[50%_0] bg-background transition-[scale,translate,border-radius] duration-[calc(200ms*var(--dk-motion-time,1))] ease-out motion-reduce:transition-none", "data-active:overflow-hidden data-active:rounded-xl data-active:[scale:calc(0.96_+_0.04_*_var(--drawer-swipe-progress,0))] data-active:[translate:0_calc(0.5rem_*_(1_-_var(--drawer-swipe-progress,0)))]", typeof className === "function" ? className(state) : className),
		...props
	});
}
/** A layer placed before `DrawerIndent` inside the same `relative` wrapper: the colour that shows around the scaled page. */
function DrawerIndentBackground({ className, ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.IndentBackground, {
		"data-slot": "drawer-indent-background",
		className: (state) => cn("absolute inset-0 bg-black", typeof className === "function" ? className(state) : className),
		...props
	});
}
/** Where the strip sits for the way it is swiped to open: swiping up opens a bottom drawer, so the strip is along the bottom edge. */
const SWIPE_AREA_EDGE = {
	up: "inset-x-0 bottom-0 h-6",
	down: "inset-x-0 top-0 h-6",
	left: "inset-y-0 right-0 w-6",
	right: "inset-y-0 left-0 w-6"
};
/** An invisible strip along the edge a drawer comes from: swiping it opens the drawer. Put it inside `Drawer`, before `DrawerContent`. */
function DrawerSwipeArea({ className, ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.SwipeArea, {
		"data-slot": "drawer-swipe-area",
		className: (state) => cn("fixed z-40", SWIPE_AREA_EDGE[state.swipeDirection], typeof className === "function" ? className(state) : className),
		...props
	});
}
/** The control that opens the drawer. */
function DrawerTrigger({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.Trigger, {
		"data-slot": "drawer-trigger",
		...props,
		...asChildProp(asChild, children)
	});
}
/** Moves the drawer's backdrop and panel to the end of the document (or into `container`). */
function DrawerPortal({ ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.Portal, {
		"data-slot": "drawer-portal",
		...props
	});
}
/** A control that closes the drawer. */
function DrawerClose({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.Close, {
		"data-slot": "drawer-close",
		...props,
		...asChildProp(asChild, children)
	});
}
/** The dimmed backdrop behind the drawer, fading in and out. */
function DrawerOverlay({ className, ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.Backdrop, {
		"data-slot": "drawer-overlay",
		className: cn("fixed inset-0 z-50 bg-[color:var(--dk-drawer-backdrop,color-mix(in_oklab,#000_10%,transparent))] transition-opacity duration-[calc(200ms*var(--dk-motion-time,1))] data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none", className),
		...props
	});
}
/** Per swipe direction: where the popup sits, how it slides in, and how the live swipe offset moves it. */
const POPUP_DIRECTION = "data-[swipe-direction=down]:inset-x-0 data-[swipe-direction=down]:bottom-0 data-[swipe-direction=down]:mt-24 data-[swipe-direction=down]:max-h-[80vh] data-[swipe-direction=down]:rounded-t-[var(--dk-drawer-radius,calc(var(--radius)*1.25))] data-[swipe-direction=down]:border-t data-[swipe-direction=down]:[transform:translateY(calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))] data-[swipe-direction=down]:data-starting-style:translate-y-full data-[swipe-direction=down]:data-ending-style:translate-y-full data-[swipe-direction=up]:inset-x-0 data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:mb-24 data-[swipe-direction=up]:max-h-[80vh] data-[swipe-direction=up]:rounded-b-[var(--dk-drawer-radius,calc(var(--radius)*1.25))] data-[swipe-direction=up]:border-b data-[swipe-direction=up]:[transform:translateY(var(--drawer-swipe-movement-y,0px))] data-[swipe-direction=up]:data-starting-style:-translate-y-full data-[swipe-direction=up]:data-ending-style:-translate-y-full data-[swipe-direction=left]:inset-y-0 data-[swipe-direction=left]:left-0 data-[swipe-direction=left]:w-3/4 data-[swipe-direction=left]:rounded-r-[var(--dk-drawer-radius,calc(var(--radius)*1.25))] data-[swipe-direction=left]:border-r data-[swipe-direction=left]:sm:max-w-sm data-[swipe-direction=left]:[transform:translateX(var(--drawer-swipe-movement-x,0px))] data-[swipe-direction=left]:data-starting-style:-translate-x-full data-[swipe-direction=left]:data-ending-style:-translate-x-full data-[swipe-direction=right]:inset-y-0 data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:w-3/4 data-[swipe-direction=right]:rounded-l-[var(--dk-drawer-radius,calc(var(--radius)*1.25))] data-[swipe-direction=right]:border-l data-[swipe-direction=right]:sm:max-w-sm data-[swipe-direction=right]:[transform:translateX(var(--drawer-swipe-movement-x,0px))] data-[swipe-direction=right]:data-starting-style:translate-x-full data-[swipe-direction=right]:data-ending-style:translate-x-full";
/**
* A drawer opened inside this one steps this one back: it takes the height of the frontmost drawer (`--drawer-frontmost-height`), shrinks and
* rises a little per nested drawer (`--nested-drawers`) so its top peeks above the new one, and settles back as the nested one is swiped away
* (`--drawer-swipe-progress` is that swipe, written on this popup).
*/
const NESTED_STACK = "data-nested-drawer-open:h-(--drawer-frontmost-height,auto) data-nested-drawer-open:origin-bottom data-nested-drawer-open:[scale:calc(1_-_0.05_*_(var(--nested-drawers,0)_-_var(--drawer-swipe-progress,0)))] data-nested-drawer-open:[translate:0_calc(-1.25rem_*_(var(--nested-drawers,0)_-_var(--drawer-swipe-progress,0)))]";
/**
* The grab bar of a bottom drawer (a drawer swiped down to close; on other sides it is hidden, and a theme hides it with `--dk-drawer-handle`).
* `DrawerContent` draws one first unless `handle={false}`; render this yourself to place or restyle it.
*/
function DrawerHandle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "drawer-handle",
		className: cn("mx-auto mt-4 hidden h-1 w-[100px] shrink-0 rounded-full bg-[color:var(--dk-drawer-handle-bg,var(--muted))] group-data-[swipe-direction=down]/drawer-content:[display:var(--dk-drawer-handle,block)]", className),
		...props
	});
}
/** The drawer's panel, portalled over a backdrop, placed and animated by its swipe direction, with a grab bar on a bottom drawer. */
function DrawerContent({ className, children, handle = true, container, ...props }) {
	return /* @__PURE__ */ jsxs(DrawerPortal, {
		container,
		children: [/* @__PURE__ */ jsx(DrawerOverlay, {}), /* @__PURE__ */ jsx(Drawer$1.Viewport, {
			"data-slot": "drawer-viewport",
			className: "fixed inset-0 z-50 pointer-events-none",
			children: /* @__PURE__ */ jsxs(Drawer$1.Popup, {
				"data-slot": "drawer-content",
				className: cn("group/drawer-content pointer-events-auto fixed z-50 flex h-auto flex-col bg-[color:var(--dk-drawer-bg,var(--popover))] [backdrop-filter:var(--dk-drawer-filter,none)] text-sm text-popover-foreground shadow-[shadow:var(--dk-drawer-shadow,0_24px_48px_-12px_rgb(0_0_0/0.18))] transition-[translate,scale] duration-[calc(200ms*var(--dk-motion-time,1))] ease-out data-swiping:transition-none motion-reduce:transition-none", POPUP_DIRECTION, NESTED_STACK, className),
				...props,
				children: [handle ? /* @__PURE__ */ jsx(DrawerHandle, {}) : null, children]
			})
		})]
	});
}
/** The top of the drawer's panel: the title and description, centred on a top or bottom drawer. */
function DrawerHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "drawer-header",
		className: cn("flex flex-col gap-0.5 p-4 group-data-[swipe-direction=down]/drawer-content:text-center group-data-[swipe-direction=up]/drawer-content:text-center md:gap-0.5 md:text-start", className),
		...props
	});
}
/** The bottom of the drawer's panel, pushed to the end, holding its actions. */
function DrawerFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "drawer-footer",
		className: cn("mt-auto flex flex-col gap-2 p-4", className),
		...props
	});
}
/** The drawer's heading; names the drawer for assistive tech. */
function DrawerTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.Title, {
		"data-slot": "drawer-title",
		className: cn("font-heading text-base font-medium text-foreground", className),
		...props
	});
}
/** The drawer's supporting text; describes the drawer for assistive tech. */
function DrawerDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(Drawer$1.Description, {
		"data-slot": "drawer-description",
		className: cn("text-sm text-muted-foreground", className),
		...props
	});
}
//#endregion
export { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHandle, DrawerHeader, DrawerIndent, DrawerIndentBackground, DrawerOverlay, DrawerPortal, DrawerProvider, DrawerSwipeArea, DrawerTitle, DrawerTrigger };
