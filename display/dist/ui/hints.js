import { jsx, jsxs } from "react/jsx-runtime";
import { Info } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@kitora/ui/tooltip";
import { Kbd } from "@kitora/keyboard";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kitora/ui/hover-card";
//#region src/ui/hints.tsx
/** A tooltip around any focusable element, with an optional keyboard shortcut after the text. */
function Hint({ children, content, shortcut, side = "top", delay = 400 }) {
	return /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
		delay,
		render: children
	}), /* @__PURE__ */ jsx(TooltipContent, {
		side,
		children: /* @__PURE__ */ jsxs("span", {
			className: "inline-flex items-center gap-2",
			children: [content, shortcut ? /* @__PURE__ */ jsx(Kbd, {
				binding: shortcut,
				className: "[&_span]:border-background/25 [&_span]:bg-background/15 [&_span]:text-background"
			}) : null]
		})
	})] });
}
/** A focusable (i) with a tooltip, for explaining a term or a metric. */
function InfoHint({ content, label = "More info", side = "top", className }) {
	return /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
		delay: 150,
		render: /* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-label": label,
			className: cn("inline-flex size-4 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring", className)
		}),
		children: /* @__PURE__ */ jsx(Info, {
			className: "size-3.5",
			"aria-hidden": true
		})
	}), /* @__PURE__ */ jsx(TooltipContent, {
		side,
		children: /* @__PURE__ */ jsx("span", {
			className: "block max-w-64",
			children: content
		})
	})] });
}
/** A hover card for a rich preview (a person, a link); opens on hover and on keyboard focus after a delay. */
function PreviewCard({ children, content, side = "bottom", width = 288, delay = 500 }) {
	return /* @__PURE__ */ jsxs(HoverCard, { children: [/* @__PURE__ */ jsx(HoverCardTrigger, {
		delay,
		render: children
	}), /* @__PURE__ */ jsx(HoverCardContent, {
		side,
		className: "p-3 text-[13px]",
		style: { width },
		children: content
	})] });
}
//#endregion
export { Hint, InfoHint, Kbd, PreviewCard };
