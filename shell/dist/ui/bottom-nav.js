"use client";
import { useOptionalShell } from "../react/context.js";
import { useShellLink } from "../react/link.js";
import { useHideOnScroll } from "../react/hide-on-scroll.js";
import { createContext, useContext, useRef } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { matchActive } from "@kitora/sidebar";
import { cn } from "@kitora/ui/utils";
import { Indicator } from "@kitora/ui/indicator";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/bottom-nav.tsx
const BottomNavContext = /* @__PURE__ */ createContext({ labels: "always" });
/** The bar: a navigation landmark holding a list of `BottomNav.Item`s. */
function BottomNavRoot({ "aria-label": ariaLabel = "Primary", labels = "always", hidden = false, className, children, ref, ...props }) {
	return /* @__PURE__ */ jsx(BottomNavContext.Provider, {
		value: { labels },
		children: /* @__PURE__ */ jsx("nav", {
			...props,
			ref,
			"aria-label": ariaLabel,
			"data-slot": "bottom-nav",
			"data-hidden": hidden ? "" : void 0,
			className: cn("border-t border-border bg-background pb-[env(safe-area-inset-bottom,0px)] transition-transform duration-200 ease-out motion-reduce:transition-none data-hidden:translate-y-full", className),
			children: /* @__PURE__ */ jsx("ul", {
				className: "m-0 flex list-none p-0",
				children
			})
		})
	});
}
/**
* One destination: an icon over a label, a link through the shell's link seam. Exactly 56 px tall (a 28 px icon pill, a 2 px gap, a
* 16 px label line and 4 px above and below), so the bar is `BOTTOM_NAV_HEIGHT_PX` with its border and the main region's padding fits.
*/
function BottomNavItem({ href, icon, label, badge, badgeLabel, active = false, renderLink, className }) {
	const link = useShellLink(renderLink);
	const { labels } = useContext(BottomNavContext);
	const glyph = /* @__PURE__ */ jsx("span", {
		"data-slot": "bottom-nav-icon",
		className: "flex h-7 w-14 items-center justify-center rounded-full transition-colors motion-reduce:transition-none group-data-current/bottom-nav-item:bg-primary/12 [&_svg:not([class*='size-'])]:size-5",
		children: icon
	});
	return /* @__PURE__ */ jsx("li", {
		className: "flex min-w-0 flex-1",
		children: link({
			href,
			"aria-current": active ? "page" : void 0,
			"data-current": active ? "" : void 0,
			className: cn("group/bottom-nav-item flex h-14 w-full min-w-0 flex-col items-center justify-center gap-0.5 px-1 py-1 text-muted-foreground no-underline outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-current:font-medium data-current:text-primary", className),
			children: /* @__PURE__ */ jsxs(Fragment$1, { children: [badge === void 0 || badge === false ? glyph : /* @__PURE__ */ jsx(Indicator, {
				count: typeof badge === "number" ? badge : void 0,
				label: badgeLabel,
				size: "sm",
				offset: 14,
				children: glyph
			}), /* @__PURE__ */ jsx(TruncatedText, {
				"data-slot": "bottom-nav-label",
				side: "top",
				className: cn("max-w-full text-[11px] leading-4", labels === "active" && !active && "sr-only"),
				children: label
			})] })
		})
	});
}
/** The bottom nav's parts. */
const BottomNav = {
	Root: BottomNavRoot,
	Item: BottomNavItem
};
/** The id of the item `location` selects: the sidebar's matching, a destination prefix-matching its nested pages and `/` only itself. */
function currentId(items, location) {
	if (location === void 0) return void 0;
	const nav = items.map((item) => ({
		id: item.id,
		label: item.label,
		href: item.href,
		match: item.href === "/" ? "exact" : "prefix"
	}));
	return matchActive([{
		id: "bottom-nav",
		label: "",
		items: nav
	}], location)?.id;
}
/** The preset: `BottomNav.Root` and an item per destination, the one matching `location` marked current. */
function ShellBottomNav({ items, location, labels, hideOnScroll = false, scrollTarget, renderLink, "aria-label": ariaLabel, className }) {
	const shell = useOptionalShell();
	const barRef = useRef(null);
	const hidden = useHideOnScroll({
		enabled: hideOnScroll,
		barRef,
		target: scrollTarget
	});
	const active = currentId(items, location ?? shell?.location);
	return /* @__PURE__ */ jsx(BottomNav.Root, {
		ref: barRef,
		"aria-label": ariaLabel,
		labels,
		hidden,
		className,
		children: items.map((item) => /* @__PURE__ */ jsx(BottomNav.Item, {
			href: item.href,
			icon: item.icon,
			label: item.label,
			badge: item.badge,
			badgeLabel: item.badgeLabel,
			active: item.id === active,
			renderLink
		}, item.id))
	});
}
//#endregion
export { BottomNav, ShellBottomNav };
