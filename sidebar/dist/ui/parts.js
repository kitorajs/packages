"use client";
import { formatCount, isEmptyBadge } from "../core/badge.js";
import { useSidebarContext } from "../react/context.js";
import { SIDEBAR_CSS, SIDEBAR_STYLE_HREF } from "./styles.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Check, ChevronRight, ChevronsUpDown, CircleAlert, Clock, Ellipsis, ExternalLink, PanelLeft, Plus, Search, SlidersHorizontal, Star, X } from "lucide-react";
//#region src/ui/parts.tsx
/** Puts the sidebar stylesheet in the document once; React dedupes it by `href`, on the server too. */
function SidebarStyles() {
	return /* @__PURE__ */ jsx("style", {
		href: SIDEBAR_STYLE_HREF,
		precedence: "default",
		children: SIDEBAR_CSS
	});
}
/** The built-in glyphs, by name: lucide icons, as @kitora/ui draws its own. */
const GLYPHS = {
	chevron: ChevronRight,
	plus: Plus,
	more: Ellipsis,
	search: Search,
	panel: PanelLeft,
	external: ExternalLink,
	updown: ChevronsUpDown,
	check: Check,
	x: X,
	alert: CircleAlert,
	star: Star,
	clock: Clock,
	sliders: SlidersHorizontal
};
/** One of the sidebar's built-in lucide glyphs, hidden from screen readers; for chrome such as chevrons and checks. */
function Glyph({ name, className, size = 14 }) {
	const Icon = GLYPHS[name];
	return /* @__PURE__ */ jsx(Icon, {
		size,
		"aria-hidden": "true",
		focusable: "false",
		className
	});
}
/** An initials tile's colour: the sidebar's accent, else (outside any sidebar scope) the host's accent or the brand colour. */
const INITIALS_BACKGROUND = "var(--sbc-accent, var(--sb-accent, var(--primary, oklch(0.55 0.2 260))))";
/** Draws `NavIcon` data: a registry icon, an emoji, an initials tile or an image. */
function NavIconView({ icon, color, size = 16, className }) {
	const { icons } = useSidebarContext();
	if (!icon) return null;
	if ("emoji" in icon) return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: cn("inline-grid shrink-0 place-items-center leading-none", className),
		style: {
			width: size,
			height: size,
			fontSize: size - 2
		},
		children: icon.emoji
	});
	if ("initials" in icon) return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: cn("inline-grid shrink-0 place-items-center rounded-[5px] font-semibold", className),
		style: {
			color: "white",
			width: size,
			height: size,
			fontSize: Math.max(9, Math.round(size * .55)),
			background: icon.color ?? color ?? "var(--sbc-accent, var(--sb-accent, var(--primary, oklch(0.55 0.2 260))))"
		},
		children: icon.initials.slice(0, 2)
	});
	if ("src" in icon) return /* @__PURE__ */ jsx("img", {
		src: icon.src,
		alt: "",
		"aria-hidden": "true",
		className: cn("shrink-0 rounded-[5px] object-cover", className),
		style: {
			width: size,
			height: size
		}
	});
	const Icon = icons[icon.name];
	if (!Icon) return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: cn("inline-block shrink-0 rounded-sm bg-current opacity-30", className),
		style: {
			width: size - 4,
			height: size - 4,
			margin: 2
		}
	});
	return /* @__PURE__ */ jsx("span", {
		className: cn("inline-grid shrink-0 place-items-center", className),
		style: {
			width: size,
			height: size,
			color: icon.color ?? color
		},
		children: /* @__PURE__ */ jsx(Icon, {
			className: "size-full",
			"aria-hidden": true
		})
	});
}
const DOT_CLASS = {
	neutral: "bg-[var(--sbc-faint)]",
	info: "bg-sky-500",
	success: "bg-emerald-500",
	warning: "bg-amber-500",
	danger: "bg-red-500"
};
/** A row's badge: mention pill, count, status dot or short text (S43–S45). */
function NavBadgeView({ badge, className }) {
	if (!badge || isEmptyBadge(badge)) return null;
	return /* @__PURE__ */ jsxs("span", {
		"aria-hidden": "true",
		"data-nav-badge": "",
		className: cn("ms-auto flex shrink-0 items-center gap-1 ps-1", className),
		children: [
			badge.text ? /* @__PURE__ */ jsx("span", {
				className: "rounded px-1 py-px text-[10px] font-semibold tracking-wide text-[var(--sbc-fg)] uppercase ring-1 ring-[color-mix(in_oklab,var(--sbc-accent)_35%,transparent)]",
				children: badge.text
			}) : null,
			badge.count ? /* @__PURE__ */ jsx("span", {
				className: "text-[11.5px] tabular-nums text-[var(--sbc-muted)]",
				children: formatCount(badge.count)
			}) : null,
			badge.mentions ? /* @__PURE__ */ jsx("span", {
				className: "min-w-[18px] rounded-full bg-[var(--sb-mention)] px-1.5 text-center text-[11px] leading-[18px] font-semibold tabular-nums text-[var(--sb-mention-fg)]",
				children: formatCount(badge.mentions)
			}) : null,
			badge.dot ? /* @__PURE__ */ jsx("span", { className: cn("size-2 rounded-full", DOT_CLASS[badge.dot]) }) : null,
			badge.unread && !badge.mentions && !badge.count && !badge.dot ? /* @__PURE__ */ jsx("span", { className: "size-1.5 rounded-full bg-[var(--sbc-fg)]" }) : null
		]
	});
}
const PRESENCE_CLASS = {
	online: "bg-emerald-500",
	away: "bg-transparent ring-[1.5px] ring-inset ring-[var(--sbc-muted)]",
	busy: "bg-red-500",
	offline: "bg-transparent ring-[1.5px] ring-inset ring-[var(--sbc-faint)]"
};
/** A presence dot, positioned on the bottom corner of its parent (S46). */
function PresenceDot({ presence, className }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		"data-presence": presence,
		className: cn("absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-[var(--sbc-bg)]", PRESENCE_CLASS[presence], className)
	});
}
/**
* The sidebar's filter-match look (S66), for `@kitora/ui`'s `Highlight` with `variant="none"` and this as
* `markClassName`: a wash of the sidebar accent with the row's own weight and colour.
*/
const SIDEBAR_MARK_CLASS = "rounded-[2px] bg-[color-mix(in_oklab,var(--sbc-accent)_28%,transparent)] text-inherit";
//#endregion
export { GLYPHS, Glyph, INITIALS_BACKGROUND, NavBadgeView, NavIconView, PresenceDot, SIDEBAR_MARK_CLASS, SidebarStyles };
