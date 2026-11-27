"use client";
import { edgeDistances, isAxisHidden, maxThumbTravel, normalizeEdgeThreshold, overflowEdges, scrollOffsetFromThumbDrag, scrollOffsetFromTrackPress, thumbLength, thumbTranslation } from "../core/scroll-area.js";
import { observeScrollMetrics, readScrollMetrics } from "../dom/scroll-metrics.js";
import { runAfterAnimations } from "../dom/animation.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useRenderElement } from "./useRenderElement.js";
import { useStableCallback } from "./useStableCallback.js";
import { useDirection } from "./direction.js";
import { useId as useId$1 } from "./useId.js";
import { useCSPContext } from "./csp-provider.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/scroll-area.tsx
const DEFAULT_SIZE = {
	width: 0,
	height: 0
};
const DEFAULT_EDGES = {
	xStart: false,
	xEnd: false,
	yStart: false,
	yEnd: false
};
const DEFAULT_HIDDEN = {
	x: true,
	y: true,
	corner: true
};
const ScrollAreaContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") ScrollAreaContext.displayName = "ScrollAreaContext";
function useScrollAreaContext() {
	const context = React.useContext(ScrollAreaContext);
	if (!context) throw new Error("kitora: ScrollArea parts must be placed within <ScrollArea.Root>.");
	return context;
}
const ViewportContext = /* @__PURE__ */ React.createContext(void 0);
const ScrollbarContext = /* @__PURE__ */ React.createContext(void 0);
const flag = (name) => (value) => value ? { [name]: "" } : null;
/** `hasOverflowX` writes `data-has-overflow-x` (the default would squash the case), and so on; `cornerHidden` writes nothing. */
const scrollAreaAttributes = {
	hasOverflowX: flag("data-has-overflow-x"),
	hasOverflowY: flag("data-has-overflow-y"),
	overflowXStart: flag("data-overflow-x-start"),
	overflowXEnd: flag("data-overflow-x-end"),
	overflowYStart: flag("data-overflow-y-start"),
	overflowYEnd: flag("data-overflow-y-end"),
	cornerHidden: () => null
};
/** Hide the native scrollbars of the viewport (the `<style>` is hoisted into the head and shared by every scroll area). */
const DISABLE_SCROLLBAR_CLASS = "kitora-disable-scrollbar";
const DISABLE_SCROLLBAR_CSS = `.${DISABLE_SCROLLBAR_CLASS}{scrollbar-width:none}.${DISABLE_SCROLLBAR_CLASS}::-webkit-scrollbar{display:none}`;
/** Padding (or margin) of `element` along an axis, both sides summed. */
function axisOffset(element, property, axis) {
	if (!element) return 0;
	const styles = getComputedStyle(element);
	const side = axis === "x" ? "Inline" : "Block";
	if (axis === "x" && property === "margin") return Number.parseFloat(styles.marginInlineStart) * 2;
	return Number.parseFloat(styles[`${property}${side}Start`]) + Number.parseFloat(styles[`${property}${side}End`]);
}
let overflowVarsRegistered = false;
/** Stop the four overflow variables inheriting into the content (a style recalculation per scroll otherwise). Not in WebKit, where `inherit` on a child then fails. */
function registerOverflowVars() {
	if (overflowVarsRegistered) return;
	if (typeof navigator !== "undefined" && /^((?!chrome|android).)*safari/i.test(navigator.userAgent)) return;
	if (typeof CSS !== "undefined" && "registerProperty" in CSS) for (const name of [
		"--scroll-area-overflow-x-start",
		"--scroll-area-overflow-x-end",
		"--scroll-area-overflow-y-start",
		"--scroll-area-overflow-y-end"
	]) try {
		CSS.registerProperty({
			name,
			syntax: "<length>",
			inherits: false,
			initialValue: "0px"
		});
	} catch {}
	overflowVarsRegistered = true;
}
function useTimeout() {
	const id = React.useRef(void 0);
	const clear = React.useCallback(() => {
		if (id.current !== void 0) clearTimeout(id.current);
		id.current = void 0;
	}, []);
	const start = React.useCallback((delay, callback) => {
		clear();
		id.current = setTimeout(() => {
			id.current = void 0;
			callback();
		}, delay);
	}, [clear]);
	React.useEffect(() => clear, [clear]);
	return React.useMemo(() => ({
		start,
		clear
	}), [start, clear]);
}
/** The container: owns the measured state shared by viewport, scrollbars and thumbs. */
const ScrollAreaRoot = /* @__PURE__ */ React.forwardRef(function ScrollAreaRoot(componentProps, forwardedRef) {
	const { render, className, overflowEdgeThreshold: thresholdProp, style, ...elementProps } = componentProps;
	const threshold = normalizeEdgeThreshold(thresholdProp);
	const overflowEdgeThreshold = React.useMemo(() => ({
		xStart: threshold.xStart,
		xEnd: threshold.xEnd,
		yStart: threshold.yStart,
		yEnd: threshold.yEnd
	}), [
		threshold.xStart,
		threshold.xEnd,
		threshold.yStart,
		threshold.yEnd
	]);
	const { nonce, disableStyleElements } = useCSPContext();
	const rootId = useId$1();
	const scrollYTimeout = useTimeout();
	const scrollXTimeout = useTimeout();
	const [hovering, setHovering] = React.useState(false);
	const [scrollingX, setScrollingX] = React.useState(false);
	const [scrollingY, setScrollingY] = React.useState(false);
	const [hasMeasuredScrollbar, setHasMeasuredScrollbar] = React.useState(false);
	const [cornerSize, setCornerSize] = React.useState(DEFAULT_SIZE);
	const [thumbSize, setThumbSize] = React.useState(DEFAULT_SIZE);
	const [overflowEdges, setOverflowEdges] = React.useState(DEFAULT_EDGES);
	const [hiddenState, setHiddenState] = React.useState(DEFAULT_HIDDEN);
	const rootRef = React.useRef(null);
	const viewportRef = React.useRef(null);
	const scrollbarYRef = React.useRef(null);
	const scrollbarXRef = React.useRef(null);
	const thumbYRef = React.useRef(null);
	const thumbXRef = React.useRef(null);
	const cornerRef = React.useRef(null);
	const draggingRef = React.useRef(false);
	const startYRef = React.useRef(0);
	const startXRef = React.useRef(0);
	const startScrollTopRef = React.useRef(0);
	const startScrollLeftRef = React.useRef(0);
	const orientationRef = React.useRef("vertical");
	const scrollPositionRef = React.useRef({
		x: 0,
		y: 0
	});
	const handleScroll = useStableCallback((position) => {
		const offsetX = position.x - scrollPositionRef.current.x;
		const offsetY = position.y - scrollPositionRef.current.y;
		scrollPositionRef.current = position;
		if (offsetY !== 0) {
			setScrollingY(true);
			scrollYTimeout.start(500, () => setScrollingY(false));
		}
		if (offsetX !== 0) {
			setScrollingX(true);
			scrollXTimeout.start(500, () => setScrollingX(false));
		}
	});
	const handlePointerDown = useStableCallback((event) => {
		if (event.button !== 0) return;
		draggingRef.current = true;
		startYRef.current = event.clientY;
		startXRef.current = event.clientX;
		orientationRef.current = event.currentTarget.getAttribute("data-orientation");
		const viewport = viewportRef.current;
		if (viewport) {
			startScrollTopRef.current = viewport.scrollTop;
			startScrollLeftRef.current = viewport.scrollLeft;
		}
		if (thumbYRef.current && orientationRef.current === "vertical") thumbYRef.current.setPointerCapture?.(event.pointerId);
		if (thumbXRef.current && orientationRef.current === "horizontal") thumbXRef.current.setPointerCapture?.(event.pointerId);
	});
	const handlePointerMove = useStableCallback((event) => {
		if (!draggingRef.current) return;
		const viewport = viewportRef.current;
		if (!viewport) return;
		const deltaY = event.clientY - startYRef.current;
		const deltaX = event.clientX - startXRef.current;
		const orientation = orientationRef.current;
		if (thumbYRef.current && scrollbarYRef.current && orientation === "vertical") {
			const travel = maxThumbTravel(scrollbarYRef.current.offsetHeight, thumbYRef.current.offsetHeight, axisOffset(scrollbarYRef.current, "padding", "y"), axisOffset(thumbYRef.current, "margin", "y"));
			viewport.scrollTop = scrollOffsetFromThumbDrag(startScrollTopRef.current, deltaY, travel, viewport.scrollHeight, viewport.clientHeight);
			event.preventDefault();
			setScrollingY(true);
			scrollYTimeout.start(500, () => setScrollingY(false));
		}
		if (thumbXRef.current && scrollbarXRef.current && orientation === "horizontal") {
			const travel = maxThumbTravel(scrollbarXRef.current.offsetWidth, thumbXRef.current.offsetWidth, axisOffset(scrollbarXRef.current, "padding", "x"), axisOffset(thumbXRef.current, "margin", "x"));
			viewport.scrollLeft = scrollOffsetFromThumbDrag(startScrollLeftRef.current, deltaX, travel, viewport.scrollWidth, viewport.clientWidth);
			event.preventDefault();
			setScrollingX(true);
			scrollXTimeout.start(500, () => setScrollingX(false));
		}
	});
	const handlePointerUp = useStableCallback((event) => {
		draggingRef.current = false;
		if (thumbYRef.current && orientationRef.current === "vertical") thumbYRef.current.releasePointerCapture?.(event.pointerId);
		if (thumbXRef.current && orientationRef.current === "horizontal") thumbXRef.current.releasePointerCapture?.(event.pointerId);
	});
	const onPointerEnterOrMove = (event) => {
		if (event.pointerType !== "touch") setHovering(event.target instanceof Node && Boolean(rootRef.current?.contains(event.target)));
	};
	const state = React.useMemo(() => ({
		scrolling: scrollingX || scrollingY,
		hasOverflowX: !hiddenState.x,
		hasOverflowY: !hiddenState.y,
		overflowXStart: overflowEdges.xStart,
		overflowXEnd: overflowEdges.xEnd,
		overflowYStart: overflowEdges.yStart,
		overflowYEnd: overflowEdges.yEnd,
		cornerHidden: hiddenState.corner
	}), [
		scrollingX,
		scrollingY,
		hiddenState.x,
		hiddenState.y,
		hiddenState.corner,
		overflowEdges
	]);
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state,
		ref: [forwardedRef, rootRef],
		props: [{
			role: "presentation",
			onPointerEnter: onPointerEnterOrMove,
			onPointerMove: onPointerEnterOrMove,
			onPointerLeave: () => setHovering(false),
			style: {
				position: "relative",
				"--scroll-area-corner-height": `${cornerSize.height}px`,
				"--scroll-area-corner-width": `${cornerSize.width}px`
			}
		}, elementProps],
		stateAttributesMapping: scrollAreaAttributes
	});
	const context = React.useMemo(() => ({
		handlePointerDown,
		handlePointerMove,
		handlePointerUp,
		handleScroll,
		cornerSize,
		setCornerSize,
		thumbSize,
		setThumbSize,
		hasMeasuredScrollbar,
		setHasMeasuredScrollbar,
		cornerRef,
		scrollingX,
		setScrollingX,
		scrollingY,
		setScrollingY,
		hovering,
		setHovering,
		viewportRef,
		rootRef,
		scrollbarYRef,
		scrollbarXRef,
		thumbYRef,
		thumbXRef,
		rootId,
		hiddenState,
		setHiddenState,
		overflowEdges,
		setOverflowEdges,
		viewportState: state,
		overflowEdgeThreshold
	}), [
		handlePointerDown,
		handlePointerMove,
		handlePointerUp,
		handleScroll,
		cornerSize,
		thumbSize,
		hasMeasuredScrollbar,
		scrollingX,
		scrollingY,
		hovering,
		rootId,
		hiddenState,
		overflowEdges,
		state,
		overflowEdgeThreshold
	]);
	return /* @__PURE__ */ jsxs(ScrollAreaContext.Provider, {
		value: context,
		children: [disableStyleElements ? null : /* @__PURE__ */ jsx("style", {
			href: "kitora-scroll-area",
			precedence: "kitora:low",
			nonce,
			children: DISABLE_SCROLLBAR_CSS
		}), element]
	});
});
if (process.env.NODE_ENV !== "production") ScrollAreaRoot.displayName = "ScrollAreaRoot";
/** The scrolling element. Measures the content and the scrollbars and keeps the thumbs in step. */
const ScrollAreaViewport = /* @__PURE__ */ React.forwardRef(function ScrollAreaViewport(componentProps, forwardedRef) {
	const { render, className, style, ...elementProps } = componentProps;
	const { viewportRef, scrollbarYRef, scrollbarXRef, thumbYRef, thumbXRef, cornerRef, cornerSize, setCornerSize, setThumbSize, rootId, setHiddenState, hiddenState, setHasMeasuredScrollbar, handleScroll, setHovering, setOverflowEdges, overflowEdgeThreshold, viewportState } = useScrollAreaContext();
	const direction = useDirection();
	const rtl = direction === "rtl";
	const programmaticScrollRef = React.useRef(true);
	const lastMeasuredRef = React.useRef([
		NaN,
		NaN,
		NaN,
		NaN
	]);
	const scrollEndTimeout = useTimeout();
	const computeThumbPosition = useStableCallback(() => {
		const viewport = viewportRef.current;
		if (!viewport) return;
		const scrollbarY = scrollbarYRef.current;
		const scrollbarX = scrollbarXRef.current;
		const thumbY = thumbYRef.current;
		const thumbX = thumbXRef.current;
		const corner = cornerRef.current;
		const { top: scrollTop, left: scrollLeft, height: viewportHeight, width: viewportWidth, scrollHeight: contentHeight, scrollWidth: contentWidth } = readScrollMetrics(viewport);
		const last = lastMeasuredRef.current;
		const first = Number.isNaN(last[0]);
		last[0] = viewportHeight;
		last[1] = contentHeight;
		last[2] = viewportWidth;
		last[3] = contentWidth;
		if (first) setHasMeasuredScrollbar(true);
		if (contentHeight === 0 || contentWidth === 0) return;
		const hidden = {
			y: isAxisHidden(viewportHeight, contentHeight),
			x: isAxisHidden(viewportWidth, contentWidth),
			corner: false
		};
		hidden.corner = hidden.x || hidden.y;
		const cornerWidth = !hidden.x && !hidden.y ? scrollbarY?.offsetWidth || 0 : 0;
		const cornerHeight = !hidden.x && !hidden.y ? scrollbarX?.offsetHeight || 0 : 0;
		const cornerNotSized = cornerSize.width === 0 && cornerSize.height === 0;
		const scrollbarXPadding = axisOffset(scrollbarX, "padding", "x");
		const scrollbarYPadding = axisOffset(scrollbarY, "padding", "y");
		const thumbXMargin = axisOffset(thumbX, "margin", "x");
		const thumbYMargin = axisOffset(thumbY, "margin", "y");
		const axisX = {
			viewport: viewportWidth,
			content: contentWidth,
			offset: scrollLeft,
			track: scrollbarX?.offsetWidth,
			trackPadding: scrollbarXPadding,
			thumbMargin: thumbXMargin,
			cornerOffset: cornerNotSized ? cornerWidth : 0
		};
		const axisY = {
			viewport: viewportHeight,
			content: contentHeight,
			offset: scrollTop,
			track: scrollbarY?.offsetHeight,
			trackPadding: scrollbarYPadding,
			thumbMargin: thumbYMargin,
			cornerOffset: cornerNotSized ? cornerHeight : 0
		};
		const nextWidth = thumbLength(axisX, hidden.x);
		const nextHeight = thumbLength(axisY, hidden.y);
		setThumbSize((previous) => previous.height === nextHeight && previous.width === nextWidth ? previous : {
			width: nextWidth,
			height: nextHeight
		});
		if (scrollbarY && thumbY) {
			const travel = maxThumbTravel(scrollbarY.offsetHeight, nextHeight, scrollbarYPadding, thumbYMargin);
			thumbY.style.transform = `translate3d(0,${thumbTranslation(scrollTop, contentHeight - viewportHeight, travel, false)}px,0)`;
		}
		if (scrollbarX && thumbX) {
			const travel = maxThumbTravel(scrollbarX.offsetWidth, nextWidth, scrollbarXPadding, thumbXMargin);
			thumbX.style.transform = `translate3d(${thumbTranslation(scrollLeft, contentWidth - viewportWidth, travel, rtl)}px,0,0)`;
		}
		const distances = edgeDistances({
			width: viewportWidth,
			height: viewportHeight
		}, {
			width: contentWidth,
			height: contentHeight
		}, {
			x: scrollLeft,
			y: scrollTop
		}, hidden, rtl);
		viewport.style.setProperty("--scroll-area-overflow-x-start", `${distances.xStart}px`);
		viewport.style.setProperty("--scroll-area-overflow-x-end", `${distances.xEnd}px`);
		viewport.style.setProperty("--scroll-area-overflow-y-start", `${distances.yStart}px`);
		viewport.style.setProperty("--scroll-area-overflow-y-end", `${distances.yEnd}px`);
		if (corner) setCornerSize(hidden.x || hidden.y ? {
			width: 0,
			height: 0
		} : {
			width: cornerWidth,
			height: cornerHeight
		});
		setHiddenState((previous) => previous.y === hidden.y && previous.x === hidden.x && previous.corner === hidden.corner ? previous : hidden);
		const edges = overflowEdges(distances, overflowEdgeThreshold, hidden);
		setOverflowEdges((previous) => previous.xStart === edges.xStart && previous.xEnd === edges.xEnd && previous.yStart === edges.yStart && previous.yEnd === edges.yEnd ? previous : edges);
	});
	useIsoLayoutEffect(() => {
		if (viewportRef.current) registerOverflowVars();
	}, [viewportRef]);
	useIsoLayoutEffect(() => {
		queueMicrotask(computeThumbPosition);
	}, [
		computeThumbPosition,
		hiddenState,
		direction
	]);
	useIsoLayoutEffect(() => {
		if (viewportRef.current?.matches(":hover")) setHovering(true);
	}, [viewportRef, setHovering]);
	React.useEffect(() => {
		const viewport = viewportRef.current;
		if (!viewport) return void 0;
		let initial = true;
		const stopObserving = observeScrollMetrics(viewport, () => {
			if (!initial) computeThumbPosition();
		});
		initial = false;
		const cancelAnimationWait = runAfterAnimations(viewport, computeThumbPosition, { subtree: true });
		return () => {
			stopObserving();
			cancelAnimationWait();
		};
	}, [computeThumbPosition, viewportRef]);
	const userInteraction = () => {
		programmaticScrollRef.current = false;
	};
	const props = {
		role: "presentation",
		...rootId ? { "data-id": `${rootId}-viewport` } : {},
		tabIndex: hiddenState.x && hiddenState.y ? -1 : 0,
		className: DISABLE_SCROLLBAR_CLASS,
		style: { overflow: "scroll" },
		onScroll() {
			const viewport = viewportRef.current;
			if (!viewport) return;
			if (!programmaticScrollRef.current) handleScroll({
				x: viewport.scrollLeft,
				y: viewport.scrollTop
			});
			scrollEndTimeout.start(100, () => {
				programmaticScrollRef.current = true;
			});
		},
		onWheel: userInteraction,
		onTouchMove: userInteraction,
		onPointerMove: userInteraction,
		onPointerEnter: userInteraction,
		onKeyDown: userInteraction
	};
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state: viewportState,
		ref: [forwardedRef, viewportRef],
		props: [props, elementProps],
		stateAttributesMapping: scrollAreaAttributes
	});
	const context = React.useMemo(() => ({ computeThumbPosition }), [computeThumbPosition]);
	return /* @__PURE__ */ jsx(ViewportContext.Provider, {
		value: context,
		children: element
	});
});
if (process.env.NODE_ENV !== "production") ScrollAreaViewport.displayName = "ScrollAreaViewport";
/** Optional wrapper around the content: its size changes (not just the viewport's) update the thumbs. */
const ScrollAreaContent = /* @__PURE__ */ React.forwardRef(function ScrollAreaContent(componentProps, forwardedRef) {
	const { render, className, style, ...elementProps } = componentProps;
	const wrapperRef = React.useRef(null);
	const viewport = React.useContext(ViewportContext);
	const { viewportState } = useScrollAreaContext();
	const computeThumbPosition = viewport?.computeThumbPosition;
	useIsoLayoutEffect(() => {
		if (typeof ResizeObserver === "undefined" || !computeThumbPosition) return void 0;
		let initialised = false;
		const observer = new ResizeObserver(() => {
			if (!initialised) {
				initialised = true;
				return;
			}
			computeThumbPosition();
		});
		if (wrapperRef.current) observer.observe(wrapperRef.current);
		return () => observer.disconnect();
	}, [computeThumbPosition]);
	return useRenderElement("div", {
		render,
		className,
		style
	}, {
		state: viewportState,
		ref: [forwardedRef, wrapperRef],
		props: [{
			role: "presentation",
			style: { minWidth: "fit-content" }
		}, elementProps],
		stateAttributesMapping: scrollAreaAttributes
	});
});
if (process.env.NODE_ENV !== "production") ScrollAreaContent.displayName = "ScrollAreaContent";
/** A track along one edge. Mounted only while its axis overflows, unless `keepMounted`. */
const ScrollAreaScrollbar = /* @__PURE__ */ React.forwardRef(function ScrollAreaScrollbar(componentProps, forwardedRef) {
	const { render, className, orientation = "vertical", keepMounted = false, style, ...elementProps } = componentProps;
	const { hovering, scrollingX, scrollingY, hiddenState, overflowEdges, scrollbarYRef, scrollbarXRef, viewportRef, thumbYRef, thumbXRef, handlePointerDown, handlePointerUp, rootId, thumbSize, hasMeasuredScrollbar } = useScrollAreaContext();
	const direction = useDirection();
	const state = {
		hovering,
		scrolling: orientation === "horizontal" ? scrollingX : scrollingY,
		orientation,
		hasOverflowX: !hiddenState.x,
		hasOverflowY: !hiddenState.y,
		overflowXStart: overflowEdges.xStart,
		overflowXEnd: overflowEdges.xEnd,
		overflowYStart: overflowEdges.yStart,
		overflowYEnd: overflowEdges.yEnd,
		cornerHidden: hiddenState.corner
	};
	const hideTrackUntilMeasured = !hasMeasuredScrollbar && !keepMounted;
	const hidden = orientation === "vertical" ? hiddenState.y : hiddenState.x;
	const mounted = keepMounted || !hidden;
	React.useEffect(() => {
		const viewport = viewportRef.current;
		const scrollbar = orientation === "vertical" ? scrollbarYRef.current : scrollbarXRef.current;
		if (!scrollbar) return void 0;
		const onWheel = (event) => {
			if (!viewport || event.ctrlKey) return;
			event.preventDefault();
			if (orientation === "vertical") {
				if (viewport.scrollTop === 0 && event.deltaY < 0) return;
				if (viewport.scrollTop === viewport.scrollHeight - viewport.clientHeight && event.deltaY > 0) return;
				viewport.scrollTop += event.deltaY;
			} else {
				if (viewport.scrollLeft === 0 && event.deltaX < 0) return;
				if (viewport.scrollLeft === viewport.scrollWidth - viewport.clientWidth && event.deltaX > 0) return;
				viewport.scrollLeft += event.deltaX;
			}
		};
		scrollbar.addEventListener("wheel", onWheel, { passive: false });
		return () => scrollbar.removeEventListener("wheel", onWheel);
	}, [
		mounted,
		orientation,
		scrollbarXRef,
		scrollbarYRef,
		viewportRef
	]);
	const onPointerDown = (event) => {
		if (event.button !== 0) return;
		const target = event.target instanceof Node ? event.target : null;
		const thumb = orientation === "vertical" ? thumbYRef.current : thumbXRef.current;
		if (thumb && target && thumb.contains(target)) return;
		const viewport = viewportRef.current;
		if (!viewport) return;
		if (orientation === "vertical" && thumbYRef.current && scrollbarYRef.current) {
			const thumbElement = thumbYRef.current;
			const track = scrollbarYRef.current;
			const trackPadding = axisOffset(track, "padding", "y");
			const thumbMargin = axisOffset(thumbElement, "margin", "y");
			viewport.scrollTop = scrollOffsetFromTrackPress({
				pointer: event.clientY - track.getBoundingClientRect().top,
				thumb: thumbElement.offsetHeight,
				trackPadding,
				thumbMargin,
				maxTravel: maxThumbTravel(track.offsetHeight, thumbElement.offsetHeight, trackPadding, thumbMargin),
				content: viewport.scrollHeight,
				viewport: viewport.clientHeight,
				rtl: false,
				negativeOffsets: false
			});
		}
		if (orientation === "horizontal" && thumbXRef.current && scrollbarXRef.current) {
			const thumbElement = thumbXRef.current;
			const track = scrollbarXRef.current;
			const trackPadding = axisOffset(track, "padding", "x");
			const thumbMargin = axisOffset(thumbElement, "margin", "x");
			viewport.scrollLeft = scrollOffsetFromTrackPress({
				pointer: event.clientX - track.getBoundingClientRect().left,
				thumb: thumbElement.offsetWidth,
				trackPadding,
				thumbMargin,
				maxTravel: maxThumbTravel(track.offsetWidth, thumbElement.offsetWidth, trackPadding, thumbMargin),
				content: viewport.scrollWidth,
				viewport: viewport.clientWidth,
				rtl: direction === "rtl",
				negativeOffsets: viewport.scrollLeft <= 0
			});
		}
		handlePointerDown(event);
	};
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state,
		ref: [forwardedRef, orientation === "vertical" ? scrollbarYRef : scrollbarXRef],
		props: [{
			...rootId ? { "data-id": `${rootId}-scrollbar` } : {},
			onPointerDown,
			onPointerUp: handlePointerUp,
			style: {
				position: "absolute",
				touchAction: "none",
				WebkitUserSelect: "none",
				userSelect: "none",
				visibility: hideTrackUntilMeasured ? "hidden" : void 0,
				...orientation === "vertical" && {
					top: 0,
					bottom: "var(--scroll-area-corner-height)",
					insetInlineEnd: 0,
					"--scroll-area-thumb-height": `${thumbSize.height}px`
				},
				...orientation === "horizontal" && {
					insetInlineStart: 0,
					insetInlineEnd: "var(--scroll-area-corner-width)",
					bottom: 0,
					"--scroll-area-thumb-width": `${thumbSize.width}px`
				}
			}
		}, elementProps],
		stateAttributesMapping: scrollAreaAttributes
	});
	const context = React.useMemo(() => ({ orientation }), [orientation]);
	if (!mounted) return null;
	return /* @__PURE__ */ jsx(ScrollbarContext.Provider, {
		value: context,
		children: element
	});
});
if (process.env.NODE_ENV !== "production") ScrollAreaScrollbar.displayName = "ScrollAreaScrollbar";
/** The draggable handle inside a scrollbar. */
const ScrollAreaThumb = /* @__PURE__ */ React.forwardRef(function ScrollAreaThumb(componentProps, forwardedRef) {
	const { render, className, style, ...elementProps } = componentProps;
	const { thumbYRef, thumbXRef, handlePointerDown, handlePointerMove, handlePointerUp, setScrollingX, setScrollingY, hasMeasuredScrollbar } = useScrollAreaContext();
	const scrollbar = React.useContext(ScrollbarContext);
	if (!scrollbar) throw new Error("kitora: <ScrollArea.Thumb> must be placed within <ScrollArea.Scrollbar>.");
	const { orientation } = scrollbar;
	return useRenderElement("div", {
		render,
		className,
		style
	}, {
		state: { orientation },
		ref: [forwardedRef, orientation === "vertical" ? thumbYRef : thumbXRef],
		props: [{
			onPointerDown: handlePointerDown,
			onPointerMove: handlePointerMove,
			onPointerUp(event) {
				if (orientation === "vertical") setScrollingY(false);
				if (orientation === "horizontal") setScrollingX(false);
				handlePointerUp(event);
			},
			style: {
				visibility: hasMeasuredScrollbar ? void 0 : "hidden",
				...orientation === "vertical" && { height: "var(--scroll-area-thumb-height)" },
				...orientation === "horizontal" && { width: "var(--scroll-area-thumb-width)" }
			}
		}, elementProps]
	});
});
if (process.env.NODE_ENV !== "production") ScrollAreaThumb.displayName = "ScrollAreaThumb";
/** The square where a vertical and a horizontal scrollbar meet; rendered only while both overflow. */
const ScrollAreaCorner = /* @__PURE__ */ React.forwardRef(function ScrollAreaCorner(componentProps, forwardedRef) {
	const { render, className, style, ...elementProps } = componentProps;
	const { cornerRef, cornerSize, hiddenState } = useScrollAreaContext();
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		state: {},
		ref: [forwardedRef, cornerRef],
		props: [{ style: {
			position: "absolute",
			bottom: 0,
			insetInlineEnd: 0,
			width: cornerSize.width,
			height: cornerSize.height
		} }, elementProps]
	});
	return hiddenState.corner ? null : element;
});
if (process.env.NODE_ENV !== "production") ScrollAreaCorner.displayName = "ScrollAreaCorner";
//#endregion
export { ScrollAreaContent, ScrollAreaCorner, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport };
