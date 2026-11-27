"use client";
import { cn } from "./utils.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/hero.tsx
/** The small line above the title (a `KickerChip`, a label). */
function HeroKicker({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "hero-kicker",
		className: cn("mb-7", className),
		...props
	});
}
/** The headline; an `<h1>` unless `render` gives another element (`render={<h2 />}`). */
function HeroTitle({ className, render, ...props }) {
	return useRender({
		defaultTagName: "h1",
		render,
		props: mergeProps({
			"data-slot": "hero-title",
			className: cn("max-w-4xl text-balance text-4xl font-semibold tracking-tighter sm:text-5xl md:text-6xl", className)
		}, props)
	});
}
/** The subhead under the title. */
function HeroDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		"data-slot": "hero-description",
		className: cn("mt-5 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground", className),
		...props
	});
}
/** The calls to action, centred or at the start with the hero. */
function HeroActions({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "hero-actions",
		className: cn("mt-10 flex flex-wrap items-center justify-center gap-3 group-data-[align=start]/hero:justify-start", className),
		...props
	});
}
/**
* Centered hero — kicker chip + huge headline + subhead + dual CTA.
* Drop into a dark or light background. Composes with bg-grid + mask-radial.
* A preset over the parts above; children replace the four content props.
*/
function Hero({ kicker, title, subtitle, actions, titleAs, align = "center", media, className, children, ...props }) {
	const body = /* @__PURE__ */ jsxs(Fragment, { children: [
		kicker ? /* @__PURE__ */ jsx(HeroKicker, { children: kicker }) : null,
		title != null ? /* @__PURE__ */ jsx(HeroTitle, {
			render: titleAs && titleAs !== "h1" ? React.createElement(titleAs) : void 0,
			children: title
		}) : null,
		subtitle ? /* @__PURE__ */ jsx(HeroDescription, { children: subtitle }) : null,
		actions ? /* @__PURE__ */ jsx(HeroActions, { children: actions }) : null,
		children
	] });
	return /* @__PURE__ */ jsx("section", {
		"data-slot": "hero",
		...align !== "center" ? { "data-align": align } : null,
		className: cn("group/hero relative mx-auto flex max-w-5xl flex-col items-center px-6 pb-20 pt-16 text-center", align === "start" && "items-start text-start", media != null && "grid items-center gap-10 md:grid-cols-2", className),
		...props,
		children: media != null ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
			"data-slot": "hero-body",
			className: cn("flex flex-col", align === "start" ? "items-start" : "items-center"),
			children: body
		}), /* @__PURE__ */ jsx("div", {
			"data-slot": "hero-media",
			className: "min-w-0",
			children: media
		})] }) : body
	});
}
/**
* Pulsing-dot pill for kicker — version chips, status announcements.
*/
function KickerChip({ children, href, className }) {
	const inner = /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("span", {
		className: "relative flex size-1.5",
		children: [/* @__PURE__ */ jsx("span", { className: "absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70 motion-reduce:hidden" }), /* @__PURE__ */ jsx("span", { className: "relative inline-flex size-1.5 rounded-full bg-primary" })]
	}), children] });
	const cl = cn("inline-flex items-center gap-2 rounded-full border border-border-strong bg-card/50 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm transition-colors", href && "hover:border-primary/40 hover:text-foreground", className);
	return href ? /* @__PURE__ */ jsx("a", {
		href,
		className: cl,
		children: inner
	}) : /* @__PURE__ */ jsx("span", {
		className: cl,
		children: inner
	});
}
/**
* Background dot grid with radial mask. Sit absolutely behind hero content.
*   <Hero className="...">
*     ...
*   </Hero>
*   <BackgroundGrid />
*/
function BackgroundGrid({ className }) {
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		className: cn("pointer-events-none absolute inset-0 bg-grid mask-radial opacity-60", className)
	});
}
//#endregion
export { BackgroundGrid, Hero, HeroActions, HeroDescription, HeroKicker, HeroTitle, KickerChip };
