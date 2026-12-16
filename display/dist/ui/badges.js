"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { X } from "lucide-react";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Badge } from "@kitora/ui/badge";
import { CloseButton } from "@kitora/ui/close-button";
//#region src/ui/badges.tsx
/** The semantic tones a badge or status dot can take. */
const BADGE_TONES = [
	"neutral",
	"info",
	"success",
	"warning",
	"danger",
	"accent"
];
/** The badge styles: a tinted `soft` fill, a `solid` fill, or an `outline`. */
const BADGE_VARIANTS = [
	"soft",
	"solid",
	"outline"
];
/** The dot colour of each tone: shared by `StatusBadge`'s leading dot and `StatusDot`, so a tone means one colour across the kit. */
const TONE_DOT_CLASS = {
	neutral: "bg-muted-foreground",
	info: "bg-sky-500",
	success: "bg-emerald-500",
	warning: "bg-amber-500",
	danger: "bg-rose-500",
	accent: "bg-violet-500"
};
/**
* The ink of each tone for an icon or a glyph that carries a status (a check list's result icon): the same hue as the
* tone's dot, one step darker in light mode and lighter in dark mode so it reads at 3:1 or more on the page.
*/
const TONE_INK_CLASS = {
	neutral: "text-muted-foreground",
	info: "text-sky-600 dark:text-sky-400",
	success: "text-emerald-600 dark:text-emerald-400",
	warning: "text-amber-600 dark:text-amber-400",
	danger: "text-rose-600 dark:text-rose-400",
	accent: "text-violet-600 dark:text-violet-400"
};
/** Tone colours per variant. A tinted pill's text reads the design-language `chip` slot's ink first (`--dk-chip-ink`: the text colour under Retro), its tone's colour otherwise. */
const TONE = {
	neutral: {
		soft: "bg-muted text-foreground/80",
		solid: "bg-foreground text-background",
		outline: "border-border text-foreground/80"
	},
	info: {
		soft: "bg-sky-500/12 text-[color:var(--dk-chip-ink,var(--color-sky-800))] dark:text-[color:var(--dk-chip-ink,var(--color-sky-200))]",
		solid: "bg-sky-700 text-white",
		outline: "border-sky-500/40 text-[color:var(--dk-chip-ink,var(--color-sky-700))] dark:text-[color:var(--dk-chip-ink,var(--color-sky-300))]"
	},
	success: {
		soft: "bg-emerald-500/12 text-[color:var(--dk-chip-ink,var(--color-emerald-800))] dark:text-[color:var(--dk-chip-ink,var(--color-emerald-200))]",
		solid: "bg-emerald-700 text-white",
		outline: "border-emerald-500/40 text-[color:var(--dk-chip-ink,var(--color-emerald-700))] dark:text-[color:var(--dk-chip-ink,var(--color-emerald-300))]"
	},
	warning: {
		soft: "bg-amber-500/15 text-[color:var(--dk-chip-ink,var(--color-amber-800))] dark:text-[color:var(--dk-chip-ink,var(--color-amber-200))]",
		solid: "bg-amber-500 text-amber-950",
		outline: "border-amber-500/45 text-[color:var(--dk-chip-ink,var(--color-amber-700))] dark:text-[color:var(--dk-chip-ink,var(--color-amber-300))]"
	},
	danger: {
		soft: "bg-rose-500/12 text-[color:var(--dk-chip-ink,var(--color-rose-800))] dark:text-[color:var(--dk-chip-ink,var(--color-rose-200))]",
		solid: "bg-rose-600 text-white",
		outline: "border-rose-500/40 text-[color:var(--dk-chip-ink,var(--color-rose-700))] dark:text-[color:var(--dk-chip-ink,var(--color-rose-300))]"
	},
	accent: {
		soft: "bg-violet-500/12 text-[color:var(--dk-chip-ink,var(--color-violet-800))] dark:text-[color:var(--dk-chip-ink,var(--color-violet-200))]",
		solid: "bg-violet-600 text-white",
		outline: "border-violet-500/40 text-[color:var(--dk-chip-ink,var(--color-violet-700))] dark:text-[color:var(--dk-chip-ink,var(--color-violet-300))]"
	}
};
/** A read-only status label in a semantic tone and style, with an optional leading dot (pulsing for live states) or icon. */
function StatusBadge({ children, tone = "neutral", variant = "soft", dot = false, pulse = false, icon, size = "sm", render, className, classNames = {} }) {
	const t = TONE[tone];
	return /* @__PURE__ */ jsxs(Badge, {
		variant: "outline",
		className: cn("w-auto shrink-0 justify-start gap-1 rounded-[var(--dk-chip-radius,var(--radius))] border-transparent py-0 font-medium whitespace-nowrap [&_svg]:size-3", size === "sm" ? "h-5 px-1.5 text-[11.5px]" : "h-6 px-2 text-[12px]", t[variant], className, classNames.root),
		"data-tone": tone,
		render,
		children: [
			dot || pulse ? /* @__PURE__ */ jsxs("span", {
				"data-part": "dot",
				className: cn("relative inline-flex size-1.5", classNames.dot),
				"aria-hidden": true,
				children: [pulse ? /* @__PURE__ */ jsx("span", { className: cn("absolute inset-0 rounded-full opacity-70 motion-safe:animate-ping", variant === "solid" ? "bg-current" : TONE_DOT_CLASS[tone]) }) : null, /* @__PURE__ */ jsx("span", { className: cn("relative size-1.5 rounded-full", variant === "solid" ? "bg-current" : TONE_DOT_CLASS[tone]) })]
			}) : null,
			icon !== void 0 && classNames.icon !== void 0 ? /* @__PURE__ */ jsx("span", {
				"data-part": "icon",
				className: cn("inline-flex shrink-0", classNames.icon),
				children: icon
			}) : icon,
			children
		]
	});
}
/** The pinned-corner geometry: the numeric pill and the bare dot. */
const CORNER = {
	pill: "absolute -top-1 -end-1 h-4 min-w-4 text-[10px] leading-none ring-2 ring-background",
	dot: "absolute top-1 end-1 size-2 min-w-0 p-0 ring-2 ring-background"
};
/**
* A count: an inline numeric pill, a pill pinned to an icon's corner, or a
* corner dot. Above `max` shows `max+`. Zero renders nothing unless `showZero`
* (inline only). The one count badge in Kitora; feedback's bell renders this.
*/
function CountBadge({ count, max = 99, tone = "danger", showZero = false, corner = false, dot = false, decorative = false, render, className, classNames = {} }) {
	const pinned = corner || dot;
	if (count <= 0 && (pinned || !showZero)) return null;
	const a11y = decorative ? { "aria-hidden": true } : { "aria-label": `${count}` };
	return /* @__PURE__ */ jsx(Badge, {
		variant: "outline",
		"data-part": "badge",
		className: cn("h-[18px] min-w-[18px] rounded-full border-transparent px-1 py-0 text-[10.5px] font-semibold tabular-nums", TONE[tone].solid, dot ? CORNER.dot : pinned && CORNER.pill, className, classNames.root, dot && classNames.dot),
		render,
		...a11y,
		children: dot ? null : count > max ? `${max}+` : count
	});
}
/** A user-facing label with an optional colour swatch, a click action and a remove button. */
function Tag({ children, color, onRemove, removeLabel, onClick, selected, className }) {
	const label = typeof children === "string" ? children : "tag";
	const inner = /* @__PURE__ */ jsxs(Fragment, { children: [color ? /* @__PURE__ */ jsx("span", {
		className: "size-2 shrink-0 rounded-full",
		style: { backgroundColor: color },
		"aria-hidden": true
	}) : null, /* @__PURE__ */ jsx(TruncatedText, { children })] });
	const base = cn("inline-flex h-6 max-w-48 items-center gap-1.5 rounded-[var(--dk-chip-radius,var(--radius))] border bg-background ps-2 text-[12px] text-foreground/90", onRemove ? "pe-0.5" : "pe-2", selected && "border-primary/50 bg-primary/8", className);
	return /* @__PURE__ */ jsxs("span", {
		className: base,
		"data-tag": label,
		children: [onClick ? /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick,
			"aria-pressed": selected,
			className: "inline-flex min-w-0 items-center gap-1.5 rounded-sm focus-visible:outline-2 focus-visible:outline-ring",
			children: inner
		}) : inner, onRemove ? /* @__PURE__ */ jsx(CloseButton, {
			size: "xs",
			label: removeLabel ?? `Remove ${label}`,
			onClick: onRemove,
			className: "size-5 rounded text-muted-foreground hover:bg-accent",
			children: /* @__PURE__ */ jsx(X, {
				"aria-hidden": "true",
				className: "size-3"
			})
		}) : null]
	});
}
/** A wrapping list of tags that collapses the ones past `max` into a "+N" item. */
function TagList({ tags, max, onRemove, className }) {
	const shown = max === void 0 ? tags : tags.slice(0, max);
	const rest = tags.length - shown.length;
	return /* @__PURE__ */ jsxs("ul", {
		className: cn("flex flex-wrap items-center gap-1", className),
		"aria-label": "Tags",
		children: [shown.map((tag) => /* @__PURE__ */ jsx("li", {
			className: "contents",
			children: /* @__PURE__ */ jsx(Tag, {
				color: tag.color,
				onRemove: onRemove ? () => onRemove(tag) : void 0,
				children: tag.label
			})
		}, tag.id)), rest > 0 ? /* @__PURE__ */ jsx(IconName, {
			label: tags.slice(shown.length).map((t) => t.label).join(", "),
			hint: true,
			children: /* @__PURE__ */ jsxs("li", {
				className: "inline-flex h-6 items-center rounded-md px-1.5 text-[12px] text-muted-foreground tabular-nums",
				children: ["+", rest]
			})
		}) : null]
	});
}
//#endregion
export { BADGE_TONES, BADGE_VARIANTS, CountBadge, StatusBadge, TONE_DOT_CLASS, TONE_INK_CLASS, Tag, TagList };
