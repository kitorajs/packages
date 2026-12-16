"use client";
import { cn } from "./utils.js";
import { TruncatedText } from "./truncate.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import "react";
import { jsx } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/typography.tsx
/** The heading classes by `size`, for a host that styles its own element as a heading. */
const headingVariants = /* @__PURE__ */ cva("font-[var(--font-sans)] font-semibold text-foreground text-balance", { variants: { 
/** The visual size, `4xl` (36px) down to `sm` (14px). */
size: {
	"4xl": "text-4xl leading-[1.1] tracking-[-0.025em]",
	"3xl": "text-3xl leading-[1.15] tracking-[-0.02em]",
	"2xl": "text-2xl leading-tight tracking-[-0.015em]",
	xl: "text-xl leading-snug tracking-[-0.01em]",
	lg: "text-lg leading-snug tracking-[-0.005em]",
	md: "text-base leading-normal",
	sm: "text-sm leading-normal"
} } });
const DEFAULT_HEADING_SIZE = {
	1: "3xl",
	2: "2xl",
	3: "xl",
	4: "lg",
	5: "md",
	6: "sm"
};
/**
* A section heading. `level` (default 2) renders `<h1>`…`<h6>`; `size` sets the look independently of it (default
* follows the level). `render` replaces the element and keeps the classes.
*/
function Heading({ level = 2, size, className, render, ...props }) {
	const resolved = size ?? DEFAULT_HEADING_SIZE[level];
	return useRender({
		defaultTagName: `h${level}`,
		props: mergeProps({ className: cn(headingVariants({ size: resolved }), className) }, props),
		render,
		state: {
			slot: "heading",
			level: String(level),
			size: resolved
		}
	});
}
/** The body-text classes by `size`, `tone` and `weight`, for a host that styles its own element as text. */
const textVariants = /* @__PURE__ */ cva("font-[var(--font-sans)]", {
	variants: {
		/** The text size: `xs` 12px, `sm` 13px, `md` 14px, `lg` 16px. @default "sm" */
		size: {
			xs: "text-xs leading-[1.45]",
			sm: "text-[13px] leading-[1.5]",
			md: "text-sm leading-[1.55]",
			lg: "text-base leading-[1.6]"
		},
		/** The colour: `foreground`, `muted` or `destructive`. Left out, the text inherits the colour around it (a coloured alert, a link). */
		tone: {
			foreground: "text-foreground",
			muted: "text-muted-foreground",
			destructive: "text-destructive"
		},
		/** The font weight: `normal`, `medium` or `semibold`. Left out, it inherits. */
		weight: {
			normal: "font-normal",
			medium: "font-medium",
			semibold: "font-semibold"
		}
	},
	defaultVariants: { size: "sm" }
});
/** The classes that clamp a block to N lines; the count itself rides in `-webkit-line-clamp` (a style), so any N works. */
const LINE_CLAMP_CLASS = "overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical]";
/**
* Body text: a `<p>` by default. `size` (`xs` 12px, `sm` 13px default, `md` 14px, `lg` 16px), `tone` (`foreground`,
* `muted`, `destructive`; none inherits the colour around it), `weight`, `truncate` (one line with an ellipsis) and
* `lineClamp` (N lines, then an ellipsis). `render` swaps the element (`render={<span />}` for inline text). A `truncate`
* text is a `TruncatedText`: while it is cut, Kitora's tooltip shows the whole text on hover and keyboard focus.
*/
function Text({ size, tone, weight, truncate = false, lineClamp, className, style, render, ...props }) {
	const clamp = lineClamp !== void 0 && lineClamp > 0 ? Math.floor(lineClamp) : void 0;
	const cut = truncate && clamp === void 0;
	const element = useRender({
		defaultTagName: "p",
		props: mergeProps({
			className: cn(textVariants({
				size,
				tone,
				weight
			}), clamp ? LINE_CLAMP_CLASS : void 0, className),
			style: clamp ? {
				WebkitLineClamp: clamp,
				...style
			} : style
		}, props),
		render,
		state: {
			slot: "text",
			size: size ?? "sm",
			tone: tone ?? void 0,
			truncate: cut || void 0,
			clamp
		}
	});
	if (!cut) return element;
	const drawn = element;
	return /* @__PURE__ */ jsx(TruncatedText, {
		render: drawn,
		children: drawn.props.children
	});
}
/** A quotation: a `<blockquote>` with a start-edge rule (mirrors in right-to-left text). Put the source in `cite` and a `<footer>` inside. */
function Blockquote({ className, render, ...props }) {
	return useRender({
		defaultTagName: "blockquote",
		props: mergeProps({ className: cn("border-s-2 border-border-strong ps-4 text-sm leading-[1.6] text-foreground/85 italic [&_footer]:mt-2 [&_footer]:text-[13px] [&_footer]:text-muted-foreground [&_footer]:not-italic", className) }, props),
		render,
		state: { slot: "blockquote" }
	});
}
const MARKER_CLASS = {
	disc: "list-disc",
	circle: "list-[circle]",
	square: "list-[square]",
	decimal: "list-decimal",
	"lower-alpha": "list-[lower-alpha]",
	"upper-alpha": "list-[upper-alpha]",
	"lower-roman": "list-[lower-roman]",
	"upper-roman": "list-[upper-roman]",
	none: "list-none"
};
/**
* A list: `<ul>`, or `<ol>` with `ordered`. `marker` sets the bullet or numbering (default `disc`, `decimal` when
* ordered; `none` drops it and the indent). `spacing` sets the gap between items. The markers sit in the start
* padding, so they move to the right in right-to-left text.
*/
function List({ ordered = false, marker, spacing = "sm", className, render, ...props }) {
	const resolved = marker ?? (ordered ? "decimal" : "disc");
	return useRender({
		defaultTagName: ordered ? "ol" : "ul",
		props: mergeProps({ className: cn("text-sm leading-[1.6] marker:text-muted-foreground", MARKER_CLASS[resolved], resolved === "none" ? "ps-0" : "ps-5", spacing === "sm" && "space-y-1", spacing === "md" && "space-y-2", className) }, props),
		render,
		state: {
			slot: "list",
			marker: resolved
		}
	});
}
/** One item of a `List`: an `<li>`. */
function ListItem({ className, render, ...props }) {
	return useRender({
		defaultTagName: "li",
		props: mergeProps({ className: cn("ps-1", className) }, props),
		render,
		state: { slot: "list-item" }
	});
}
//#endregion
export { Blockquote, Heading, List, ListItem, Text, headingVariants, textVariants };
