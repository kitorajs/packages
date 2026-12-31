"use client";
import { badgeText } from "../core/badge.js";
import { useSidebarContext } from "../react/context.js";
import { useSidebarAppearance } from "../react/layout.js";
import { NAV_CONTROL_ATTR, NAV_MENU_TRIGGER_ATTR, NAV_TOGGLE_ATTR } from "../react/nav-tree.js";
import { Glyph, NavBadgeView, NavIconView, PresenceDot, SIDEBAR_MARK_CLASS } from "./parts.js";
import { SidebarMenu, SidebarMenuContent } from "./carry.js";
import { Fragment, useEffect, useRef } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger } from "@kitora/ui/context-menu";
import { DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { Highlight } from "@kitora/ui/highlight";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/nav-row.tsx
/** Whether item `row` shows the create button under `createOn`. */
function showsCreate(createOn, row, state) {
	if (createOn === "all") return true;
	if (typeof createOn === "function") return createOn(row, state);
	return state.hasChildren;
}
/** Whether section header `row` shows the create button under `createOnSections`. */
function showsSectionCreate(createOnSections, row, state) {
	if (typeof createOnSections === "function") return createOnSections(row, state);
	return createOnSections ?? true;
}
const CONTROL = { [NAV_CONTROL_ATTR]: "" };
/** The tree row a cut label belongs to: resting the pointer on it or focusing it shows the whole label. */
const ROW_HOST = "[data-nav-row]";
/** Skeleton bar widths, % of the row, cycled per row (S71). */
const SKELETON_WIDTHS = [
	62,
	48,
	74,
	55
];
function ActionItems({ actions, kind }) {
	return actions.map((a) => /* @__PURE__ */ jsxs(Fragment, { children: [a.separatorBefore ? kind === "dropdown" ? /* @__PURE__ */ jsx(DropdownMenuSeparator, {}) : /* @__PURE__ */ jsx(ContextMenuSeparator, {}) : null, kind === "dropdown" ? /* @__PURE__ */ jsxs(DropdownMenuItem, {
		variant: a.danger ? "destructive" : "default",
		disabled: a.disabled,
		onClick: a.onSelect,
		className: "text-[13px]",
		children: [a.label, a.shortcut ? /* @__PURE__ */ jsx(DropdownMenuShortcut, { children: a.shortcut }) : null]
	}) : /* @__PURE__ */ jsxs(ContextMenuItem, {
		variant: a.danger ? "destructive" : "default",
		disabled: a.disabled,
		onClick: a.onSelect,
		className: "text-[13px]",
		children: [a.label, a.shortcut ? /* @__PURE__ */ jsx(ContextMenuShortcut, { children: a.shortcut }) : null]
	})] }, a.id));
}
/** The hover "…" menu button (S47). */
function MoreMenu({ actions, label }) {
	const { messages } = useSidebarContext();
	if (actions.length === 0) return null;
	return /* @__PURE__ */ jsxs(SidebarMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		...CONTROL,
		tabIndex: -1,
		"aria-label": messages.moreActions(label),
		className: "grid size-5 place-items-center rounded text-[var(--sbc-muted)] hover:bg-[var(--sbc-hover)] hover:text-[var(--sbc-fg)]",
		children: /* @__PURE__ */ jsx(Glyph, {
			name: "more",
			size: 14
		})
	}), /* @__PURE__ */ jsx(SidebarMenuContent, {
		align: "start",
		className: "w-auto min-w-44",
		children: /* @__PURE__ */ jsx(ActionItems, {
			actions,
			kind: "dropdown"
		})
	})] });
}
function RenameInput({ value, onCommit, onCancel }) {
	const { messages } = useSidebarContext();
	const ref = useRef(null);
	useEffect(() => {
		ref.current?.focus();
		ref.current?.select();
	}, []);
	return /* @__PURE__ */ jsx("input", {
		ref,
		defaultValue: value,
		"aria-label": messages.rename,
		"data-nav-rename": "",
		className: "h-[calc(var(--sb-row-h)-6px)] min-w-0 flex-1 rounded border border-[var(--sbc-accent)] bg-[var(--sbc-content-bg)] px-1 text-[13px] text-[var(--sbc-fg)] outline-none",
		onKeyDown: (e) => {
			e.stopPropagation();
			if (e.key === "Enter") onCommit(e.currentTarget.value);
			else if (e.key === "Escape") onCancel();
		},
		onBlur: (e) => onCommit(e.currentTarget.value)
	});
}
/** Wraps a row's box in its right-click menu (when it has actions). */
function WithContextMenu({ actions, label, children }) {
	const { messages } = useSidebarContext();
	if (actions.length === 0) return /* @__PURE__ */ jsx("div", {
		[NAV_MENU_TRIGGER_ATTR]: "",
		children
	});
	return /* @__PURE__ */ jsxs(ContextMenu, { children: [/* @__PURE__ */ jsx(ContextMenuTrigger, {
		[NAV_MENU_TRIGGER_ATTR]: "",
		className: "block select-none",
		children
	}), /* @__PURE__ */ jsx(ContextMenuContent, {
		"aria-label": messages.actionsFor(label),
		"data-sidebar-menu": "",
		className: "min-w-48",
		children: /* @__PURE__ */ jsx(ActionItems, {
			actions,
			kind: "context"
		})
	})] });
}
/** The active row's marker per `activeRow` (SidebarLayout): the full-height bar (`bar`) or a short centred pill (`pill`); `fill` draws none. */
const ACTIVE_MARK_CLASS = {
	bar: "absolute inset-y-1.5 start-0 w-[3px] rounded-full bg-[var(--sbc-accent)]",
	pill: "absolute top-1/2 start-0 h-4 w-[3px] -translate-y-1/2 rounded-full bg-[var(--sbc-accent)]"
};
/** The active row's fill: the accent tint, or for `pill` a neutral one (a host's --sb-active-bg wins either way). */
const ACTIVE_FILL_CLASS = {
	bar: "bg-[var(--sbc-active-bg)]",
	fill: "bg-[var(--sbc-active-bg)]",
	pill: "bg-[var(--sb-active-bg,color-mix(in_oklab,var(--sbc-fg)_8%,transparent))]"
};
/** The styled row; pass as `renderRow={(row, state) => <NavRowView row={row} state={state} />}` or use `SidebarNav`. */
function NavRowView({ row, state, options = {} }) {
	const { messages } = useSidebarContext();
	const { activeRow } = useSidebarAppearance();
	const box = "group/row relative flex h-[var(--sb-row-h)] items-center gap-1.5 rounded-[var(--sb-radius)] border-y border-transparent bg-clip-padding pe-1 text-[13px] leading-none";
	if (row.kind === "section") {
		const label = row.section.label;
		return /* @__PURE__ */ jsx(WithContextMenu, {
			actions: state.actions,
			label,
			children: /* @__PURE__ */ jsxs("div", {
				"data-nav-rowbox": "",
				style: { marginTop: 8 },
				className: cn(box, "ps-1.5 text-[11.5px] font-medium tracking-[0.01em] text-[var(--sbc-muted)] hover:bg-[var(--sbc-hover)] group-focus-visible/tree:ring-0 [[data-nav-row]:focus-visible_&]:ring-2 [[data-nav-row]:focus-visible_&]:ring-[var(--sbc-accent)]"),
				children: [
					/* @__PURE__ */ jsx("span", {
						[NAV_TOGGLE_ATTR]: "",
						"aria-hidden": "true",
						className: "grid size-4 place-items-center",
						children: /* @__PURE__ */ jsx(Glyph, {
							name: "chevron",
							size: 11,
							className: cn("transition-transform rtl:-scale-x-100", state.expanded && "rotate-90 rtl:rotate-90")
						})
					}),
					/* @__PURE__ */ jsx(TruncatedText, {
						host: ROW_HOST,
						side: "inline-end",
						className: "flex-1",
						children: label
					}),
					!state.expanded ? /* @__PURE__ */ jsx(NavBadgeView, { badge: state.badge }) : null,
					/* @__PURE__ */ jsxs("span", {
						className: cn("ms-auto flex items-center gap-0.5 opacity-0 group-hover/row:opacity-100 [[data-nav-row]:focus-visible_&]:opacity-100 has-[[data-popup-open]]:opacity-100"),
						children: [options.onCreate && showsSectionCreate(options.createOnSections, row, state) ? /* @__PURE__ */ jsx("button", {
							type: "button",
							...CONTROL,
							tabIndex: -1,
							"aria-label": options.createLabel?.(row) ?? messages.newIn(label),
							onClick: () => options.onCreate?.(row),
							className: "grid size-5 place-items-center rounded text-[var(--sbc-muted)] hover:bg-[var(--sbc-hover)] hover:text-[var(--sbc-fg)]",
							children: /* @__PURE__ */ jsx(Glyph, {
								name: "plus",
								size: 13
							})
						}) : null, /* @__PURE__ */ jsx(MoreMenu, {
							actions: state.actions,
							label
						})]
					})
				]
			})
		});
	}
	const pad = 6 + (row.depth - 1) * state.indent + 20;
	const focusRing = "[[data-nav-row]:focus-visible_&]:ring-2 [[data-nav-row]:focus-visible_&]:ring-[var(--sbc-accent)]";
	if (row.kind === "loading") return /* @__PURE__ */ jsxs("div", {
		"data-nav-rowbox": "",
		"data-nav-skeleton": "",
		"aria-hidden": "true",
		className: cn(box, "gap-2"),
		style: { paddingInlineStart: 6 + (row.depth - 1) * state.indent },
		children: [/* @__PURE__ */ jsx("span", { className: "size-4 shrink-0 rounded bg-[var(--sbc-hover)] motion-safe:animate-pulse" }), /* @__PURE__ */ jsx("span", {
			className: "h-2.5 rounded bg-[var(--sbc-hover)] motion-safe:animate-pulse",
			style: { width: `${SKELETON_WIDTHS[row.index % SKELETON_WIDTHS.length]}%` }
		})]
	});
	if (row.kind === "error") return /* @__PURE__ */ jsxs("div", {
		"data-nav-rowbox": "",
		"data-nav-error": "",
		className: cn(box, "cursor-pointer text-[12.5px] text-[color-mix(in_oklab,var(--sb-mention)_65%,var(--sbc-fg))] hover:bg-[var(--sbc-hover)]", focusRing),
		style: { paddingInlineStart: pad - 20 },
		children: [
			/* @__PURE__ */ jsx(Glyph, {
				name: "alert",
				size: 13,
				className: "shrink-0"
			}),
			/* @__PURE__ */ jsx(TruncatedText, {
				host: ROW_HOST,
				side: "inline-end",
				className: "flex-1",
				children: row.text || messages.loadFailed
			}),
			/* @__PURE__ */ jsx("span", {
				className: "shrink-0 rounded px-1.5 text-[11.5px] font-medium text-[var(--sbc-fg)] ring-1 ring-[var(--sbc-border)]",
				children: messages.retry
			})
		]
	});
	if (row.kind === "more" || row.kind === "empty") return /* @__PURE__ */ jsx("div", {
		"data-nav-rowbox": "",
		className: cn(box, "text-[12.5px] text-[var(--sbc-muted)]", (row.kind === "more" || row.kind === "empty" && row.action) && cn("cursor-pointer hover:bg-[var(--sbc-hover)] hover:text-[var(--sbc-fg)]", focusRing)),
		style: { paddingInlineStart: pad },
		children: row.kind === "more" ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Glyph, {
			name: "updown",
			size: 12
		}), row.showingAll ? messages.showLess : messages.showMore(row.hidden)] }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(TruncatedText, {
			host: ROW_HOST,
			side: "inline-end",
			className: "italic",
			children: row.text
		}), row.action ? /* @__PURE__ */ jsxs("span", {
			"data-nav-empty-action": "",
			className: "ms-auto flex shrink-0 items-center gap-1 font-medium text-[var(--sbc-accent)]",
			children: [/* @__PURE__ */ jsx(Glyph, {
				name: "plus",
				size: 12
			}), row.action]
		}) : null] })
	});
	const { item } = row;
	const unread = item.badge?.unread === true || (item.badge?.mentions ?? 0) > 0;
	const words = badgeText(state.badge);
	const chevronSlot = state.nested || row.depth > 1;
	return /* @__PURE__ */ jsx(WithContextMenu, {
		actions: state.actions,
		label: item.label,
		children: /* @__PURE__ */ jsxs("div", {
			"data-nav-rowbox": "",
			className: cn(box, "cursor-pointer text-[var(--sbc-fg)]", state.active ? cn(ACTIVE_FILL_CLASS[activeRow], "font-medium text-[var(--sbc-active-fg)]") : "hover:bg-[var(--sbc-hover)]", item.muted && !state.active && "text-[var(--sbc-muted)]", item.disabled && "cursor-not-allowed opacity-50", state.isDragging && "opacity-40", "[[data-nav-row]:focus-visible_&]:ring-2 [[data-nav-row]:focus-visible_&]:ring-[var(--sbc-accent)] [[data-nav-row]:focus-visible_&]:ring-inset"),
			style: { paddingInlineStart: 6 + (row.depth - 1) * state.indent },
			children: [
				state.active && activeRow !== "fill" ? /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					"data-nav-active-bar": activeRow,
					className: ACTIVE_MARK_CLASS[activeRow]
				}) : null,
				chevronSlot ? /* @__PURE__ */ jsx("span", {
					[NAV_TOGGLE_ATTR]: "",
					"aria-hidden": "true",
					className: cn("grid size-4 shrink-0 place-items-center rounded text-[var(--sbc-muted)]", state.hasChildren && "hover:bg-[var(--sbc-hover)] hover:text-[var(--sbc-fg)]"),
					children: state.hasChildren ? /* @__PURE__ */ jsx(Glyph, {
						name: "chevron",
						size: 11,
						className: cn("transition-transform rtl:-scale-x-100", state.expanded && "rotate-90 rtl:rotate-90")
					}) : null
				}) : null,
				item.icon ? /* @__PURE__ */ jsxs("span", {
					className: "relative inline-flex shrink-0",
					children: [/* @__PURE__ */ jsx(NavIconView, {
						icon: item.icon,
						color: item.color,
						size: 16,
						className: cn(!state.active && "text-[var(--sbc-muted)] group-hover/row:text-[var(--sbc-fg)]")
					}), item.presence ? /* @__PURE__ */ jsx(PresenceDot, { presence: item.presence }) : null]
				}) : item.color ? /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					className: "size-2.5 shrink-0 rounded-[3px]",
					style: { background: item.color }
				}) : null,
				state.renaming ? /* @__PURE__ */ jsx(RenameInput, {
					value: item.label,
					onCommit: state.commitRename,
					onCancel: state.cancelRename
				}) : /* @__PURE__ */ jsxs("span", {
					className: cn("flex min-w-0 flex-1 flex-col justify-center", unread && !item.muted && "font-semibold"),
					children: [state.link({
						className: "pointer-events-none flex min-w-0 outline-none",
						children: /* @__PURE__ */ jsx(TruncatedText, {
							host: ROW_HOST,
							side: "inline-end",
							content: item.label,
							children: words ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
								"aria-hidden": "true",
								children: /* @__PURE__ */ jsx(Highlight, {
									text: item.label,
									ranges: state.ranges,
									variant: "none",
									markClassName: SIDEBAR_MARK_CLASS
								})
							}), /* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: `${item.label}, ${words}`
							})] }) : /* @__PURE__ */ jsx(Highlight, {
								text: item.label,
								ranges: state.ranges,
								variant: "none",
								markClassName: SIDEBAR_MARK_CLASS
							})
						})
					}), item.description ? /* @__PURE__ */ jsx(TruncatedText, {
						host: ROW_HOST,
						side: "bottom",
						className: "pt-0.5 text-[11px] font-normal text-[var(--sbc-muted)]",
						children: item.description
					}) : null]
				}),
				item.external ? /* @__PURE__ */ jsx(Glyph, {
					name: "external",
					size: 11,
					className: "shrink-0 text-[var(--sbc-faint)]"
				}) : null,
				item.shortcut ? /* @__PURE__ */ jsx("kbd", {
					className: "shrink-0 font-sans text-[10.5px] tracking-wider text-[var(--sbc-muted)] group-hover/row:hidden",
					children: item.shortcut
				}) : null,
				/* @__PURE__ */ jsx("span", {
					className: cn("flex items-center gap-1", !state.renaming && "group-hover/row:hidden has-[[data-popup-open]]:hidden [[data-nav-row]:focus-visible_&]:hidden"),
					children: /* @__PURE__ */ jsx(NavBadgeView, { badge: state.badge })
				}),
				!state.renaming ? /* @__PURE__ */ jsxs("span", {
					className: "relative z-10 ms-auto hidden items-center gap-0.5 group-hover/row:flex has-[[data-popup-open]]:flex [[data-nav-row]:focus-visible_&]:flex",
					children: [/* @__PURE__ */ jsx(MoreMenu, {
						actions: state.actions,
						label: item.label
					}), options.onCreate && showsCreate(options.createOn, row, state) ? /* @__PURE__ */ jsx("button", {
						type: "button",
						...CONTROL,
						tabIndex: -1,
						"aria-label": options.createLabel?.(row) ?? messages.newIn(item.label),
						onClick: () => options.onCreate?.(row),
						className: "grid size-5 place-items-center rounded text-[var(--sbc-muted)] hover:bg-[var(--sbc-hover)] hover:text-[var(--sbc-fg)]",
						children: /* @__PURE__ */ jsx(Glyph, {
							name: "plus",
							size: 13
						})
					}) : null]
				}) : null
			]
		})
	});
}
//#endregion
export { NavRowView };
