"use client";
import { hasChildren } from "../core/model.js";
import { badgeText, isEmptyBadge, rollupItem } from "../core/badge.js";
import { matchActive } from "../core/match.js";
import { SidebarModeOverride, useForcedMode, useSidebar, useSidebarContext, useSidebarMode } from "../react/context.js";
import { useSidebarAppearance, useSidebarOverlay } from "../react/layout.js";
import { NavTree } from "../react/nav-tree.js";
import { ROVING_ITEM_ATTR, ROVING_LABEL_ATTR, useListRoving } from "../react/roving.js";
import { SIDEBAR_THEME_TOKENS } from "./styles.js";
import { Glyph, NavBadgeView, NavIconView, PresenceDot } from "./parts.js";
import { NavRowView } from "./nav-row.js";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Sheet } from "@kitora/overlay";
import { Popover, PopoverContent, PopoverTrigger } from "@kitora/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@kitora/ui/tooltip";
//#region src/ui/sidebar.tsx
/** The tokens whose defaults read the design tokens, so they resolve where the sidebar sits (styles.ts). */
const SOURCED_TOKENS = /* @__PURE__ */ new Set([
	"--sb-bg",
	"--sb-fg",
	"--sb-border",
	"--sb-accent",
	"--sb-content-bg"
]);
/** Reads `anchor`'s computed `--sb-*` tokens and dark ancestor (see the file header). */
function readTheme(anchor) {
	const computed = getComputedStyle(anchor);
	const style = {};
	for (const token of SIDEBAR_THEME_TOKENS) {
		const value = computed.getPropertyValue(SOURCED_TOKENS.has(token) ? token.replace("--sb-", "--sbc-") : token).trim();
		if (value !== "") style[token] = value;
	}
	const root = anchor.ownerDocument.documentElement;
	return {
		style,
		dark: anchor.closest(".dark") !== null && !root.classList.contains("dark")
	};
}
function Panel({ header, pinned, footer, children, className, id, translucent = false }) {
	const { label } = useSidebarContext();
	const mode = useSidebarMode();
	return /* @__PURE__ */ jsxs("nav", {
		id,
		"aria-label": label,
		"data-sidebar-panel": "",
		"data-surface": translucent ? "translucent" : void 0,
		"data-sidebar-mode": mode,
		"data-kb-region": "sidebar",
		className: cn("flex h-full w-full min-w-0 flex-col", className),
		children: [
			header ? /* @__PURE__ */ jsx("div", {
				"data-sidebar-header": "",
				className: cn("flex shrink-0 flex-col gap-1 pt-2", mode === "rail" ? "items-center px-1.5" : "px-2"),
				children: header
			}) : null,
			pinned ? /* @__PURE__ */ jsx("div", {
				"data-sidebar-pinned": "",
				className: cn("shrink-0 border-b border-[var(--sbc-border)] pb-1", mode === "rail" ? "px-1.5" : "px-2"),
				children: pinned
			}) : null,
			/* @__PURE__ */ jsx("div", {
				"data-sidebar-scroll": "",
				className: cn("min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-2", mode === "rail" ? "px-1.5" : "px-2"),
				children
			}),
			footer ? /* @__PURE__ */ jsx("div", {
				"data-sidebar-footer": "",
				className: cn("flex shrink-0 flex-col gap-1 border-t border-[var(--sbc-border)] py-2", mode === "rail" ? "items-center px-1.5" : "px-2"),
				children: footer
			}) : null
		]
	});
}
/** The panel, rail or sheet for the current mode; see the file header. */
function Sidebar(props) {
	const { panelId, side, label } = useSidebarContext();
	const api = useSidebar();
	const mode = useSidebarMode();
	const forced = useForcedMode();
	const appearance = useSidebarAppearance();
	const anchor = useRef(null);
	const [theme, setTheme] = useState(null);
	const sheetOpen = api.band !== "desktop" && api.mobileOpen;
	useLayoutEffect(() => {
		if (sheetOpen && anchor.current) setTheme(readTheme(anchor.current));
	}, [sheetOpen]);
	const id = forced === null || forced === "panel" ? panelId : void 0;
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [mode === "panel" || mode === "rail" ? /* @__PURE__ */ jsx(Panel, {
		...props,
		id,
		translucent: appearance.surface === "translucent"
	}) : null, api.band !== "desktop" && forced === null ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
		ref: anchor,
		hidden: true,
		"data-sidebar-anchor": ""
	}), /* @__PURE__ */ jsx(Sheet, {
		open: api.mobileOpen,
		onOpenChange: (open) => api.setMobileOpen(open),
		side: side === "right" ? "end" : "start",
		width: 300,
		title: props.sheetTitle ?? label,
		bodyClassName: "p-0",
		children: /* @__PURE__ */ jsx(SidebarModeOverride, {
			value: "panel",
			children: /* @__PURE__ */ jsx("div", {
				"data-sidebar-sheet": "",
				className: cn("flex h-full min-h-0 flex-col", theme?.dark && "dark"),
				style: {
					...theme?.style,
					background: "var(--sbc-bg)",
					color: "var(--sbc-fg)"
				},
				children: /* @__PURE__ */ jsx(Panel, { ...props })
			})
		})
	})] }) : null] });
}
/** The toggle button (S21, S105): collapses the panel on desktops, opens the sheet on phones and tablets. */
function SidebarTrigger({ className, label: given }) {
	const { panelId, messages } = useSidebarContext();
	const label = given ?? messages.toggle;
	const api = useSidebar();
	const open = api.band === "desktop" ? api.mode === "panel" : api.mobileOpen;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick: api.toggle,
		"aria-label": label,
		"aria-expanded": open,
		"aria-controls": api.band === "desktop" ? panelId : void 0,
		"data-sidebar-trigger": "",
		className: cn("grid size-7 shrink-0 place-items-center rounded-md text-[var(--sbc-muted)] hover:bg-[var(--sbc-hover)] hover:text-[var(--sbc-fg)] focus-visible:ring-2 focus-visible:ring-[var(--sbc-accent)] focus-visible:outline-none", className),
		children: /* @__PURE__ */ jsx(Glyph, {
			name: "panel",
			size: 15
		})
	});
}
/** The filter field (S65, S66): filters the nav as you type; Escape clears. In the rail it is an icon that opens the panel. */
function SidebarSearch({ placeholder: given, shortcut = "⌘K", className }) {
	const { query, setQuery, messages } = useSidebarContext();
	const placeholder = given ?? messages.search;
	const api = useSidebar();
	const mode = useSidebarMode();
	const inputRef = useRef(null);
	const [focusNext, setFocusNext] = useState(false);
	useEffect(() => {
		if (focusNext && mode === "panel") {
			inputRef.current?.focus();
			setFocusNext(false);
		}
	}, [focusNext, mode]);
	if (mode === "rail") return /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
		render: /* @__PURE__ */ jsx("button", { type: "button" }),
		"aria-label": placeholder,
		onClick: () => {
			api.setCollapsed(false);
			setFocusNext(true);
		},
		className: "grid size-9 place-items-center rounded-md text-[var(--sbc-muted)] hover:bg-[var(--sbc-hover)] hover:text-[var(--sbc-fg)]",
		children: /* @__PURE__ */ jsx(Glyph, {
			name: "search",
			size: 16
		})
	}), /* @__PURE__ */ jsx(TooltipContent, {
		side: "right",
		children: placeholder
	})] });
	return /* @__PURE__ */ jsxs("label", {
		className: cn("flex h-7 items-center gap-1.5 rounded-md border border-[var(--sbc-border)] bg-[color-mix(in_oklab,var(--sbc-fg)_6%,transparent)] px-2 text-[13px] text-[var(--sbc-muted)] focus-within:border-[var(--sbc-accent)] focus-within:ring-1 focus-within:ring-[var(--sbc-accent)]", className),
		children: [
			/* @__PURE__ */ jsx(Glyph, {
				name: "search",
				size: 13
			}),
			/* @__PURE__ */ jsx("input", {
				ref: inputRef,
				type: "search",
				value: query,
				onChange: (e) => setQuery(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Escape") setQuery("");
					if (e.key === "ArrowDown") {
						const first = e.currentTarget.closest("[data-sidebar-panel]")?.querySelector(`[data-nav-tree] [${ROVING_ITEM_ATTR}]`);
						if (first) {
							e.preventDefault();
							first.focus();
						}
					}
				},
				placeholder,
				"aria-label": placeholder,
				"data-sidebar-search": "",
				className: "min-w-0 flex-1 bg-transparent text-[var(--sbc-fg)] outline-none placeholder:text-[var(--sbc-muted)] [&::-webkit-search-cancel-button]:hidden"
			}),
			query ? /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": messages.clearSearch,
				onClick: () => setQuery(""),
				className: "grid size-4 place-items-center rounded hover:bg-[var(--sbc-hover)]",
				children: /* @__PURE__ */ jsx(Glyph, {
					name: "x",
					size: 10
				})
			}) : shortcut ? /* @__PURE__ */ jsx("kbd", {
				className: "font-sans text-[10.5px] tracking-wider text-[var(--sbc-muted)]",
				children: shortcut
			}) : null
		]
	});
}
/** A rail item's flyout body (S78): its children as a small static tree of links. */
function FlyoutList({ items, depth, onNavigate, activeId }) {
	return /* @__PURE__ */ jsx("ul", {
		role: depth === 0 ? void 0 : "group",
		className: "flex flex-col",
		children: items.map((item) => /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsxs("a", {
			href: item.href ?? "#",
			[ROVING_ITEM_ATTR]: "",
			[ROVING_LABEL_ATTR]: item.label,
			"aria-current": item.id === activeId ? "page" : void 0,
			onClick: (e) => onNavigate(item, e),
			className: cn("flex h-7 items-center gap-2 rounded-md pe-2 text-[13px] outline-none hover:bg-accent focus-visible:bg-accent", item.id === activeId && "bg-[color-mix(in_oklab,var(--sbc-accent)_14%,transparent)] font-medium"),
			style: { paddingInlineStart: 8 + depth * 12 },
			children: [
				/* @__PURE__ */ jsx(NavIconView, {
					icon: item.icon,
					color: item.color,
					size: 14,
					className: "text-muted-foreground"
				}),
				/* @__PURE__ */ jsx("span", {
					className: "min-w-0 flex-1 truncate",
					children: item.label
				}),
				/* @__PURE__ */ jsx(NavBadgeView, { badge: item.badge })
			]
		}), item.children && item.children.length > 0 ? /* @__PURE__ */ jsx(FlyoutList, {
			items: item.children,
			depth: depth + 1,
			onNavigate,
			activeId
		}) : null] }, item.id))
	});
}
function Flyout({ item, onNavigate, activeId }) {
	const { ref } = useListRoving();
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: "flex max-h-[70vh] flex-col overflow-y-auto",
		children: [/* @__PURE__ */ jsx("div", {
			className: "px-2 pt-0.5 pb-1.5 text-[12px] font-semibold text-muted-foreground",
			children: item.label
		}), /* @__PURE__ */ jsx(FlyoutList, {
			items: item.children ?? [],
			depth: 0,
			onNavigate,
			activeId
		})]
	});
}
/** One rail button: icon, active pill, roll-up badge, tooltip, and a flyout when it has children. */
function RailItem({ item, active, activeId, labels, onNavigate }) {
	const { messages } = useSidebarContext();
	const { activeRow } = useSidebarAppearance();
	const [open, setOpen] = useState(false);
	const badge = (hasChildren(item) ? rollupItem(item) : item.badge) ?? {};
	const words = badgeText(badge, messages.badge);
	const name = words ? `${item.label}, ${words}` : item.label;
	const body = /* @__PURE__ */ jsxs(Fragment$1, { children: [
		active && activeRow !== "fill" ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			"data-nav-active-bar": activeRow,
			className: activeRow === "pill" ? "absolute top-1/2 -start-1.5 h-4 w-[3px] -translate-y-1/2 rounded-e-full bg-[var(--sbc-accent)]" : "absolute inset-y-2 -start-1.5 w-[3px] rounded-e-full bg-[var(--sbc-accent)]"
		}) : null,
		/* @__PURE__ */ jsxs("span", {
			className: "relative inline-flex",
			children: [/* @__PURE__ */ jsx(NavIconView, {
				icon: item.icon ?? { initials: item.label.slice(0, 1).toUpperCase() },
				color: item.color,
				size: 18
			}), item.presence ? /* @__PURE__ */ jsx(PresenceDot, { presence: item.presence }) : null]
		}),
		!isEmptyBadge(badge) ? badge.mentions || badge.count ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: cn("absolute -top-0.5 -end-0.5 min-w-4 rounded-full px-1 text-center text-[10px] leading-4 font-semibold tabular-nums", badge.mentions ? "bg-[var(--sb-mention)] text-[var(--sb-mention-fg)]" : "bg-[var(--sbc-fg)] text-[var(--sbc-bg)]"),
			children: badge.mentions ?? badge.count
		}) : /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: "absolute top-1 end-1 size-2 rounded-full bg-[var(--sbc-fg)]"
		}) : null,
		labels ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			"data-rail-label": "",
			className: "max-w-full truncate px-0.5 text-[10px] leading-3 font-medium",
			children: item.label
		}) : null
	] });
	const cls = cn(labels ? "relative flex h-12 w-14 flex-col items-center justify-center gap-1 rounded-lg outline-none" : "relative grid size-9 place-items-center rounded-md outline-none", "hover:bg-[var(--sbc-hover)] focus-visible:ring-2 focus-visible:ring-[var(--sbc-accent)]", active ? "bg-[var(--sbc-active-bg)] text-[var(--sbc-fg)]" : "text-[var(--sbc-muted)] hover:text-[var(--sbc-fg)]");
	const rovingProps = {
		[ROVING_ITEM_ATTR]: "",
		[ROVING_LABEL_ATTR]: item.label
	};
	if (hasChildren(item)) return /* @__PURE__ */ jsxs(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
			render: /* @__PURE__ */ jsx(PopoverTrigger, { render: /* @__PURE__ */ jsx("button", { type: "button" }) }),
			...rovingProps,
			"aria-label": name,
			"aria-haspopup": "menu",
			"data-rail-item": item.id,
			className: cls,
			children: body
		}), /* @__PURE__ */ jsx(TooltipContent, {
			side: "right",
			children: item.label
		})] }), /* @__PURE__ */ jsx(PopoverContent, {
			side: "right",
			align: "start",
			sideOffset: 10,
			"data-sidebar-flyout": "",
			className: "w-60 p-1.5",
			children: /* @__PURE__ */ jsx(Flyout, {
				item,
				activeId,
				onNavigate: (it, e) => {
					setOpen(false);
					onNavigate(it, e);
				}
			})
		})]
	});
	return /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
		render: /* @__PURE__ */ jsx("a", {
			href: item.href ?? "#",
			children: body
		}),
		...rovingProps,
		"aria-label": name,
		"aria-current": active ? "page" : void 0,
		"data-rail-item": item.id,
		onClick: (e) => onNavigate(item, e),
		className: cls
	}), /* @__PURE__ */ jsx(TooltipContent, {
		side: "right",
		children: item.label
	})] });
}
/** The nav as an icon rail (S2, S78–S81): each section's top-level items, sections divided by a rule. */
function NavRailList({ nav, onNavigate, activeId: given }) {
	const { location, label, collapse } = useSidebarContext();
	const labels = collapse === "rail-labels";
	const { ref } = useListRoving();
	const matched = given !== void 0 ? null : matchActive(nav, location);
	const activeId = given !== void 0 ? given : matched?.id ?? null;
	const topActive = matched ? matched.ancestors[0] ?? matched.id : activeId;
	const navigate = (item, event) => onNavigate?.(item, event);
	return /* @__PURE__ */ jsx("ul", {
		ref,
		"aria-label": label,
		"data-nav-rail": "",
		className: "flex flex-col items-center gap-0.5 pt-1",
		children: nav.map((section, s) => [s > 0 && section.items.length > 0 ? /* @__PURE__ */ jsx("li", {
			role: "separator",
			"aria-hidden": "true",
			className: "my-1.5 h-px w-6 bg-[var(--sbc-border)]"
		}, `${section.id}-rule`) : null, ...section.items.map((item) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(RailItem, {
			item,
			active: item.id === topActive,
			activeId,
			labels,
			onNavigate: navigate
		}) }, item.id))])
	});
}
/** The nav for the current mode: tree rows in the panel and sheet, the icon rail when collapsed. */
function SidebarNav({ rowOptions, ...props }) {
	const mode = useSidebarMode();
	const forced = useForcedMode();
	const overlay = useSidebarOverlay();
	const api = useSidebar();
	const onNavigate = (item, event) => {
		props.onNavigate?.(item, event);
		if (forced !== "panel" || item.href === void 0) return;
		if (overlay) overlay.close();
		else api.setMobileOpen(false);
	};
	if (mode === "rail") return /* @__PURE__ */ jsx(NavRailList, {
		nav: props.nav,
		onNavigate,
		activeId: props.activeId
	});
	return /* @__PURE__ */ jsx(NavTree, {
		...props,
		onNavigate,
		renderRow: (row, state) => /* @__PURE__ */ jsx(NavRowView, {
			row,
			state,
			options: rowOptions
		})
	});
}
/** A whole-nav loading skeleton (S71) for before the nav itself has loaded; a section that is reloading uses `status: "loading"` instead. */
function NavSkeleton({ rows = 8, sections = 2, className }) {
	const { messages } = useSidebarContext();
	const mode = useSidebarMode();
	const perSection = Math.max(1, Math.ceil(rows / Math.max(1, sections)));
	return /* @__PURE__ */ jsx("div", {
		role: "status",
		"aria-label": messages.loading,
		"data-nav-skeleton-block": "",
		className: cn("flex flex-col gap-1 pt-1", className),
		children: Array.from({ length: sections }, (_, s) => /* @__PURE__ */ jsxs("div", {
			className: cn("flex flex-col gap-1", mode === "rail" ? "items-center" : ""),
			children: [mode === "rail" ? null : /* @__PURE__ */ jsx("span", { className: "mt-2 mb-1 h-2 w-16 rounded bg-[var(--sbc-hover)] motion-safe:animate-pulse" }), Array.from({ length: perSection }, (_, r) => /* @__PURE__ */ jsxs("span", {
				className: "flex h-[var(--sb-row-h)] items-center gap-2 px-1.5",
				children: [/* @__PURE__ */ jsx("span", { className: "size-4 shrink-0 rounded bg-[var(--sbc-hover)] motion-safe:animate-pulse" }), mode === "rail" ? null : /* @__PURE__ */ jsx("span", {
					className: "h-2.5 rounded bg-[var(--sbc-hover)] motion-safe:animate-pulse",
					style: { width: `${45 + (s * 7 + r * 13) % 35}%` }
				})]
			}, r))]
		}, s))
	});
}
//#endregion
export { NavRailList, NavSkeleton, Sidebar, SidebarNav, SidebarSearch, SidebarTrigger };
