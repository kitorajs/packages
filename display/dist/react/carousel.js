"use client";
import { pageCount, stepPage } from "../core/carousel.js";
import { isRtl, prefersReducedMotion } from "../dom/motion.js";
import { scrollTrackToPage, trackPage } from "../dom/carousel.js";
import { useControllableState } from "./controllable.js";
import { useCallback, useEffect, useRef, useState } from "react";
import { listMove } from "@kitora/keyboard/roving";
//#region src/react/carousel.ts
/** Most slides a page may show; more would make each slide too narrow to read. */
const MAX_PER_VIEW = 6;
/** The carousel's behaviour without markup: the page read from the scroll-snap track, stepping, arrow keys on the track and autoplay that pauses on hover, focus and reduced motion. Use it to draw a carousel of your own. */
function useCarousel({ slideCount, perView = 1, gap = 12, loop = false, autoplay, page: pageProp, defaultPage = 0, onPageChange, playing: playingProp, defaultPlaying, onPlayingChange }) {
	const view = Math.min(Math.max(Math.floor(perView), 1), 6);
	const pages = pageCount(slideCount, view);
	const trackRef = useRef(null);
	const [page, setPage] = useControllableState({
		value: pageProp,
		defaultValue: defaultPage,
		onChange: onPageChange
	});
	const [playing, setPlaying] = useControllableState({
		value: playingProp,
		defaultValue: defaultPlaying ?? autoplay !== void 0,
		onChange: onPlayingChange
	});
	const [paused, setPaused] = useState(false);
	/** The last page the track reported, so a controlled parent echoing it does not re-scroll mid-swipe. */
	const reported = useRef(page);
	const goTo = useCallback((target) => {
		const track = trackRef.current;
		if (track) scrollTrackToPage(track, target, view);
	}, [view]);
	const go = useCallback((delta) => goTo(stepPage(page, delta, pages, loop)), [
		goTo,
		page,
		pages,
		loop
	]);
	useEffect(() => {
		const track = trackRef.current;
		if (!track || page === reported.current) return;
		reported.current = page;
		if (trackPage(track, gap, pages) !== page) scrollTrackToPage(track, page, view);
	}, [
		page,
		gap,
		pages,
		view
	]);
	useEffect(() => {
		if (!autoplay || !playing || paused || pages <= 1 || prefersReducedMotion()) return;
		const id = setInterval(() => goTo(stepPage(page, 1, pages, true)), autoplay);
		return () => clearInterval(id);
	}, [
		autoplay,
		playing,
		paused,
		page,
		pages,
		goTo
	]);
	const onScroll = () => {
		const track = trackRef.current;
		if (!track) return;
		const next = trackPage(track, gap, pages);
		if (next === page) return;
		reported.current = next;
		setPage(next);
	};
	const onKeyDown = (event) => {
		if (event.target !== event.currentTarget) return;
		const move = listMove(event, {
			orientation: "horizontal",
			dir: isRtl(event.currentTarget) ? "rtl" : "ltr"
		});
		if (move === "next") go(1);
		else if (move === "prev") go(-1);
		else if (move === "first") goTo(0);
		else if (move === "last") goTo(pages - 1);
		else return;
		event.preventDefault();
	};
	return {
		page,
		pages,
		perView: view,
		gap,
		slideCount,
		canPrev: loop || page > 0,
		canNext: loop || page < pages - 1,
		go,
		goTo,
		autoplay,
		playing,
		setPlaying,
		paused,
		trackRef,
		isVisible: (index) => index >= page * view && index < (page + 1) * view,
		rootProps: {
			onMouseEnter: () => setPaused(true),
			onMouseLeave: () => setPaused(false),
			onFocus: () => setPaused(true),
			onBlur: (event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
			}
		},
		trackProps: {
			onScroll,
			onKeyDown
		}
	};
}
//#endregion
export { MAX_PER_VIEW, useCarousel };
