"use client";
import { dragSash, fractionsOf, normalizeFractions, solveSizes } from "../core/solver.js";
import { observeSize } from "../dom/measure.js";
import { Children, useCallback, useId, useMemo, useRef, useState } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/split-view.tsx
/** Width of the visible divider between panes, px; the hit area is wider (see `SASH_HIT_PX` in the stylesheet). */
const SASH_PX = 1;
/** Keyboard step for arrow keys, px. */
const SASH_KEY_STEP_PX = 10;
/** Keyboard step for Shift+arrow, px. */
const SASH_PAGE_STEP_PX = 50;
/** The resizing flag on the document element, so the stylesheet can pin the cursor and shield iframes mid-drag. */
const RESIZING_ATTR = "data-dock-resizing";
/** Equal shares when `given` is missing or the wrong length. */
function fractionsFor(given, n) {
	return given && given.length === n ? normalizeFractions(given) : Array.from({ length: n }, () => 1 / Math.max(1, n));
}
/**
* Pane `flex` values before the container is measured (and on the server), or null for plain
* percentages. Panes the solver holds at a fixed px, a collapsed pane at its `collapsedPx` and, with a
* basis, a `low`-priority pane at its committed px (DK9), paint at that px already, and the other
* panes share what is left by their fractions. These equal the solved sizes, so the measure that
* lands after hydration changes nothing on screen: percentages of the basis painted a sidebar at a
* fraction of its width, then animated it out once measured.
*/
function unmeasuredFlex(fractions, flags, panes, basisPx) {
	const low = fractions.map((_, i) => basisPx !== void 0 && !flags[i] && panes[i]?.priority === "low");
	const rest = fractions.map((_, i) => !flags[i] && !low[i]);
	if (!rest.some(Boolean) || !fractions.some((_, i) => flags[i] || low[i])) return null;
	const fixed = fractions.map((f, i) => {
		const pane = panes[i] ?? {};
		if (flags[i]) return pane.collapsedPx ?? 0;
		if (!low[i]) return 0;
		return Math.min(pane.maxPx ?? Number.POSITIVE_INFINITY, Math.max(pane.minPx ?? 0, f * (basisPx ?? 0)));
	});
	const fixedPx = fixed.reduce((a, b) => a + b, 0) + 1 * Math.max(0, fractions.length - 1);
	const restSum = fractions.reduce((a, f, i) => a + (rest[i] ? f : 0), 0);
	const restCount = rest.filter(Boolean).length;
	return fractions.map((f, i) => rest[i] ? `0 0 calc((100% - ${fixedPx}px) * ${restSum > 0 ? f / restSum : 1 / restCount})` : `0 0 ${fixed[i]}px`);
}
/** A resizable row or column of panes with keyboard-operable sashes, min / max and collapse; the dock lays out its splits with it, and it works on its own. */
function SplitView({ orientation, children, sizes, defaultSizes, collapsed, defaultCollapsed, panes = [], basisPx, onSizesChange, paneLabels = [], paneIds, only, className, style }) {
	const items = Children.toArray(children);
	const n = items.length;
	const [ownSizes, setOwnSizes] = useState(defaultSizes);
	const [ownCollapsed, setOwnCollapsed] = useState(defaultCollapsed);
	const [ownBasis, setOwnBasis] = useState(void 0);
	const [containerPx, setContainerPx] = useState(0);
	const [firstPx, setFirstPx] = useState(void 0);
	const seq = useId();
	const fractions = fractionsFor(sizes ?? ownSizes, n);
	const flags = useMemo(() => Array.from({ length: n }, (_, i) => (collapsed ?? ownCollapsed)?.[i] ?? false), [
		collapsed,
		ownCollapsed,
		n
	]);
	const net = Math.max(0, containerPx - 1 * Math.max(0, n - 1));
	const basis = basisPx ?? ownBasis ?? (firstPx === void 0 ? void 0 : Math.max(0, firstPx - 1 * Math.max(0, n - 1)));
	const px = containerPx > 0 ? solveSizes({
		panes: fractions.map((size, i) => ({
			size,
			collapsed: flags[i],
			pane: panes[i]
		})),
		basisPx: basis
	}, net) : null;
	const paneEls = useRef([]);
	const sashEls = useRef([]);
	/** Sizes before the last commit, for Enter's "restore the previous size". */
	const previous = useRef(null);
	const ids = Array.from({ length: n }, (_, i) => paneIds?.[i] ?? `${seq}pane-${i}`);
	const containerRef = useCallback((el) => {
		if (!el) return void 0;
		return observeSize(el, orientation, (size) => {
			setContainerPx(size);
			if (size > 0) setFirstPx((f) => f ?? size);
		});
	}, [orientation]);
	const commit = (nextPx, nextCollapsed) => {
		previous.current = {
			sizes: fractions,
			collapsed: flags
		};
		const change = {
			sizes: fractionsOf(nextPx, nextCollapsed, fractions),
			collapsed: nextCollapsed,
			basisPx: net
		};
		if (sizes === void 0) setOwnSizes(change.sizes);
		if (collapsed === void 0) setOwnCollapsed(change.collapsed);
		if (basisPx === void 0) setOwnBasis(change.basisPx);
		onSizesChange?.(change);
	};
	/** Writes a mid-drag state straight to the DOM (no React render, DK113). */
	const paint = (nextPx, nextCollapsed) => {
		nextPx.forEach((v, i) => {
			const el = paneEls.current[i];
			if (!el) return;
			el.style.flexBasis = `${v}px`;
			el.toggleAttribute("data-collapsed", nextCollapsed[i] ?? false);
		});
		sashEls.current.forEach((sash, i) => sash?.setAttribute("aria-valuenow", String(valueNow(nextPx, i))));
	};
	const valueNow = (at, i) => net > 0 ? Math.round((at[i] ?? 0) / net * 100) : Math.round((fractions[i] ?? 0) * 100);
	const step = (i, delta, from = px ?? [], fromCollapsed = flags) => dragSash({
		px: from,
		collapsed: fromCollapsed,
		panes,
		index: i,
		delta
	});
	/** DK108: a row lays out right to left under RTL, so a sash moving right shrinks the pane before it. */
	const mirrored = (el) => orientation === "horizontal" && el.ownerDocument.defaultView?.getComputedStyle(el).direction === "rtl";
	const onPointerDown = (i) => (e) => {
		if (e.button !== 0 || !px) return;
		e.preventDefault();
		const sash = e.currentTarget;
		if (typeof sash.setPointerCapture === "function") sash.setPointerCapture(e.pointerId);
		const start = orientation === "horizontal" ? e.clientX : e.clientY;
		const sign = mirrored(sash) ? -1 : 1;
		const startPx = [...px];
		const startCollapsed = [...flags];
		let last = {
			px: startPx,
			collapsed: startCollapsed
		};
		const root = sash.ownerDocument.documentElement;
		root.setAttribute(RESIZING_ATTR, orientation);
		sash.setAttribute("data-active", "");
		const move = (ev) => {
			const delta = sign * ((orientation === "horizontal" ? ev.clientX : ev.clientY) - start);
			last = step(i, delta, startPx, startCollapsed);
			paint(last.px, last.collapsed);
		};
		const end = () => {
			sash.removeEventListener("pointermove", move);
			sash.removeEventListener("pointerup", end);
			sash.removeEventListener("pointercancel", end);
			root.removeAttribute(RESIZING_ATTR);
			sash.removeAttribute("data-active");
			if (last.px.some((v, k) => v !== startPx[k]) || last.collapsed.some((c, k) => c !== startCollapsed[k])) commit(last.px, last.collapsed);
		};
		sash.addEventListener("pointermove", move);
		sash.addEventListener("pointerup", end);
		sash.addEventListener("pointercancel", end);
	};
	/** DK8: double-click shares the two neighbours' space equally. */
	const onDoubleClick = (i) => () => {
		if (!px) return;
		const pair = (px[i] ?? 0) + (px[i + 1] ?? 0);
		const next = step(i, pair / 2 - (px[i] ?? 0));
		commit(next.px, next.collapsed);
	};
	const onKeyDown = (i) => (e) => {
		if (!px) return;
		const rtl = mirrored(e.currentTarget);
		const back = orientation === "horizontal" ? rtl ? "ArrowRight" : "ArrowLeft" : "ArrowUp";
		const forward = orientation === "horizontal" ? rtl ? "ArrowLeft" : "ArrowRight" : "ArrowDown";
		const amount = e.shiftKey ? 50 : 10;
		const lead = panes[i] ?? {};
		let delta = null;
		if (e.key === back) delta = -amount;
		else if (e.key === forward) delta = amount;
		else if (e.key === "Home") delta = -((px[i] ?? 0) - (flags[i] ? 0 : lead.minPx ?? 0));
		else if (e.key === "End") delta = (lead.maxPx ?? net) - (px[i] ?? 0);
		else if (e.key === "Enter") {
			e.preventDefault();
			const trail = panes[i + 1] ?? {};
			if (lead.collapsible || trail.collapsible) {
				const k = lead.collapsible ? i : i + 1;
				const nextCollapsed = flags.map((c, j) => j === k ? !c : c);
				const solved = solveSizes({
					panes: fractions.map((size, j) => ({
						size,
						collapsed: nextCollapsed[j],
						pane: panes[j]
					})),
					basisPx: net
				}, net);
				commit(solved, nextCollapsed);
			} else if (previous.current) {
				const restored = solveSizes({
					panes: previous.current.sizes.map((size, j) => ({
						size,
						collapsed: previous.current?.collapsed[j],
						pane: panes[j]
					})),
					basisPx: net
				}, net);
				commit(restored, previous.current.collapsed);
			}
			return;
		}
		if (delta === null) return;
		e.preventDefault();
		const next = step(i, delta);
		commit(next.px, next.collapsed);
	};
	const row = orientation === "horizontal";
	const firstPaint = px ? null : unmeasuredFlex(fractions, flags, panes, basisPx);
	return /* @__PURE__ */ jsx("div", {
		ref: containerRef,
		"data-dock-split": "",
		"data-orientation": orientation,
		className,
		style: {
			display: "flex",
			flexDirection: row ? "row" : "column",
			width: "100%",
			height: "100%",
			minWidth: 0,
			minHeight: 0,
			overflow: "hidden",
			...style
		},
		children: items.flatMap((child, i) => {
			const lead = panes[i] ?? {};
			const basisCss = px ? `${px[i] ?? 0}px` : flags[i] ? `${lead.collapsedPx ?? 0}px` : `${(fractions[i] ?? 0) * 100}%`;
			const maximised = only !== void 0;
			const paneFlex = maximised ? i === only ? "1 1 100%" : "0 0 0px" : firstPaint?.[i] ?? `0 0 ${basisCss}`;
			const sashLabel = paneLabels[i] ? `Resize ${paneLabels[i]}` : "Resize pane";
			return [/* @__PURE__ */ jsx("div", {
				id: ids[i],
				ref: (el) => {
					paneEls.current[i] = el;
				},
				"data-dock-pane": "",
				"data-collapsed": flags[i] ? "" : void 0,
				"data-maximized": maximised && i === only ? "" : void 0,
				style: {
					flex: paneFlex,
					minWidth: 0,
					minHeight: 0,
					overflow: "hidden",
					position: "relative",
					display: maximised && i !== only ? "none" : "flex"
				},
				children: child
			}, `pane-${i}`), i < n - 1 && !maximised ? /* @__PURE__ */ jsx("div", {
				ref: (el) => {
					sashEls.current[i] = el;
				},
				role: "separator",
				tabIndex: 0,
				"aria-label": sashLabel,
				"aria-orientation": row ? "vertical" : "horizontal",
				"aria-controls": ids[i],
				"aria-valuenow": px ? valueNow(px, i) : Math.round((fractions[i] ?? 0) * 100),
				"aria-valuemin": net > 0 ? Math.round((lead.minPx ?? 0) / net * 100) : 0,
				"aria-valuemax": net > 0 && lead.maxPx !== void 0 ? Math.min(100, Math.round(lead.maxPx / net * 100)) : 100,
				"data-dock-sash": "",
				"data-orientation": orientation,
				onPointerDown: onPointerDown(i),
				onDoubleClick: onDoubleClick(i),
				onKeyDown: onKeyDown(i),
				style: {
					flex: `0 0 1px`,
					position: "relative",
					touchAction: "none"
				}
			}, `sash-${i}`) : null];
		})
	});
}
//#endregion
export { SASH_KEY_STEP_PX, SASH_PAGE_STEP_PX, SASH_PX, SplitView };
