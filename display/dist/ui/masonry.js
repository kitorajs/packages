"use client";
import { initialMasonryColumns, masonryLayout, resolveMasonryColumns } from "../core/masonry.js";
import { Children, createContext, isValidElement, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/masonry.tsx
/** Runs before paint in the browser; a plain effect on the server, where there is nothing to measure. */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const MasonryContext = /* @__PURE__ */ createContext(null);
const MasonryIndexContext = /* @__PURE__ */ createContext(-1);
function gapOf(gap) {
	return typeof gap === "number" ? {
		x: gap,
		y: gap
	} : gap;
}
function sameLayout(a, b) {
	if (!a || a.height !== b.height || a.placements.length !== b.placements.length) return false;
	return a.placements.every((p, i) => p.column === b.placements[i]?.column && p.top === b.placements[i]?.top);
}
/** The width items lay out in: the container's content box (its padding excluded). */
function contentWidth(el) {
	const style = getComputedStyle(el);
	return el.clientWidth - (Number.parseFloat(style.paddingLeft) || 0) - (Number.parseFloat(style.paddingRight) || 0);
}
/**
* Items of mixed heights in columns, with the DOM, Tab order and screen-reader order kept in source
* order. Columns come from a count, a responsive map or a minimum width; first paint is a plain
* grid of `defaultColumns`, then items are measured and packed.
*/
function Masonry({ columns = 3, minColumnWidth, gap = 12, sequential = false, defaultColumns, as = "div", label, animate = false, onLayoutChange, className, style, children, ...rest }) {
	const spec = minColumnWidth !== void 0 ? { minColumnWidth } : { columns };
	const specKey = JSON.stringify(spec);
	const { x: gapX, y: gapY } = gapOf(gap);
	const firstColumns = Math.max(1, Math.floor(defaultColumns ?? initialMasonryColumns(spec)));
	const rootRef = useRef(null);
	const [count, setCount] = useState(firstColumns);
	const countRef = useRef(firstColumns);
	const [layout, setLayout] = useState(null);
	const items = Children.toArray(children);
	const total = items.length;
	const reported = useRef(null);
	const onLayoutChangeRef = useRef(onLayoutChange);
	onLayoutChangeRef.current = onLayoutChange;
	const measure = useCallback(() => {
		const root = rootRef.current;
		if (!root) return;
		const width = contentWidth(root);
		if (!(width > 0)) return;
		const next = resolveMasonryColumns(JSON.parse(specKey), width, gapX, window.innerWidth);
		if (next !== countRef.current) {
			countRef.current = next;
			setCount(next);
			setLayout(null);
			return;
		}
		const heights = Array.from(root.children).filter((el) => el instanceof HTMLElement && el.hasAttribute("data-masonry-item")).map((el) => el.getBoundingClientRect().height);
		const nextLayout = masonryLayout({
			heights,
			columns: next,
			gap: gapY,
			sequential
		});
		setLayout((prev) => sameLayout(prev, nextLayout) ? prev : nextLayout);
	}, [
		specKey,
		gapX,
		gapY,
		sequential
	]);
	useIsomorphicLayoutEffect(() => {
		measure();
	}, [
		measure,
		total,
		count
	]);
	const measureRef = useRef(measure);
	measureRef.current = measure;
	const observerRef = useRef(null);
	const observed = useRef(/* @__PURE__ */ new Set());
	const frame = useRef(0);
	useIsomorphicLayoutEffect(() => {
		const root = rootRef.current;
		if (!root || typeof ResizeObserver === "undefined") return;
		if (!observerRef.current) observerRef.current = new ResizeObserver(() => {
			cancelAnimationFrame(frame.current);
			frame.current = requestAnimationFrame(() => measureRef.current());
		});
		const observer = observerRef.current;
		const current = /* @__PURE__ */ new Set([root, ...Array.from(root.children).filter((el) => el.hasAttribute("data-masonry-item"))]);
		for (const el of observed.current) if (!current.has(el)) {
			observer.unobserve(el);
			observed.current.delete(el);
		}
		for (const el of current) if (!observed.current.has(el)) {
			observer.observe(el);
			observed.current.add(el);
		}
	});
	const responsive = minColumnWidth === void 0 && typeof columns === "object";
	useEffect(() => {
		if (!responsive) return;
		const onResize = () => {
			cancelAnimationFrame(frame.current);
			frame.current = requestAnimationFrame(() => measureRef.current());
		};
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, [responsive]);
	useEffect(() => {
		const seen = observed.current;
		return () => {
			cancelAnimationFrame(frame.current);
			observerRef.current?.disconnect();
			observerRef.current = null;
			seen.clear();
		};
	}, []);
	useEffect(() => {
		if (!layout || reported.current === count) return;
		reported.current = count;
		onLayoutChangeRef.current?.(count);
	}, [layout, count]);
	const measured = layout !== null && layout.placements.length === total;
	const placementOf = useCallback((index) => {
		if (!measured) return void 0;
		const place = layout.placements[index];
		if (!place) return void 0;
		const width = `((100% - ${(count - 1) * gapX}px) / ${count})`;
		return {
			column: place.column,
			style: {
				gridArea: "1 / 1",
				width: `calc${width}`,
				marginInlineStart: place.column === 0 ? 0 : `calc(${place.column} * (${width} + ${gapX}px))`,
				marginTop: place.top
			}
		};
	}, [
		measured,
		layout,
		count,
		gapX
	]);
	const context = useMemo(() => ({
		tag: as === "ul" ? "li" : "div",
		placementOf,
		animate
	}), [
		as,
		placementOf,
		animate
	]);
	const rootStyle = measured ? {
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr)",
		alignItems: "start",
		justifyItems: "start",
		...style
	} : {
		display: "grid",
		gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
		columnGap: gapX,
		rowGap: gapY,
		alignItems: "start",
		...style
	};
	const Root = as;
	return /* @__PURE__ */ jsx(MasonryContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsx(Root, {
			...rest,
			ref: (el) => {
				rootRef.current = el;
			},
			"aria-label": as === "ul" ? label ?? rest["aria-label"] : rest["aria-label"],
			className: cn("relative min-w-0", className),
			style: rootStyle,
			"data-masonry": "",
			"data-columns": count,
			"data-measured": measured ? "" : void 0,
			"data-sequential": sequential ? "" : void 0,
			children: items.map((child, i) => /* @__PURE__ */ jsx(MasonryIndexContext.Provider, {
				value: i,
				children: isValidElement(child) && child.type === MasonryItem ? child : /* @__PURE__ */ jsx(MasonryItem, { children: child })
			}, isValidElement(child) && child.key !== null ? child.key : i))
		})
	});
}
/** One item of a `Masonry`: an `li` inside `as="ul"`, else a `div`. Its place is set by the Masonry; style its content freely. */
function MasonryItem({ className, style, children, ...rest }) {
	const ctx = useContext(MasonryContext);
	const index = useContext(MasonryIndexContext);
	const Tag = ctx?.tag ?? "div";
	const placed = ctx?.placementOf(index);
	return /* @__PURE__ */ jsx(Tag, {
		...rest,
		className: cn("min-w-0", ctx?.animate && "transition-[margin] duration-200 ease-out motion-reduce:transition-none", className),
		style: placed ? {
			...style,
			...placed.style
		} : style,
		"data-masonry-item": "",
		"data-column": placed?.column,
		children
	});
}
//#endregion
export { Masonry, MasonryItem };
