"use client";
import { useSidebarContext, useSidebarMode, useSidebarSelector } from "../react/context.js";
import { Glyph, NavIconView, PresenceDot } from "./parts.js";
import { SidebarMenu, SidebarMenuContent } from "./carry.js";
import { Fragment } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { DropdownMenuCheckboxItem, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/menus.tsx
function MenuActions({ actions }) {
	return actions.map((a) => /* @__PURE__ */ jsxs(Fragment, { children: [a.separatorBefore ? /* @__PURE__ */ jsx(DropdownMenuSeparator, {}) : null, /* @__PURE__ */ jsxs(DropdownMenuItem, {
		variant: a.danger ? "destructive" : "default",
		disabled: a.disabled,
		onClick: a.onSelect,
		className: "text-[13px]",
		children: [a.label, a.shortcut ? /* @__PURE__ */ jsx(DropdownMenuShortcut, { children: a.shortcut }) : null]
	})] }, a.id));
}
/** The workspace switcher (S61); see the file header. */
function WorkspaceSwitcher({ workspaces, current, onSelect, actions = [], trailing }) {
	const mode = useSidebarMode();
	const { messages } = useSidebarContext();
	const ws = workspaces.find((w) => w.id === current) ?? workspaces[0];
	if (!ws) return null;
	const rail = mode === "rail";
	return /* @__PURE__ */ jsxs("div", {
		className: "flex w-full items-center gap-1",
		children: [/* @__PURE__ */ jsxs(SidebarMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
			"aria-label": messages.switchWorkspace(ws.name),
			"data-sidebar-switcher": "",
			className: cn("flex min-w-0 items-center gap-2 rounded-md text-start outline-none hover:bg-[var(--sbc-hover)] focus-visible:ring-2 focus-visible:ring-[var(--sbc-accent)]", rail ? "size-9 justify-center" : "h-8 flex-1 px-1.5"),
			children: [/* @__PURE__ */ jsx(NavIconView, {
				icon: ws.icon,
				size: rail ? 24 : 20
			}), rail ? null : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(TruncatedText, {
				side: "bottom",
				className: "flex-1 text-[13.5px] font-semibold",
				children: ws.name
			}), /* @__PURE__ */ jsx(Glyph, {
				name: "updown",
				size: 12,
				className: "shrink-0 text-[var(--sbc-muted)]"
			})] })]
		}), /* @__PURE__ */ jsxs(SidebarMenuContent, {
			align: "start",
			className: "w-64",
			children: [
				/* @__PURE__ */ jsxs(DropdownMenuGroup, { children: [/* @__PURE__ */ jsx(DropdownMenuLabel, {
					className: "text-[11.5px]",
					children: messages.workspaces
				}), workspaces.map((w) => /* @__PURE__ */ jsxs(DropdownMenuItem, {
					onClick: () => onSelect(w.id),
					className: "gap-2 text-[13px]",
					children: [
						/* @__PURE__ */ jsx(NavIconView, {
							icon: w.icon,
							size: 20
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "flex min-w-0 flex-1 flex-col",
							children: [/* @__PURE__ */ jsx(TruncatedText, {
								side: "inline-end",
								children: w.name
							}), w.detail ? /* @__PURE__ */ jsx(TruncatedText, {
								side: "inline-end",
								tooltip: false,
								className: "text-[11px] text-muted-foreground",
								children: w.detail
							}) : null]
						}),
						w.id === current ? /* @__PURE__ */ jsx(Glyph, {
							name: "check",
							size: 13
						}) : w.shortcut ? /* @__PURE__ */ jsx(DropdownMenuShortcut, { children: w.shortcut }) : null
					]
				}, w.id))] }),
				actions.length > 0 ? /* @__PURE__ */ jsx(DropdownMenuSeparator, {}) : null,
				/* @__PURE__ */ jsx(MenuActions, { actions })
			]
		})] }), rail ? null : trailing]
	});
}
/** The user and account menu (S62). */
function UserMenu({ name, email, avatar, presence, status, actions = [] }) {
	const mode = useSidebarMode();
	const { messages } = useSidebarContext();
	const rail = mode === "rail";
	return /* @__PURE__ */ jsxs(SidebarMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
		"aria-label": messages.account(name),
		"data-sidebar-user": "",
		className: cn("flex min-w-0 items-center gap-2 rounded-md text-start outline-none hover:bg-[var(--sbc-hover)] focus-visible:ring-2 focus-visible:ring-[var(--sbc-accent)]", rail ? "size-9 justify-center" : "h-9 w-full px-1.5"),
		children: [/* @__PURE__ */ jsxs("span", {
			className: "relative inline-flex shrink-0",
			children: [/* @__PURE__ */ jsx(NavIconView, {
				icon: avatar,
				size: rail ? 24 : 24,
				className: "rounded-full"
			}), presence ? /* @__PURE__ */ jsx(PresenceDot, { presence }) : null]
		}), rail ? null : /* @__PURE__ */ jsxs("span", {
			className: "flex min-w-0 flex-1 flex-col",
			children: [/* @__PURE__ */ jsx(TruncatedText, {
				side: "top",
				className: "text-[13px] font-medium",
				children: name
			}), status ? /* @__PURE__ */ jsx(TruncatedText, {
				side: "bottom",
				tooltip: false,
				className: "text-[11px] text-[var(--sbc-muted)]",
				children: status
			}) : null]
		})]
	}), /* @__PURE__ */ jsxs(SidebarMenuContent, {
		align: "start",
		side: rail ? "right" : "top",
		className: "w-60",
		children: [
			/* @__PURE__ */ jsx(DropdownMenuGroup, { children: /* @__PURE__ */ jsxs(DropdownMenuLabel, {
				className: "flex flex-col gap-0.5 text-[13px]",
				children: [/* @__PURE__ */ jsx("span", {
					className: "font-medium text-foreground",
					children: name
				}), email ? /* @__PURE__ */ jsx("span", {
					className: "text-[11.5px] font-normal",
					children: email
				}) : null]
			}) }),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			/* @__PURE__ */ jsx(MenuActions, { actions })
		]
	})] });
}
/** A primary action (S64): "New task", "Compose"; an icon button in the rail. */
function PrimaryAction({ label, icon, onClick, shortcut }) {
	const rail = useSidebarMode() === "rail";
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		onClick,
		"aria-label": rail ? label : void 0,
		"data-sidebar-primary": "",
		className: cn("flex items-center gap-2 rounded-md bg-[var(--sbc-accent)] font-medium text-white shadow-sm outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[var(--sbc-accent)] focus-visible:ring-offset-1", rail ? "size-9 justify-center" : "h-7 w-full px-2 text-[13px]"),
		children: [
			/* @__PURE__ */ jsx(NavIconView, {
				icon,
				size: 15
			}),
			rail ? null : /* @__PURE__ */ jsx("span", {
				className: "flex-1 text-start",
				children: label
			}),
			rail || !shortcut ? null : /* @__PURE__ */ jsx("kbd", {
				className: "font-sans text-[10.5px] opacity-75",
				children: shortcut
			})
		]
	});
}
/**
* "Customise sidebar" (S131): a menu of the nav's labelled sections, each a
* checkbox that shows or hides it. Hidden sections live in the sidebar state
* (`hiddenSections`), so the choice persists with the rest of the snapshot and
* every layout (panel, rail, sheet) honours it.
*/
function CustomiseSidebarMenu({ nav, locked = [], className }) {
	const { store, messages, announce } = useSidebarContext();
	const mode = useSidebarMode();
	const hidden = useSidebarSelector((s) => s.hiddenSections);
	const rail = mode === "rail";
	const sections = nav.filter((s) => s.label !== "");
	return /* @__PURE__ */ jsxs(SidebarMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
		"aria-label": messages.customise,
		"data-sidebar-customise": "",
		className: cn("flex items-center gap-2 rounded-md text-[13px] text-[var(--sbc-muted)] outline-none hover:bg-[var(--sbc-hover)] hover:text-[var(--sbc-fg)] focus-visible:ring-2 focus-visible:ring-[var(--sbc-accent)]", rail ? "size-9 justify-center" : "h-7 w-full px-1.5", className),
		children: [/* @__PURE__ */ jsx(Glyph, {
			name: "sliders",
			size: 14
		}), rail ? null : /* @__PURE__ */ jsx("span", {
			className: "flex-1 truncate text-start",
			children: messages.customise
		})]
	}), /* @__PURE__ */ jsx(SidebarMenuContent, {
		align: "start",
		side: rail ? "right" : "top",
		className: "w-56",
		children: /* @__PURE__ */ jsxs(DropdownMenuGroup, { children: [/* @__PURE__ */ jsx(DropdownMenuLabel, {
			className: "text-[11.5px]",
			children: messages.sections
		}), sections.map((section) => {
			const shown = !hidden.includes(section.id);
			return /* @__PURE__ */ jsx(DropdownMenuCheckboxItem, {
				checked: shown,
				disabled: locked.includes(section.id),
				closeOnClick: false,
				onCheckedChange: (next) => {
					store.dispatch({
						type: "set-section-hidden",
						id: section.id,
						hidden: !next
					});
					announce(next ? messages.sectionShown(section.label) : messages.sectionHidden(section.label));
				},
				className: "text-[13px]",
				children: section.label
			}, section.id);
		})] })
	})] });
}
//#endregion
export { CustomiseSidebarMenu, PrimaryAction, UserMenu, WorkspaceSwitcher };
