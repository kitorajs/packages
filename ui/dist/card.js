"use client";
import { cn } from "./utils.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
import { isChildPress } from "@kitora/primitives/dom";
//#region src/card.tsx
/**
* Opt-in surfaces; `default` adds nothing, so today's card is untouched. `elevated` lifts the card with a soft
* shadow (the `--dk-card-elevated-shadow` slot value when a language sets one); `ghost` drops fill, edge and shadow
* (a card that only groups its parts).
*/
const CARD_VARIANT_CLASS = {
	default: "",
	elevated: "shadow-[shadow:var(--dk-card-elevated-shadow,0_1px_2px_0_rgb(0_0_0/0.05),0_4px_12px_-2px_rgb(0_0_0/0.08))]",
	ghost: "bg-transparent shadow-none ring-0"
};
/**
* A card that is a link or a button (`render={<a href=… />}`, `render={<button type="button" />}`, or `interactive`):
* a pointer cursor, a stronger edge on hover and the focus ring on keyboard focus. Only under `data-interactive`.
*/
const CARD_INTERACTIVE_CLASS = "data-interactive:cursor-pointer data-interactive:text-start data-interactive:outline-none data-interactive:transition-[box-shadow,background-color] data-interactive:hover:ring-[color:var(--dk-card-edge-hover,color-mix(in_oklab,var(--foreground)_20%,transparent))] data-interactive:focus-visible:ring-2 data-interactive:focus-visible:ring-ring motion-reduce:data-interactive:transition-none";
/** True when the rendered element is itself a control (a link or a button), so the card styles as one. */
function rendersControl(render) {
	return React.isValidElement(render) && (render.type === "a" || render.type === "button");
}
/** A bordered surface for grouped content, with header, content and footer parts; renders a `div`, or a link or button through `render`. */
function Card({ className, size = "default", variant = "default", interactive, render, onClick, ...props }) {
	const isInteractive = interactive ?? rendersControl(render);
	const press = isInteractive && onClick ? (event) => isChildPress(event) ? void 0 : onClick(event) : onClick;
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({
			"data-slot": "card",
			"data-size": size,
			...variant !== "default" ? { "data-variant": variant } : null,
			...isInteractive ? { "data-interactive": "" } : null,
			className: cn("group/card flex flex-col gap-4 overflow-hidden rounded-[var(--dk-card-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-card-bg,var(--card))] py-4 text-sm text-card-foreground shadow-[shadow:var(--dk-card-shadow,0_0_#0000)] ring-1 ring-[color:var(--dk-card-edge,color-mix(in_oklab,var(--foreground)_10%,transparent))] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:gap-3 data-[size=sm]:py-3 data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-[var(--dk-card-radius,calc(var(--radius)*1.25))] *:[img:last-child]:rounded-b-[var(--dk-card-radius,calc(var(--radius)*1.25))]", CARD_VARIANT_CLASS[variant], isInteractive && CARD_INTERACTIVE_CLASS, className),
			...press ? { onClick: press } : null
		}, props)
	});
}
/** The card's top: title and description, with a `CardAction` in the end column when there is one. */
function CardHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-header",
		className: cn("group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-[var(--dk-card-radius,calc(var(--radius)*1.25))] px-4 group-data-[size=sm]/card:px-3 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-4 group-data-[size=sm]/card:[.border-b]:pb-3", className),
		...props
	});
}
/** The card's title; a `<div>` by default, `render={<h3 />}` (or any level) gives it heading semantics. */
function CardTitle({ className, render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({
			"data-slot": "card-title",
			className: cn("col-start-1 font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm", className)
		}, props)
	});
}
/** The card's muted supporting text, under the title. */
function CardDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-description",
		className: cn("col-start-1 text-sm text-muted-foreground", className),
		...props
	});
}
/** A control in the card header's top end corner, beside the title and description. */
function CardAction({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-action",
		className: cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end @max-sm/card-header:col-span-2 @max-sm/card-header:col-start-1 @max-sm/card-header:row-span-1 @max-sm/card-header:row-start-auto @max-sm/card-header:justify-self-start", className),
		...props
	});
}
/** The card's body, padded to line up with the header. */
function CardContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-content",
		className: cn("px-4 group-data-[size=sm]/card:px-3", className),
		...props
	});
}
/** The tinted band at the bottom of the card, above a rule. */
function CardFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-footer",
		className: cn("flex items-center rounded-b-[var(--dk-card-radius,calc(var(--radius)*1.25))] border-t-[length:var(--dk-card-footer-rule,1px)] bg-[color:var(--dk-card-footer-bg,color-mix(in_oklab,var(--muted)_50%,transparent))] p-4 group-data-[size=sm]/card:p-3", className),
		...props
	});
}
//#endregion
export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
