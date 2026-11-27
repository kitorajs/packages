"use client";
import { centeredAnchor } from "../core/spotlight.js";
import { viewportSize } from "../dom/target.js";
import { TOUR_CARD_ATTRIBUTE } from "../react/tour.js";
import { resolveMessages } from "./messages.js";
import { TourContext, useTourContext } from "./context.js";
import { TourSpotlight } from "./spotlight.js";
import { useMemo, useRef } from "react";
import { Popover, virtualAnchor } from "@kitora/overlay";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { X } from "lucide-react";
import { Progress } from "@kitora/ui/progress";
//#region src/ui/tour.tsx
/** The root of a composed tour: hands the controller and messages to every `Tour.*` part inside it. */
function Root({ tour, messages, children }) {
	const value = useMemo(() => ({
		tour,
		messages: resolveMessages(messages)
	}), [tour, messages]);
	return /* @__PURE__ */ jsx(TourContext, {
		value,
		children
	});
}
/** The dimmed page with a hole over the current step's target; takes the step's padding and lets clicks through on interactive steps. */
function Spotlight(props) {
	const { tour } = useTourContext();
	const step = tour.step;
	if (!step) return null;
	return /* @__PURE__ */ jsx(TourSpotlight, {
		...props,
		target: tour.target,
		padding: step.padding ?? 6,
		interactive: step.interactive === true || step.advanceOn === "target-click"
	});
}
/** The overlay-kit popover that holds the card, anchored to the current target (or centred) and open while the tour runs. */
function TourPopover({ children, className, sideOffset = 12 }) {
	const { tour, messages } = useTourContext();
	const latest = useRef(tour);
	latest.current = tour;
	const anchor = useMemo(() => () => latest.current.target ?? virtualAnchor.fromRect(() => toDomRect(centeredAnchor(viewportSize()))), []);
	const step = tour.step;
	const centred = tour.target === null;
	const side = centred ? "bottom" : step?.side ?? "bottom";
	const align = centred ? "center" : step?.align ?? "center";
	return /* @__PURE__ */ jsx(Popover, {
		name: messages.tourName,
		anchor,
		open: tour.running,
		onOpenChange: () => void 0,
		side,
		align,
		sideOffset: centred ? 0 : sideOffset,
		whenAnchorHidden: "keep",
		dismiss: {
			escape: false,
			outside: false
		},
		className: cn("w-80 gap-0 rounded-lg p-0 shadow-lg", className),
		children
	});
}
function toDomRect(r) {
	return new DOMRect(r.x, r.y, r.width, r.height);
}
/** The card inside `Tour.Popover`; marks keys pressed inside it as the tour's and hides itself while the target is being looked for. */
function Card({ className, children, ...props }) {
	const { tour } = useTourContext();
	return /* @__PURE__ */ jsx("div", {
		[TOUR_CARD_ATTRIBUTE]: "",
		"data-step": tour.step?.id,
		"data-pending": tour.targetStatus === "pending" ? "" : void 0,
		className: cn("flex flex-col gap-2 p-3 text-[13px] transition-opacity duration-150 data-pending:opacity-0", className),
		...props,
		children
	});
}
/** The card's top row, holding `Tour.Title` and `Tour.Close`. */
function Header({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-start gap-2", className),
		...props
	});
}
/** The step's heading; shows the current step's `title` unless given children. */
function Title({ className, children, ...props }) {
	const { tour } = useTourContext();
	return /* @__PURE__ */ jsx("h2", {
		className: cn("min-w-0 flex-1 text-[13px] leading-5 font-semibold", className),
		...props,
		children: children ?? tour.step?.title
	});
}
/** The step's text; shows the current step's `body` unless given children, and renders nothing when there is none. */
function Body({ className, children, ...props }) {
	const { tour } = useTourContext();
	const content = children ?? tour.step?.body;
	if (content === void 0 || content === null) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("leading-5 text-muted-foreground", className),
		...props,
		children: content
	});
}
/** `text` = "2 of 5"; `dots` = one dot per step (clickable); `bar` = a thin progress bar. */
const TOUR_PROGRESS_VARIANTS = [
	"text",
	"dots",
	"bar"
];
/** Where the user is in the tour, as text, dots or a bar; counts only the steps that apply. */
function Progress$1({ variant = "text", navigable = true, className }) {
	const { tour, messages } = useTourContext();
	const { current, total } = tour.progress;
	if (variant === "bar") return /* @__PURE__ */ jsx(Progress, {
		value: current,
		max: Math.max(total, 1),
		"aria-label": messages.progress(current, total),
		className: cn("w-full gap-0", className),
		"data-tour-progress": "bar"
	});
	if (variant === "dots") {
		const applicable = tour.applicable.flatMap((i) => {
			const s = tour.steps[i];
			return s ? [{
				s,
				i
			}] : [];
		});
		return /* @__PURE__ */ jsx("div", {
			className: cn("flex items-center gap-1", className),
			role: "group",
			"aria-label": messages.progress(current, total),
			children: applicable.map(({ s, i }, n) => {
				const dot = cn("size-1.5 rounded-full bg-muted-foreground/30 transition-[width,background]", navigable && "hover:bg-muted-foreground/60", i === tour.state.index && "w-3.5 bg-primary hover:bg-primary");
				return navigable ? /* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": messages.progress(n + 1, total),
					"aria-current": i === tour.state.index ? "step" : void 0,
					"data-current": i === tour.state.index ? "" : void 0,
					onClick: () => tour.goTo(s.id),
					className: dot
				}, s.id) : /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					"data-current": i === tour.state.index ? "" : void 0,
					className: dot
				}, s.id);
			})
		});
	}
	return /* @__PURE__ */ jsx("span", {
		className: cn("text-[12px] text-muted-foreground tabular-nums", className),
		children: messages.progress(current, total)
	});
}
/** The card's bottom row, holding the progress and the buttons. */
function Footer({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-center gap-1.5 pt-1", className),
		...props
	});
}
/** The Back button; hidden on the first step. */
function Back({ children, ...props }) {
	const { tour, messages } = useTourContext();
	if (tour.progress.isFirst) return null;
	return /* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: "ghost",
		onClick: tour.back,
		"data-tour-action": "back",
		...props,
		children: children ?? messages.back
	});
}
/** Hidden on a step that advances by a click on its target (the card says what to press), unless `always`. */
function Next({ children, always = false, ...props }) {
	const { tour, messages } = useTourContext();
	const last = tour.progress.isLast;
	if (!always && tour.step?.advanceOn === "target-click") return null;
	return /* @__PURE__ */ jsx(Button, {
		size: "sm",
		autoFocus: true,
		onClick: last ? tour.complete : tour.next,
		"data-tour-action": last ? "done" : "next",
		...props,
		children: children ?? (last ? messages.done : messages.next)
	});
}
/** The Skip button, which ends the tour early; hidden on the last step. */
function Skip({ children, className, ...props }) {
	const { tour, messages } = useTourContext();
	if (tour.progress.isLast) return null;
	return /* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: "ghost",
		onClick: tour.skip,
		"data-tour-action": "skip",
		className: cn("text-muted-foreground", className),
		...props,
		children: children ?? messages.skip
	});
}
/** The × button in the header, which skips the tour. */
function Close({ className, ...props }) {
	const { tour, messages } = useTourContext();
	return /* @__PURE__ */ jsx(Button, {
		size: "icon-xs",
		variant: "ghost",
		"aria-label": messages.close,
		onClick: tour.skip,
		"data-tour-action": "close",
		className: cn("-mt-0.5 -me-1 text-muted-foreground", className),
		...props,
		children: /* @__PURE__ */ jsx(X, {})
	});
}
/** The tour's parts; every preset in this kit is built from these. */
const Tour = {
	Root,
	Spotlight,
	Popover: TourPopover,
	Card,
	Header,
	Title,
	Body,
	Progress: Progress$1,
	Footer,
	Back,
	Next,
	Skip,
	Close
};
/**
* The ready-made tour: spotlight + popover card with title, body, progress, Back / Next / Skip and ×.
* Built only from the public `Tour.*` parts; the gallery's "Compose your own" example is this tree.
*/
function ProductTour({ tour, spotlight = true, progress = "dots", messages, renderCard, media, className, classNames: cx }) {
	if (!tour.running) return null;
	return /* @__PURE__ */ jsxs(Tour.Root, {
		tour,
		messages,
		children: [spotlight ? /* @__PURE__ */ jsx(Tour.Spotlight, { className: cx?.spotlight }) : null, /* @__PURE__ */ jsxs(Tour.Popover, {
			className: cn(className, cx?.popover),
			children: [media?.(tour), /* @__PURE__ */ jsx(Tour.Card, {
				className: cx?.card,
				children: renderCard ? renderCard(tour) : /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsxs(Tour.Header, {
						className: cx?.header,
						children: [/* @__PURE__ */ jsx(Tour.Title, { className: cx?.title }), /* @__PURE__ */ jsx(Tour.Close, { className: cx?.close })]
					}),
					/* @__PURE__ */ jsx(Tour.Body, { className: cx?.body }),
					/* @__PURE__ */ jsxs(Tour.Footer, {
						className: cx?.footer,
						children: [
							/* @__PURE__ */ jsx(Tour.Progress, {
								variant: progress,
								className: cx?.progress
							}),
							/* @__PURE__ */ jsx("span", { className: "flex-1" }),
							tour.progress.isFirst ? /* @__PURE__ */ jsx(Tour.Skip, { className: cx?.skip }) : /* @__PURE__ */ jsx(Tour.Back, { className: cx?.back }),
							/* @__PURE__ */ jsx(Tour.Next, { className: cx?.next })
						]
					})
				] })
			})]
		})]
	});
}
//#endregion
export { ProductTour, TOUR_PROGRESS_VARIANTS, Tour };
