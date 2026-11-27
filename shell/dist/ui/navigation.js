"use client";
import { useOptionalShell } from "../react/context.js";
import { useControllableState } from "../react/controllable.js";
import { useShellLink } from "../react/link.js";
import { HEADER_ICON_BUTTON } from "./header.js";
import { useEffect } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { matchActive } from "@kitora/sidebar";
import { EnsureOverlayUi, Sheet, useResolvedSurface } from "@kitora/overlay";
import { cn } from "@kitora/ui/utils";
import { Menu } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kitora/ui/accordion";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle } from "@kitora/ui/navigation-menu";
//#region src/ui/navigation.tsx
const SHEET_LINK = "flex min-h-10 items-center rounded-[var(--dk-navmenu-radius,calc(var(--radius)*0.75))] px-2 text-sm text-foreground outline-none transition-colors hover:bg-[color:var(--dk-navmenu-hover,var(--muted))] focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-muted/50 aria-[current=page]:font-medium aria-disabled:pointer-events-none aria-disabled:opacity-50 motion-reduce:transition-none";
const SHEET_SECTION_TRIGGER = "min-h-10 items-center px-2 hover:bg-[color:var(--dk-navmenu-hover,var(--muted))] hover:[text-decoration-line:none]";
const SHEET_PANEL = "ps-3 pb-1 [&_a]:no-underline";
/** Where `href` is missing, the entry's id as a fragment (as `TopNav` does). */
const hrefOf = (item) => item.href ?? `#${item.id}`;
/** The header's navigation: a `NavigationMenu` bar from `collapseBelow` up, a menu button opening a sheet of the same items (sections as an accordion) below it. */
function ShellNavigationMenu({ items, location, onNavigate, renderLink, label = "Main", collapseBelow = "md", ssrLayout = "sheet", open, defaultOpen = false, onOpenChange, expanded, defaultExpanded, onExpandedChange, menuLabel = "Menu", sheetTitle, sheetSide = "start", sheetWidth = "sm", icon, className, classNames = {} }) {
	const shell = useOptionalShell();
	const link = useShellLink(renderLink);
	const layout = useResolvedSurface({
		base: "sheet",
		[collapseBelow]: "bar"
	}, ssrLayout);
	const [isOpen, setOpen] = useControllableState({
		value: open,
		defaultValue: defaultOpen,
		onChange: onOpenChange
	});
	const path = location ?? shell?.location;
	const match = path === void 0 ? null : matchActive([{
		id: "nav",
		label: "",
		items
	}], path);
	const activeId = match?.id;
	const isCurrent = (item) => item.id === activeId;
	useEffect(() => {
		if (layout === "bar" && isOpen) setOpen(false);
	}, [
		layout,
		isOpen,
		setOpen
	]);
	if (layout === "bar") {
		const barLink = (item, inPanel) => /* @__PURE__ */ jsx(NavigationMenuLink, {
			active: isCurrent(item),
			className: cn(inPanel ? "flex-col items-start gap-0" : navigationMenuTriggerStyle(), classNames.link),
			render: (props) => /* @__PURE__ */ jsx(Fragment$1, { children: link({
				...props,
				href: hrefOf(item),
				className: typeof props.className === "string" ? props.className : void 0,
				"aria-current": isCurrent(item) ? "page" : void 0,
				"data-current": isCurrent(item) ? "" : void 0,
				onClick: (e) => {
					props.onClick?.(e);
					onNavigate?.(item, e);
				},
				children: /* @__PURE__ */ jsxs(Fragment$1, { children: [item.label, inPanel && item.description ? /* @__PURE__ */ jsx("span", {
					className: "text-xs text-muted-foreground",
					children: item.description
				}) : null] })
			}) })
		});
		return /* @__PURE__ */ jsx(NavigationMenu, {
			"aria-label": label,
			"data-shell-nav-menu": "",
			"data-layout": "bar",
			className: cn(className, classNames.root),
			children: /* @__PURE__ */ jsx(NavigationMenuList, {
				className: classNames.list,
				children: items.map((item) => item.children && item.children.length > 0 ? /* @__PURE__ */ jsxs(NavigationMenuItem, {
					value: item.id,
					children: [/* @__PURE__ */ jsx(NavigationMenuTrigger, {
						className: classNames.trigger,
						"data-current": match?.ancestors.includes(item.id) ? "" : void 0,
						children: item.label
					}), /* @__PURE__ */ jsx(NavigationMenuContent, {
						className: classNames.panel,
						children: /* @__PURE__ */ jsx("ul", {
							className: "flex flex-col gap-0.5",
							children: item.children.map((child) => /* @__PURE__ */ jsx("li", { children: barLink(child, true) }, child.id))
						})
					})]
				}, item.id) : /* @__PURE__ */ jsx(NavigationMenuItem, { children: barLink(item, false) }, item.id))
			})
		});
	}
	const sheetLink = (item) => link({
		href: hrefOf(item),
		className: cn(SHEET_LINK, classNames.sheetLink),
		"aria-current": isCurrent(item) ? "page" : void 0,
		"data-current": isCurrent(item) ? "" : void 0,
		onClick: (e) => {
			onNavigate?.(item, e);
			setOpen(false);
		},
		children: item.label
	});
	const openSections = defaultExpanded ?? (match ? match.ancestors.filter((id) => items.some((item) => item.id === id)) : []);
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Sheet, {
		name: typeof sheetTitle === "string" ? sheetTitle : label,
		title: sheetTitle ?? label,
		side: sheetSide,
		width: sheetWidth,
		open: isOpen,
		onOpenChange: (next) => setOpen(next),
		bodyClassName: cn("p-2", classNames.sheetBody),
		trigger: /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "ghost",
			size: "icon-sm",
			"aria-label": menuLabel,
			"data-shell-nav-menu": "",
			"data-layout": "sheet",
			className: cn(HEADER_ICON_BUTTON, "aria-expanded:bg-accent aria-expanded:text-foreground", className, classNames.menuButton),
			children: icon ?? /* @__PURE__ */ jsx(Menu, { "aria-hidden": true })
		}),
		children: /* @__PURE__ */ jsx("nav", {
			"aria-label": label,
			className: classNames.root,
			children: /* @__PURE__ */ jsx(Accordion, {
				value: expanded === void 0 ? void 0 : [...expanded],
				defaultValue: expanded === void 0 ? [...openSections] : void 0,
				onValueChange: (value) => onExpandedChange?.(value.map(String)),
				multiple: true,
				className: classNames.list,
				children: items.map((item) => item.children && item.children.length > 0 ? /* @__PURE__ */ jsxs(AccordionItem, {
					value: item.id,
					className: cn("border-b-0", classNames.section),
					children: [/* @__PURE__ */ jsx(AccordionTrigger, {
						className: cn(SHEET_SECTION_TRIGGER, classNames.trigger),
						children: item.label
					}), /* @__PURE__ */ jsx(AccordionContent, {
						contentClassName: cn(SHEET_PANEL, classNames.panel),
						children: /* @__PURE__ */ jsx("ul", {
							className: "flex flex-col gap-0.5",
							children: item.children.map((child) => /* @__PURE__ */ jsx("li", { children: sheetLink(child) }, child.id))
						})
					})]
				}, item.id) : /* @__PURE__ */ jsx("div", { children: sheetLink(item) }, item.id))
			})
		})
	}) });
}
//#endregion
export { ShellNavigationMenu };
