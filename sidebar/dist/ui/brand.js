"use client";
import { useSidebarMode } from "../react/context.js";
import { isValidElement } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Tooltip, TooltipContent, TooltipTrigger } from "@kitora/ui/tooltip";
//#region src/ui/brand.tsx
function isImage(logo) {
	return typeof logo === "object" && logo !== null && !isValidElement(logo) && "src" in logo;
}
/**
* The logo box: 20 px in the panel, 24 px in the rail and on a touch-sized row (`--sb-brand-logo`, set by the
* sidebar's densities), any node or an image with a dark variant.
*/
function BrandLogo({ logo, className }) {
	if (logo === void 0 || logo === null || logo === false) return null;
	const box = cn("inline-grid size-[var(--sb-brand-logo,20px)] shrink-0 place-items-center overflow-hidden [&>img]:size-full [&>img]:object-contain [&>svg]:size-full", className);
	if (!isImage(logo)) return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		"data-sidebar-brand-logo": "",
		className: box,
		children: logo
	});
	return /* @__PURE__ */ jsxs("span", {
		"data-sidebar-brand-logo": "",
		className: box,
		children: [/* @__PURE__ */ jsx("img", {
			src: logo.src,
			alt: logo.alt ?? "",
			className: cn(logo.srcDark && "dark:hidden")
		}), logo.srcDark ? /* @__PURE__ */ jsx("img", {
			src: logo.srcDark,
			alt: logo.alt ?? "",
			className: "hidden dark:block"
		}) : null]
	});
}
/** The product's name, cut with the nav rows' rule (one line, the whole name in Kitora's tooltip while cut). */
function BrandName({ children, className }) {
	return /* @__PURE__ */ jsx(TruncatedText, {
		"data-sidebar-brand-name": "",
		side: "bottom",
		className: cn("text-[13.5px] font-semibold text-[var(--sbc-fg)]", className),
		children
	});
}
/** A small tag after the name, in the sidebar's muted tone. */
function BrandBadge({ children, className }) {
	return /* @__PURE__ */ jsx("span", {
		"data-sidebar-brand-badge": "",
		className: cn("shrink-0 rounded px-1 text-[10.5px] leading-4 font-medium text-[var(--sbc-muted)] ring-1 ring-[var(--sbc-border)]", className),
		children
	});
}
const defaultLink = ({ children, ...props }) => /* @__PURE__ */ jsx("a", {
	...props,
	children
});
/** The product's logo and name for the sidebar's `header` slot; see the file header. */
function SidebarBrandRoot({ name, logo, href, onNavigate, renderLink = defaultLink, badge, trailing, className, classNames = {} }) {
	const rail = useSidebarMode() === "rail";
	const focus = "outline-none focus-visible:ring-2 focus-visible:ring-[var(--sbc-accent)]";
	if (rail) {
		const tile = cn("grid size-9 place-items-center rounded-md [--sb-brand-logo:24px]", className, classNames.root);
		const mark = /* @__PURE__ */ jsx(BrandLogo, {
			logo,
			className: classNames.logo
		});
		if (href === void 0) return /* @__PURE__ */ jsx("div", {
			role: "img",
			"aria-label": name,
			"data-sidebar-brand": "",
			"data-rail": "",
			className: tile,
			children: mark
		});
		return /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, { render: renderLink({
			href,
			className: cn(tile, "hover:bg-[var(--sbc-hover)]", focus),
			"aria-label": name,
			"data-sidebar-brand": "",
			onClick: onNavigate,
			children: mark
		}) }), /* @__PURE__ */ jsx(TooltipContent, {
			side: "right",
			children: name
		})] });
	}
	const body = /* @__PURE__ */ jsxs(Fragment$1, { children: [
		/* @__PURE__ */ jsx(BrandLogo, {
			logo,
			className: classNames.logo
		}),
		/* @__PURE__ */ jsx(BrandName, {
			className: classNames.name,
			children: name
		}),
		badge ? /* @__PURE__ */ jsx(BrandBadge, {
			className: classNames.badge,
			children: badge
		}) : null
	] });
	const row = "flex h-[max(2rem,var(--sb-row-h))] min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 text-start";
	return /* @__PURE__ */ jsxs("div", {
		"data-sidebar-brand-row": "",
		className: cn("flex w-full items-center gap-1", className, classNames.root),
		children: [href === void 0 ? /* @__PURE__ */ jsx("div", {
			"data-sidebar-brand": "",
			className: row,
			children: body
		}) : renderLink({
			href,
			className: cn(row, "hover:bg-[var(--sbc-hover)]", focus),
			"data-sidebar-brand": "",
			onClick: onNavigate,
			children: body
		}), trailing ? /* @__PURE__ */ jsx("div", {
			"data-sidebar-brand-trailing": "",
			className: cn("flex shrink-0 items-center gap-0.5", classNames.trailing),
			children: trailing
		}) : null]
	});
}
/** The brand row, and its parts for a header an app composes itself. */
const SidebarBrand = /* @__PURE__ */ Object.assign(SidebarBrandRoot, {
	Logo: BrandLogo,
	Name: BrandName,
	Badge: BrandBadge
});
//#endregion
export { SidebarBrand };
