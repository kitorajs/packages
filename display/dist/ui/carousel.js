"use client";
import { useCarousel } from "../react/carousel.js";
import { Children, createContext, useContext, useEffect, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
//#region src/ui/carousel.tsx
const CarouselContext = /* @__PURE__ */ createContext(null);
/** The state of the nearest `Carousel.Root`; throws outside one. */
function useCarouselContext() {
	const ctx = useContext(CarouselContext);
	if (!ctx) throw new Error("Carousel parts must render inside <Carousel.Root>");
	return ctx;
}
function CarouselRoot({ children, label, slideCount, className, ...options }) {
	const [counted, setSlideCount] = useState(slideCount ?? 0);
	const state = useCarousel({
		...options,
		slideCount: slideCount ?? counted
	});
	return /* @__PURE__ */ jsx(CarouselContext.Provider, {
		value: {
			...state,
			setSlideCount
		},
		children: /* @__PURE__ */ jsx("section", {
			"aria-roledescription": "carousel",
			"aria-label": label,
			className: cn("relative text-[13px]", className),
			...state.rootProps,
			"data-carousel": "",
			"data-page": state.page,
			"data-playing": state.playing ? "" : void 0,
			children
		})
	});
}
/** The positioning box for floating arrows around the track. */
function CarouselViewport({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("relative", className),
		children
	});
}
function CarouselTrack({ children, className, slideClassName }) {
	const { trackRef, trackProps, perView, gap, playing, paused, isVisible, setSlideCount } = useCarouselContext();
	const slides = Children.toArray(children);
	const count = slides.length;
	useEffect(() => setSlideCount(count), [count, setSlideCount]);
	const slideWidth = `calc((100% - ${(perView - 1) * gap}px) / ${perView})`;
	return /* @__PURE__ */ jsx("div", {
		ref: trackRef,
		tabIndex: 0,
		...trackProps,
		"data-carousel-track": "",
		"aria-live": playing && !paused ? "off" : "polite",
		className: cn("flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-lg [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-scrollbar]:hidden", className),
		style: { gap },
		children: slides.map((slide, i) => {
			const visible = isVisible(i);
			return /* @__PURE__ */ jsx("div", {
				role: "group",
				"aria-roledescription": "slide",
				"aria-label": `${i + 1} of ${count}`,
				className: cn("min-w-0 shrink-0", i % perView === 0 ? "snap-start" : void 0, slideClassName),
				style: { width: slideWidth },
				inert: visible ? void 0 : true,
				"data-active": visible ? "" : void 0,
				children: slide
			}, i);
		})
	});
}
function arrow(dir) {
	return function CarouselArrow({ floating = false, className, children }) {
		const { go, canPrev, canNext } = useCarouselContext();
		const button = /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "outline",
			size: "icon-sm",
			"aria-label": dir < 0 ? "Previous slide" : "Next slide",
			disabled: dir < 0 ? !canPrev : !canNext,
			onClick: () => go(dir),
			className: cn("rounded-full bg-background/95 shadow-sm transition-opacity disabled:pointer-events-none disabled:opacity-0", className),
			"data-carousel-arrow": dir < 0 ? "prev" : "next",
			children: children ?? (dir < 0 ? /* @__PURE__ */ jsx(ChevronLeft, {
				className: "size-4 rtl:rotate-180",
				"aria-hidden": true
			}) : /* @__PURE__ */ jsx(ChevronRight, {
				className: "size-4 rtl:rotate-180",
				"aria-hidden": true
			}))
		});
		return floating ? /* @__PURE__ */ jsx("span", {
			className: cn("pointer-events-none absolute inset-y-0 z-10 flex items-center [&>*]:pointer-events-auto", dir < 0 ? "start-2" : "end-2"),
			children: button
		}) : button;
	};
}
const CarouselPrev = arrow(-1);
const CarouselNext = arrow(1);
function CarouselDots({ className }) {
	const { pages, page, goTo } = useCarouselContext();
	if (pages <= 1) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("mt-2 flex items-center justify-center gap-1.5", className),
		role: "group",
		"aria-label": "Choose page",
		children: Array.from({ length: pages }, (_, i) => /* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-label": `Page ${i + 1} of ${pages}`,
			"aria-current": i === page ? "true" : void 0,
			onClick: () => goTo(i),
			className: cn("h-1.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", i === page ? "w-4 bg-foreground" : "w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground/60")
		}, i))
	});
}
/** Play / pause for autoplay; renders nothing without `autoplay`. */
function CarouselPlayToggle({ className }) {
	const { autoplay, playing, setPlaying } = useCarouselContext();
	if (!autoplay) return null;
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "ghost",
		size: "icon-sm",
		onClick: () => setPlaying(!playing),
		"aria-label": playing ? "Pause autoplay" : "Start autoplay",
		className: cn("text-muted-foreground", className),
		children: playing ? /* @__PURE__ */ jsx(Pause, {
			className: "size-3.5",
			"aria-hidden": true
		}) : /* @__PURE__ */ jsx(Play, {
			className: "size-3.5",
			"aria-hidden": true
		})
	});
}
/** Where the `Carousel` preset puts its arrow buttons: `overlay`, `header` or `none`. */
const CAROUSEL_ARROWS = [
	"overlay",
	"header",
	"none"
];
/** The preset: Root › header (title, PlayToggle, Prev/Next) › Viewport (Prev, Track, Next) › Dots. Built only from the public parts. */
function CarouselPreset({ children, arrows = "overlay", dots = true, title, autoplay, className, classNames, ...rootProps }) {
	const arrowClass = classNames?.arrow;
	return /* @__PURE__ */ jsxs(CarouselRoot, {
		...rootProps,
		autoplay,
		slideCount: Children.count(children),
		className: cn(className, classNames?.root),
		children: [
			arrows === "header" || title || autoplay ? /* @__PURE__ */ jsxs("div", {
				className: cn("mb-2 flex items-center gap-2", classNames?.header),
				children: [
					/* @__PURE__ */ jsx("div", {
						className: "min-w-0 flex-1",
						children: title
					}),
					/* @__PURE__ */ jsx(CarouselPlayToggle, {}),
					arrows === "header" ? /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-1",
						children: [/* @__PURE__ */ jsx(CarouselPrev, { className: arrowClass }), /* @__PURE__ */ jsx(CarouselNext, { className: arrowClass })]
					}) : null
				]
			}) : null,
			/* @__PURE__ */ jsxs(CarouselViewport, { children: [
				arrows === "overlay" ? /* @__PURE__ */ jsx(CarouselPrev, {
					floating: true,
					className: arrowClass
				}) : null,
				/* @__PURE__ */ jsx(CarouselTrack, {
					className: classNames?.track,
					slideClassName: classNames?.slide,
					children
				}),
				arrows === "overlay" ? /* @__PURE__ */ jsx(CarouselNext, {
					floating: true,
					className: arrowClass
				}) : null
			] }),
			dots ? /* @__PURE__ */ jsx(CarouselDots, { className: classNames?.dots }) : null
		]
	});
}
/** A scroll-snap carousel of slides (one child per slide) with arrows, page dots and optional autoplay. Compose your own from `Carousel.Root`, `Viewport`, `Track`, `Prev`, `Next`, `Dots` and `PlayToggle`. */
const Carousel = /* @__PURE__ */ Object.assign(CarouselPreset, {
	Root: CarouselRoot,
	Viewport: CarouselViewport,
	Track: CarouselTrack,
	Prev: CarouselPrev,
	Next: CarouselNext,
	Dots: CarouselDots,
	PlayToggle: CarouselPlayToggle
});
//#endregion
export { CAROUSEL_ARROWS, Carousel, useCarouselContext };
