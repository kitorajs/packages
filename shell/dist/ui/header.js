"use client";
import { formatBadgeCount, initialsOf } from "../core/format.js";
import { useShell } from "../react/context.js";
import { useControllableState } from "../react/controllable.js";
import { useShellLink } from "../react/link.js";
import { useInspectorToggle, useMenuButton, useSearchTrigger } from "../react/parts.js";
import { Fragment } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { matchActive } from "@kitora/sidebar";
import { EnsureOverlayUi, Popover } from "@kitora/overlay";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { Bell, Menu, PanelLeft, PanelRight, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@kitora/ui/avatar";
import { Badge } from "@kitora/ui/badge";
import { Button } from "@kitora/ui/button";
//#region src/ui/header.tsx
/** Extra classes on the ui kit's ghost `icon-sm` Button for the header's icon buttons: muted until hovered, lit while their popup is open or the toggle is pressed. */
const HEADER_ICON_BUTTON = "text-muted-foreground hover:bg-accent hover:text-foreground data-popup-open:bg-accent data-popup-open:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground [&_svg:not([class*='size-'])]:size-4";
/** The header bar itself: a `<header>` row that holds the start, center and end parts. */
function HeaderRoot({ children, className }) {
	return /* @__PURE__ */ jsx("header", {
		"data-shell-header": "",
		className: cn("flex h-11 shrink-0 items-center gap-2 border-b bg-background px-2", className),
		children
	});
}
/** Takes the free space; long breadcrumbs truncate here. */
function HeaderStart({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-shell-header-start": "",
		className: cn("flex min-w-0 flex-1 items-center gap-2 self-stretch", className),
		children
	});
}
/** Keeps its own width beside the trailing actions (the search field). */
function HeaderCenter({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-shell-header-center": "",
		className: cn("flex min-w-0 shrink justify-end", className),
		children
	});
}
/** The trailing actions, kept at their own width (notifications, the inspector toggle, the user menu). */
function HeaderEnd({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-shell-header-end": "",
		className: cn("flex shrink-0 items-center justify-end gap-1", className),
		children
	});
}
/** The sidebar toggle on desktops; on phones (and in the top-nav layout off desktop) it opens the nav drawer. */
function ShellMenuButton({ className, icon }) {
	const { props, desktop } = useMenuButton();
	const Icon = desktop ? PanelLeft : Menu;
	return /* @__PURE__ */ jsx(Button, {
		...props,
		variant: "ghost",
		size: "icon-sm",
		className: cn(HEADER_ICON_BUTTON, className),
		children: icon ?? /* @__PURE__ */ jsx(Icon, { "aria-hidden": true })
	});
}
/** The header bar's compound parts. */
const HeaderBar = {
	Root: HeaderRoot,
	Start: HeaderStart,
	Center: HeaderCenter,
	End: HeaderEnd,
	MenuButton: ShellMenuButton
};
/** The preset bar: the menu button when the layout needs one, then the start, center and end slots. */
function ShellHeader({ start, center, end, hideMenuButton = false, className, classNames = {} }) {
	const shell = useShell();
	return /* @__PURE__ */ jsxs(HeaderBar.Root, {
		className: cn(className, classNames.root),
		children: [
			shell.regions.menuButton && !hideMenuButton ? /* @__PURE__ */ jsx(HeaderBar.MenuButton, { className: classNames.menuButton }) : null,
			/* @__PURE__ */ jsx(HeaderBar.Start, {
				className: classNames.start,
				children: start
			}),
			center ? /* @__PURE__ */ jsx(HeaderBar.Center, {
				className: classNames.center,
				children: center
			}) : null,
			end ? /* @__PURE__ */ jsx(HeaderBar.End, {
				className: classNames.end,
				children: end
			}) : null
		]
	});
}
/** A search field look-alike that opens the palette; an icon button on phones. */
function ShellSearch({ onOpen, placeholder = "Search…", hint = "⌘K", shortcut = false, binder, icon, className, classNames = {} }) {
	const { props, compact } = useSearchTrigger({
		onOpen,
		shortcut,
		binder,
		label: placeholder.replace(/…$/, "")
	});
	if (compact) return /* @__PURE__ */ jsx(Button, {
		...props,
		variant: "ghost",
		size: "icon-sm",
		className: cn(HEADER_ICON_BUTTON, className, classNames.root),
		children: icon ?? /* @__PURE__ */ jsx(Search, { "aria-hidden": true })
	});
	return /* @__PURE__ */ jsxs(Button, {
		...props,
		variant: "outline",
		size: "sm",
		className: cn("w-64 min-w-36 shrink justify-start gap-2 bg-muted/40 px-2 font-normal text-muted-foreground hover:bg-muted", className, classNames.root),
		children: [
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: cn("flex shrink-0 [&_svg]:size-3.5", classNames.icon),
				children: icon ?? /* @__PURE__ */ jsx(Search, {})
			}),
			/* @__PURE__ */ jsx("span", {
				className: cn("flex-1 truncate text-start", classNames.placeholder),
				children: placeholder
			}),
			hint ? /* @__PURE__ */ jsx("kbd", {
				className: cn("rounded border bg-background px-1 font-sans text-[10.5px] tabular-nums", classNames.hint),
				children: hint
			}) : null
		]
	});
}
const TOP_NAV_LINK = "relative flex items-center rounded-md px-2 text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-2 aria-[current=page]:after:-bottom-px aria-[current=page]:after:h-0.5 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-foreground";
/** The top-nav layout's links (desktop only; off desktop the same nav lives in the drawer). */
function TopNav({ items, onNavigate, renderLink, label = "Main", className, classNames = {} }) {
	const shell = useShell();
	const link = useShellLink(renderLink);
	if (!shell.regions.topNav) return null;
	const active = matchActive([{
		id: "top",
		label: "",
		items
	}], shell.location)?.id;
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": label,
		"data-shell-topnav": "",
		className: cn("flex h-full items-stretch gap-1", className, classNames.root),
		children: items.map((item) => {
			const current = item.id === active;
			return /* @__PURE__ */ jsx(Fragment, { children: link({
				href: item.href ?? `#${item.id}`,
				"aria-current": current ? "page" : void 0,
				"data-current": current ? "" : void 0,
				onClick: (e) => onNavigate?.(item, e),
				className: cn(TOP_NAV_LINK, classNames.link),
				children: item.label
			}) }, item.id);
		})
	});
}
/** The notifications slot: a bell with an unread badge that opens a popover holding `children`. */
function ShellNotifications({ count, children, label = "Notifications", open, defaultOpen = false, onOpenChange, formatCount = formatBadgeCount, icon, className, classNames = {} }) {
	const [isOpen, setOpen] = useControllableState({
		value: open,
		defaultValue: defaultOpen,
		onChange: onOpenChange
	});
	const badge = formatCount(count);
	const name = count > 0 ? `${label} (${count} unread)` : label;
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Popover, {
		name: label,
		open: isOpen,
		onOpenChange: (next) => setOpen(next),
		align: "end",
		sideOffset: 6,
		className: cn("w-80 max-w-[calc(100vw-16px)] p-0 text-[13px]", classNames.content),
		trigger: /* @__PURE__ */ jsxs(Button, {
			type: "button",
			variant: "ghost",
			size: "icon-sm",
			"aria-label": name,
			"data-shell-notifications": "",
			"data-unread": count > 0 ? "" : void 0,
			className: cn(HEADER_ICON_BUTTON, "aria-expanded:bg-accent aria-expanded:text-foreground", className, classNames.trigger),
			children: [icon ?? /* @__PURE__ */ jsx(Bell, { "aria-hidden": true }), badge !== "" ? /* @__PURE__ */ jsx(Badge, {
				className: cn("absolute -top-0.5 -right-0.5 h-3.5 min-w-3.5 px-0.5 py-0 text-[9px] leading-none font-semibold tabular-nums", classNames.badge),
				children: badge
			}) : null]
		}),
		children
	}) });
}
/** The account menu in the header: an avatar button and a menu of account actions. */
function ShellUserMenu({ name, email, avatarUrl, actions, open, defaultOpen = false, onOpenChange, renderAvatar, className, classNames = {} }) {
	const [isOpen, setOpen] = useControllableState({
		value: open,
		defaultValue: defaultOpen,
		onChange: onOpenChange
	});
	const initials = initialsOf(name);
	const avatar = renderAvatar ? renderAvatar({
		name,
		avatarUrl,
		initials
	}) : /* @__PURE__ */ jsxs(Avatar, {
		size: "sm",
		className: classNames.avatar,
		children: [avatarUrl ? /* @__PURE__ */ jsx(AvatarImage, {
			src: avatarUrl,
			alt: ""
		}) : null, /* @__PURE__ */ jsx(AvatarFallback, {
			className: "bg-primary/15 text-[10.5px] font-semibold text-primary",
			children: initials
		})]
	});
	return /* @__PURE__ */ jsxs(DropdownMenu, {
		open: isOpen,
		onOpenChange: (next) => setOpen(next),
		children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
			"aria-label": `Account: ${name}`,
			"data-shell-user": "",
			className: cn("grid size-7 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring", className, classNames.trigger),
			children: avatar
		}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
			align: "end",
			sideOffset: 6,
			className: cn("w-56", classNames.content),
			children: [/* @__PURE__ */ jsx(DropdownMenuGroup, { children: /* @__PURE__ */ jsxs(DropdownMenuLabel, {
				className: "flex flex-col gap-0.5 text-[13px]",
				children: [/* @__PURE__ */ jsx("span", {
					className: "font-medium text-foreground",
					children: name
				}), email ? /* @__PURE__ */ jsx(TruncatedText, {
					focusable: false,
					className: "text-[11.5px] font-normal",
					children: email
				}) : null]
			}) }), actions.map((action, i) => /* @__PURE__ */ jsxs(Fragment, { children: [action.separatorBefore || i === 0 ? /* @__PURE__ */ jsx(DropdownMenuSeparator, {}) : null, /* @__PURE__ */ jsxs(DropdownMenuItem, {
				variant: action.destructive ? "destructive" : "default",
				onClick: action.onSelect,
				className: cn("text-[13px]", classNames.item),
				children: [
					action.icon,
					action.label,
					action.shortcut ? /* @__PURE__ */ jsx(DropdownMenuShortcut, { children: action.shortcut }) : null
				]
			})] }, action.id))]
		})]
	});
}
/** Opens and closes the inspector; hidden when the shell has none. */
function ShellInspectorToggle({ label = "Details", icon, className }) {
	const props = useInspectorToggle(label);
	if (props === null) return null;
	return /* @__PURE__ */ jsx(Button, {
		...props,
		variant: "ghost",
		size: "icon-sm",
		className: cn(HEADER_ICON_BUTTON, className),
		children: icon ?? /* @__PURE__ */ jsx(PanelRight, { "aria-hidden": true })
	});
}
//#endregion
export { HEADER_ICON_BUTTON, HeaderBar, ShellHeader, ShellInspectorToggle, ShellMenuButton, ShellNotifications, ShellSearch, ShellUserMenu, TopNav };
