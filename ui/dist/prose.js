"use client";
import { cn } from "./utils.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import { cva } from "class-variance-authority";
//#region src/prose.tsx
/** The class string `Prose` draws, for a host that only takes a class (a ProseMirror root): `proseVariants({ size: "md" })`. */
const proseVariants = /* @__PURE__ */ cva([
	"text-foreground break-words",
	"[&>*:first-child:where(:not(.not-prose,.not-prose_*))]:mt-0",
	"[&_h1:where(:not(.not-prose,.not-prose_*))]:font-semibold [&_h1:where(:not(.not-prose,.not-prose_*))]:tracking-tight",
	"[&_h2:where(:not(.not-prose,.not-prose_*))]:font-semibold [&_h2:where(:not(.not-prose,.not-prose_*))]:tracking-tight",
	"[&_h3:where(:not(.not-prose,.not-prose_*))]:font-semibold",
	"[&_:is(h4,h5,h6):where(:not(.not-prose,.not-prose_*))]:font-semibold [&_:is(h4,h5):where(:not(.not-prose,.not-prose_*))]:text-[1em]",
	"[&_h6:where(:not(.not-prose,.not-prose_*))]:text-[0.85em] [&_h6:where(:not(.not-prose,.not-prose_*))]:tracking-wide [&_h6:where(:not(.not-prose,.not-prose_*))]:text-muted-foreground [&_h6:where(:not(.not-prose,.not-prose_*))]:uppercase",
	"[&_ul:where(:not(.not-prose,.not-prose_*))]:list-disc [&_ul:where(:not(.not-prose,.not-prose_*))]:ps-5 [&_ol:where(:not(.not-prose,.not-prose_*))]:list-decimal [&_ol:where(:not(.not-prose,.not-prose_*))]:ps-5",
	"[&_li:where(:not(.not-prose,.not-prose_*))]:my-0.5 [&_li>p:where(:not(.not-prose,.not-prose_*))]:my-0 [&_li:where(:not(.not-prose,.not-prose_*))::marker]:text-muted-foreground",
	"[&_li:has(>input[type=checkbox]):where(:not(.not-prose,.not-prose_*))]:-ms-5 [&_li:has(>input[type=checkbox]):where(:not(.not-prose,.not-prose_*))]:list-none",
	"[&_li>input[type=checkbox]:where(:not(.not-prose,.not-prose_*))]:me-1.5 [&_li>input[type=checkbox]:where(:not(.not-prose,.not-prose_*))]:size-3.5 [&_li>input[type=checkbox]:where(:not(.not-prose,.not-prose_*))]:align-[-2px] [&_li>input[type=checkbox]:where(:not(.not-prose,.not-prose_*))]:accent-primary",
	"[&_blockquote:where(:not(.not-prose,.not-prose_*))]:border-s-2 [&_blockquote:where(:not(.not-prose,.not-prose_*))]:border-border [&_blockquote:where(:not(.not-prose,.not-prose_*))]:ps-3 [&_blockquote:where(:not(.not-prose,.not-prose_*))]:text-muted-foreground",
	"[&_a:where(:not(.not-prose,.not-prose_*))]:text-primary [&_a:where(:not(.not-prose,.not-prose_*))]:underline [&_a:where(:not(.not-prose,.not-prose_*))]:underline-offset-2 [&_a:where(:not(.not-prose,.not-prose_*))]:decoration-primary/40",
	"[&_:not(pre)>code:where(:not(.not-prose,.not-prose_*))]:rounded [&_:not(pre)>code:where(:not(.not-prose,.not-prose_*))]:bg-muted [&_:not(pre)>code:where(:not(.not-prose,.not-prose_*))]:px-1 [&_:not(pre)>code:where(:not(.not-prose,.not-prose_*))]:py-px [&_:not(pre)>code:where(:not(.not-prose,.not-prose_*))]:font-mono",
	"[&_kbd:where(:not(.not-prose,.not-prose_*))]:rounded [&_kbd:where(:not(.not-prose,.not-prose_*))]:border [&_kbd:where(:not(.not-prose,.not-prose_*))]:border-border [&_kbd:where(:not(.not-prose,.not-prose_*))]:bg-muted [&_kbd:where(:not(.not-prose,.not-prose_*))]:px-1 [&_kbd:where(:not(.not-prose,.not-prose_*))]:font-mono [&_kbd:where(:not(.not-prose,.not-prose_*))]:text-[0.85em] [&_kbd:where(:not(.not-prose,.not-prose_*))]:shadow-[inset_0_-1px_0_var(--border)]",
	"[&_pre:where(:not(.not-prose,.not-prose_*))]:overflow-x-auto [&_pre:where(:not(.not-prose,.not-prose_*))]:rounded-md [&_pre:where(:not(.not-prose,.not-prose_*))]:border [&_pre:where(:not(.not-prose,.not-prose_*))]:border-border [&_pre:where(:not(.not-prose,.not-prose_*))]:bg-muted/50 [&_pre:where(:not(.not-prose,.not-prose_*))]:px-3 [&_pre:where(:not(.not-prose,.not-prose_*))]:py-2 [&_pre:where(:not(.not-prose,.not-prose_*))]:font-mono",
	"[&_pre:where(:not(.not-prose,.not-prose_*))]:focus-visible:outline-none [&_pre:where(:not(.not-prose,.not-prose_*))]:focus-visible:ring-2 [&_pre:where(:not(.not-prose,.not-prose_*))]:focus-visible:ring-ring",
	"[&_hr:where(:not(.not-prose,.not-prose_*))]:border-border",
	"[&_img:where(:not(.not-prose,.not-prose_*))]:max-w-full [&_img:where(:not(.not-prose,.not-prose_*))]:rounded-md [&_img:where(:not(.not-prose,.not-prose_*))]:border [&_img:where(:not(.not-prose,.not-prose_*))]:border-border",
	"[&_figcaption:where(:not(.not-prose,.not-prose_*))]:mt-1.5 [&_figcaption:where(:not(.not-prose,.not-prose_*))]:text-[0.9em] [&_figcaption:where(:not(.not-prose,.not-prose_*))]:text-muted-foreground",
	"[&_:has(>table):where(:not(.not-prose,.not-prose_*))]:overflow-x-auto",
	"[&_table:where(:not(.not-prose,.not-prose_*))]:w-full [&_table:where(:not(.not-prose,.not-prose_*))]:table-fixed [&_table:where(:not(.not-prose,.not-prose_*))]:border-collapse [&_table:where(:not(.not-prose,.not-prose_*))]:overflow-hidden",
	"[&_td:where(:not(.not-prose,.not-prose_*))]:border [&_td:where(:not(.not-prose,.not-prose_*))]:border-[color:var(--dk-table-divider,var(--border))] [&_td:where(:not(.not-prose,.not-prose_*))]:px-2 [&_td:where(:not(.not-prose,.not-prose_*))]:py-1 [&_td:where(:not(.not-prose,.not-prose_*))]:align-top",
	"[&_th:where(:not(.not-prose,.not-prose_*))]:border [&_th:where(:not(.not-prose,.not-prose_*))]:border-[color:var(--dk-table-divider,var(--border))] [&_th:where(:not(.not-prose,.not-prose_*))]:bg-muted/60 [&_th:where(:not(.not-prose,.not-prose_*))]:px-2 [&_th:where(:not(.not-prose,.not-prose_*))]:py-1 [&_th:where(:not(.not-prose,.not-prose_*))]:text-start [&_th:where(:not(.not-prose,.not-prose_*))]:font-[weight:var(--dk-table-head-weight,500)]",
	"[&_tbody>tr:nth-child(even):where(:not(.not-prose,.not-prose_*))]:bg-[color:var(--dk-table-stripe,transparent)] [&_td>p:where(:not(.not-prose,.not-prose_*))]:my-0 [&_th>p:where(:not(.not-prose,.not-prose_*))]:my-0"
].join(" "), {
	variants: { 
	/** The text scale: `sm` 13px (compact), `md` 14px, `lg` 16px; headings, code and spacing follow it. @default "sm" */
size: {
		sm: [
			"text-[13px] leading-[1.6] [&>*+*:where(:not(.not-prose,.not-prose_*))]:mt-2 [&_hr:where(:not(.not-prose,.not-prose_*))]:my-3",
			"[&_h1:where(:not(.not-prose,.not-prose_*))]:mt-4 [&_h2:where(:not(.not-prose,.not-prose_*))]:mt-3 [&_h3:where(:not(.not-prose,.not-prose_*))]:mt-2.5 [&_:is(h4,h5,h6):where(:not(.not-prose,.not-prose_*))]:mt-2",
			"[&_h1:where(:not(.not-prose,.not-prose_*))]:text-[20px] [&_h2:where(:not(.not-prose,.not-prose_*))]:text-[16px] [&_h3:where(:not(.not-prose,.not-prose_*))]:text-[14px] [&_h1:where(:not(.not-prose,.not-prose_*))]:leading-tight [&_h2:where(:not(.not-prose,.not-prose_*))]:leading-snug",
			"[&_:not(pre)>code:where(:not(.not-prose,.not-prose_*))]:text-[12px] [&_pre:where(:not(.not-prose,.not-prose_*))]:text-[12px] [&_table:where(:not(.not-prose,.not-prose_*))]:text-[12.5px] [&_pre:where(:not(.not-prose,.not-prose_*))]:leading-[1.6]"
		].join(" "),
		md: [
			"text-[14px] leading-[1.65] [&>*+*:where(:not(.not-prose,.not-prose_*))]:mt-3 [&_hr:where(:not(.not-prose,.not-prose_*))]:my-5",
			"[&_h1:where(:not(.not-prose,.not-prose_*))]:mt-6 [&_h2:where(:not(.not-prose,.not-prose_*))]:mt-5 [&_h3:where(:not(.not-prose,.not-prose_*))]:mt-4 [&_:is(h4,h5,h6):where(:not(.not-prose,.not-prose_*))]:mt-3",
			"[&_h1:where(:not(.not-prose,.not-prose_*))]:text-[22px] [&_h2:where(:not(.not-prose,.not-prose_*))]:text-[18px] [&_h3:where(:not(.not-prose,.not-prose_*))]:text-[15px] [&_h1:where(:not(.not-prose,.not-prose_*))]:leading-tight [&_h2:where(:not(.not-prose,.not-prose_*))]:leading-snug",
			"[&_:not(pre)>code:where(:not(.not-prose,.not-prose_*))]:text-[13px] [&_pre:where(:not(.not-prose,.not-prose_*))]:text-[13px] [&_table:where(:not(.not-prose,.not-prose_*))]:text-[13.5px] [&_pre:where(:not(.not-prose,.not-prose_*))]:leading-[1.6]"
		].join(" "),
		lg: [
			"text-[16px] leading-[1.7] [&>*+*:where(:not(.not-prose,.not-prose_*))]:mt-4 [&_hr:where(:not(.not-prose,.not-prose_*))]:my-6",
			"[&_h1:where(:not(.not-prose,.not-prose_*))]:mt-8 [&_h2:where(:not(.not-prose,.not-prose_*))]:mt-7 [&_h3:where(:not(.not-prose,.not-prose_*))]:mt-5 [&_:is(h4,h5,h6):where(:not(.not-prose,.not-prose_*))]:mt-4",
			"[&_h1:where(:not(.not-prose,.not-prose_*))]:text-[28px] [&_h2:where(:not(.not-prose,.not-prose_*))]:text-[22px] [&_h3:where(:not(.not-prose,.not-prose_*))]:text-[18px] [&_h1:where(:not(.not-prose,.not-prose_*))]:leading-tight [&_h2:where(:not(.not-prose,.not-prose_*))]:leading-snug",
			"[&_:not(pre)>code:where(:not(.not-prose,.not-prose_*))]:text-[14px] [&_pre:where(:not(.not-prose,.not-prose_*))]:text-[14px] [&_table:where(:not(.not-prose,.not-prose_*))]:text-[15px] [&_pre:where(:not(.not-prose,.not-prose_*))]:leading-[1.6]"
		].join(" ")
	} },
	defaultVariants: { size: "sm" }
});
/**
* Styles a tree of raw HTML (markdown output, rich text, CMS content): headings, paragraphs, links, lists and task
* lists, blockquotes, inline code, `pre`, `kbd`, `hr`, images, figures and tables. `size` is `sm` (13px, the compact
* default), `md` (14px) or `lg` (16px); `render` draws it as another element (`<article>`). Give anything that must keep
* its own look the `not-prose` class. A host that only takes a class string (a ProseMirror root) uses `proseVariants`.
*/
function Prose({ className, size = "sm", render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({ className: cn(proseVariants({ size }), className) }, props),
		state: {
			slot: "prose",
			size
		}
	});
}
//#endregion
export { Prose, proseVariants };
