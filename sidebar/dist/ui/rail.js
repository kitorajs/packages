"use client";
import { badgeText, formatCount, isEmptyBadge } from "../core/badge.js";
import { useSidebar } from "../react/context.js";
import { ROVING_ITEM_ATTR, ROVING_LABEL_ATTR, useListRoving } from "../react/roving.js";
import { NavIconView } from "./parts.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@kitora/ui/tooltip";
//#region src/ui/rail.tsx
/** The double sidebar's outer rail; see the file header. */
function AppRail({ items, label, value, onSelect, togglePanel = false, variant = "tiles", top, bottom, className }) {
	const api = useSidebar();
	const selected = value !== void 0 ? value : api.panel;
	const { ref } = useListRoving();
	const select = (id) => {
		if (togglePanel && id === selected && api.band === "desktop") api.toggle();
		else {
			api.setPanel(id);
			if (api.collapsed && togglePanel) api.setCollapsed(false);
		}
		onSelect?.(id);
	};
	const button = (item) => {
		const active = item.id === selected;
		const words = badgeText(item.badge);
		const badge = item.badge;
		return /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsxs(TooltipTrigger, {
			render: /* @__PURE__ */ jsx("button", { type: "button" }),
			[ROVING_ITEM_ATTR]: "",
			[ROVING_LABEL_ATTR]: item.label,
			"aria-label": words ? `${item.label}, ${words}` : item.label,
			"aria-pressed": active,
			"data-app-rail-item": item.id,
			onClick: () => select(item.id),
			className: cn("group/rail relative grid shrink-0 place-items-center outline-none focus-visible:ring-2 focus-visible:ring-[var(--sbc-accent)]", variant === "tiles" ? "size-10 rounded-xl" : "h-11 w-full", variant === "icons" && (active ? "text-[var(--sbc-rail-fg)]" : "text-[color-mix(in_oklab,var(--sbc-rail-fg)_55%,transparent)] hover:text-[var(--sbc-rail-fg)]")),
			children: [
				variant === "tiles" ? /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					className: cn("absolute -start-2 w-1 rounded-e-full bg-[var(--sbc-rail-fg)] transition-all", active ? "h-8" : badge?.unread || badge?.mentions ? "h-2" : "h-0 group-hover/rail:h-4")
				}) : active ? /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					className: "absolute inset-y-1.5 start-0 w-0.5 bg-[var(--sbc-rail-fg)]"
				}) : null,
				/* @__PURE__ */ jsx("span", {
					className: cn(variant === "tiles" && "transition-[border-radius] group-hover/rail:rounded-[10px]", variant === "tiles" && "overflow-hidden rounded-xl", variant === "tiles" && active && "ring-2 ring-[var(--sbc-rail-fg)] ring-offset-2 ring-offset-[var(--sbc-rail-bg)]"),
					children: /* @__PURE__ */ jsx(NavIconView, {
						icon: item.icon,
						size: variant === "tiles" ? 36 : 22
					})
				}),
				badge && !isEmptyBadge(badge) && (badge.mentions || badge.count) ? /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					className: "absolute -end-1 -bottom-1 min-w-[18px] rounded-full border-[3px] border-[var(--sbc-rail-bg)] bg-[var(--sb-mention)] px-1 text-center text-[10.5px] leading-[13px] font-bold tabular-nums text-white",
					children: formatCount(badge.mentions ?? badge.count ?? 0)
				}) : null
			]
		}), /* @__PURE__ */ jsx(TooltipContent, {
			side: "right",
			children: item.label
		})] }, item.id);
	};
	return /* @__PURE__ */ jsxs("div", {
		ref,
		role: "toolbar",
		"aria-orientation": "vertical",
		"aria-label": label,
		"data-sidebar-rail": "",
		"data-kb-region": "rail",
		className: cn("flex h-full shrink-0 flex-col items-center gap-2 py-2.5", variant === "tiles" ? "w-[68px]" : "w-12", className),
		children: [
			top,
			items.filter((i) => !i.bottom).map(button),
			/* @__PURE__ */ jsx("span", { className: "flex-1" }),
			items.filter((i) => i.bottom).map(button),
			bottom
		]
	});
}
//#endregion
export { AppRail };
