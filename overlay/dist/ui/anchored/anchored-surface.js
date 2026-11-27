"use client";
import { isElementAnchor, resolveAnchor } from "./anchor.js";
import { isPersistentTarget, layerZIndex } from "./layers.js";
import { DEFAULT_PLACEMENT, effectivePositioner, floatingUiPositioner } from "./positioner.js";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { DirectionProvider, Popover, useDirection } from "@kitora/primitives/react";
import { cn } from "@kitora/ui/utils";
//#region src/ui/anchored/anchored-surface.tsx
/**
* What happens when the anchor scrolls out of view (O38):
* - `hide`: the popup stays open but invisible until the anchor is back (default);
* - `close`: the entry closes (reason `programmatic`: nobody pressed anything);
* - `keep`: the popup stays visible, held inside the viewport.
*/
const ANCHOR_HIDDEN_POLICIES = [
	"hide",
	"close",
	"keep"
];
/**
* What an Escape pressed inside an anchored popover does:
* - `dismiss`: the entry is asked to close (reason `escape`, gated by
*   `dismiss.escape`) and the keydown stops there, so nothing outside the
*   popover sees it (default; this was the only behaviour before the option);
* - `bubble`: the popover ignores Escape and lets the keydown keep
*   propagating, so a host listener (a tour's keyboard handler, an editor's
*   Escape-to-blur) handles it in the bubble phase. The popover stays open;
*   close it from that listener if wanted. A parent overlay in the same tree
*   still does not close (only the top layer takes a gesture).
*
* `dismiss.escape: false` alone is not the same as `bubble`: it refuses the
* close but the popover still stops the keydown's propagation.
*/
const ESCAPE_BEHAVIORS = ["dismiss", "bubble"];
/** Carries the anchored presentation of the popover around it to the anchored surface renderer. */
const AnchorContext = /* @__PURE__ */ createContext(null);
/** The opener's `anchor` option when it gave one, else the `Popover` preset's context. */
function useAnchoring(options) {
	const inherited = useContext(AnchorContext);
	if (options.anchor === void 0) return inherited;
	return {
		...DEFAULT_ANCHORING,
		...options.anchoring,
		anchor: options.anchor
	};
}
/**
* Popover change reason → ours, exhaustive (a new reason breaks this type).
* `focus-out` is a light dismiss (focus moved elsewhere on the page), so it
* counts as `outside`. `null` = the popover acting on our controlled `open`, or
* a trigger gesture the kit's own trigger already handles.
*/
const POPOVER_REASON = {
	"escape-key": "escape",
	"outside-press": "outside",
	"focus-out": "outside",
	"close-press": "close-button",
	"trigger-press": null,
	"trigger-hover": null,
	"trigger-focus": null,
	"imperative-action": null,
	disabled: null,
	none: null
};
/** Marks the invisible stand-in element a virtual anchor is given. */
const ANCHOR_GHOST_ATTRIBUTE = "data-overlay-anchor-ghost";
function createGhost() {
	const ghost = document.createElement("div");
	ghost.setAttribute(ANCHOR_GHOST_ATTRIBUTE, "");
	ghost.setAttribute("aria-hidden", "true");
	Object.assign(ghost.style, {
		position: "fixed",
		pointerEvents: "none",
		opacity: "0",
		margin: "0",
		padding: "0"
	});
	document.body.append(ghost);
	return ghost;
}
function syncGhost(ghost, rect) {
	const next = {
		left: `${rect.left}px`,
		top: `${rect.top}px`,
		width: `${rect.width}px`,
		height: `${rect.height}px`
	};
	if (ghost.style.left === next.left && ghost.style.top === next.top && ghost.style.width === next.width && ghost.style.height === next.height) return;
	Object.assign(ghost.style, next);
}
/** One frame at 60 Hz: the timer fallback where `requestAnimationFrame` is missing (some test DOMs). */
const FRAME_FALLBACK_MS = 16;
const nextFrame = (fn) => typeof requestAnimationFrame === "function" ? requestAnimationFrame(fn) : window.setTimeout(fn, FRAME_FALLBACK_MS);
const cancelFrame = (id) => typeof cancelAnimationFrame === "function" ? cancelAnimationFrame(id) : window.clearTimeout(id);
/**
* The element to place against while `active`, re-resolved every frame: a
* getter may switch elements (the hovered chart point), a ref may fill in late,
* and a virtual rectangle gets a fixed-position ghost element that follows its
* rect each frame (O36, O37), so the positioning engines only ever see an
* `Element`. Setting the same element again is a no-op render.
*/
function useAnchorElement(target, active) {
	const [element, setElement] = useState(null);
	const latest = useRef(target);
	useLayoutEffect(() => {
		latest.current = target;
	});
	useLayoutEffect(() => {
		if (!active) return void 0;
		let ghost = null;
		let frame = 0;
		const tick = () => {
			const resolved = resolveAnchor(latest.current);
			if (resolved === null) setElement(null);
			else if (isElementAnchor(resolved)) setElement(resolved);
			else {
				ghost ??= createGhost();
				syncGhost(ghost, resolved.getBoundingClientRect());
				setElement(ghost);
			}
			frame = nextFrame(tick);
		};
		tick();
		return () => {
			cancelFrame(frame);
			ghost?.remove();
		};
	}, [active]);
	return active ? element : null;
}
const POPUP_CLASS = "flex max-w-[min(24rem,calc(100vw-1rem))] min-w-40 origin-(--transform-origin) flex-col gap-1.5 rounded-md bg-[color:var(--dk-popover-bg,var(--popover))] [backdrop-filter:var(--dk-popover-filter,none)] p-2 text-[13px] text-popover-foreground shadow-[shadow:var(--dk-popover-shadow,0_2px_4px_-1px_rgb(0_0_0/0.06),0_4px_8px_-2px_rgb(0_0_0/0.06))] ring-1 ring-foreground/10 outline-hidden transition-[opacity,scale] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none";
/** The renderer for `surface: "anchored"`; compose it into a provider renderer with `withAnchoredSurface`. */
function AnchoredSurface({ entry, open, onDismiss, onEnterComplete, onExitComplete, contentRef, options, children }) {
	const anchoring = useAnchoring(options);
	if (!anchoring) throw new Error("overlay: an `anchored` entry needs an anchor; open it through <Popover>, pass `anchor` to an imperative open, or wrap <Overlay.Content> in <AnchorContext>");
	const engine = effectivePositioner(anchoring.positioner);
	const anchorEl = useAnchorElement(anchoring.anchor, open);
	const [floating, setFloating] = useState(null);
	const [hidden, setHidden] = useState(false);
	const { side, align, sideOffset } = anchoring.placement;
	const when = anchoring.whenAnchorHidden;
	const inheritedDir = useDirection();
	useEffect(() => {
		if (!anchorEl || !floating) return void 0;
		return engine.position(anchorEl, floating, {
			side,
			align,
			sideOffset
		}, setHidden);
	}, [
		engine,
		anchorEl,
		floating,
		side,
		align,
		sideOffset
	]);
	useEffect(() => {
		if (hidden && open && when === "close") onDismiss("programmatic");
	}, [
		hidden,
		open,
		when,
		onDismiss
	]);
	const style = {
		zIndex: layerZIndex("overlay"),
		...engine.floatingStyle({
			side,
			align,
			sideOffset
		})
	};
	return /* @__PURE__ */ jsx(DirectionProvider, {
		direction: anchoring.dir ?? inheritedDir,
		children: /* @__PURE__ */ jsx(Popover.Root, {
			open,
			modal: entry.modal,
			layerId: entry.id,
			onOpenChange: (next, details) => {
				if (next) return;
				if (details.reason === "escape-key" && anchoring.escapeBehavior === "bubble") {
					details.allowPropagation();
					return;
				}
				if (details.reason === "outside-press" && isPersistentTarget(details.event.target)) return;
				const reason = POPOVER_REASON[details.reason];
				if (reason) onDismiss(reason);
			},
			onOpenChangeComplete: (isOpen) => {
				if (isOpen) onEnterComplete();
				else onExitComplete();
			},
			children: /* @__PURE__ */ jsx(Popover.Portal, {
				preserveTabOrder: anchoring.preserveTabOrder,
				children: /* @__PURE__ */ jsx(Popover.Positioner, {
					ref: setFloating,
					anchor: anchorEl,
					side,
					align,
					sideOffset,
					sticky: when === "keep",
					style,
					className: cn(when === "hide" && "data-[overlay-anchor-hidden]:invisible"),
					"data-overlay-positioner": engine.name,
					"data-overlay-anchor-hidden": hidden ? "" : void 0,
					children: /* @__PURE__ */ jsxs(Popover.Popup, {
						ref: contentRef,
						initialFocus: anchoring.initialFocus,
						finalFocus: false,
						"aria-label": anchoring.title ? void 0 : entry.name ?? void 0,
						"aria-busy": entry.busy || void 0,
						className: cn(POPUP_CLASS, anchoring.className),
						"data-overlay-id": entry.id,
						"data-overlay-kind": entry.kind,
						"data-overlay-surface": "anchored",
						"data-state": entry.status,
						children: [anchoring.title ? /* @__PURE__ */ jsx(Popover.Title, {
							className: "text-[13px] font-medium",
							children: anchoring.title
						}) : null, children]
					})
				})
			})
		})
	});
}
/**
* A provider renderer that draws `anchored` entries with `AnchoredSurface` and
* every other surface with `base`. Call it once at module level (the result is
* a component; a new one per render would remount every overlay).
*/
function withAnchoredSurface(base) {
	const Base = base;
	function RoutedSurface(props) {
		return props.surface === "anchored" ? /* @__PURE__ */ jsx(AnchoredSurface, { ...props }) : /* @__PURE__ */ jsx(Base, { ...props });
	}
	return RoutedSurface;
}
/** The default `AnchorPresentation` fields a preset fills from its props. */
const DEFAULT_ANCHORING = {
	placement: DEFAULT_PLACEMENT,
	whenAnchorHidden: "hide",
	escapeBehavior: "dismiss",
	positioner: floatingUiPositioner,
	title: null,
	className: null,
	initialFocus: true,
	preserveTabOrder: true
};
//#endregion
export { ANCHOR_GHOST_ATTRIBUTE, ANCHOR_HIDDEN_POLICIES, AnchorContext, AnchoredSurface, DEFAULT_ANCHORING, ESCAPE_BEHAVIORS, POPOVER_REASON, useAnchorElement, withAnchoredSurface };
