"use client";
import { POPUP_ARROW_CLASS, POPUP_BACKDROP_CLASS, asChildProp, cn, splitPositionerProps } from "./utils.js";
import { IconName } from "./icon-name.js";
import { CONTEXT_MENU_CHOICE_ITEM_CLASS, CONTEXT_MENU_INDICATOR_CLASS, CONTEXT_MENU_ITEM_CLASS, CONTEXT_MENU_SHORTCUT_CLASS, CONTEXT_MENU_SUB_TRIGGER_CLASS, MENU_FILTER_CLEAR_CLASS, MENU_FILTER_EMPTY_CLASS, MENU_FILTER_INPUT_CLASS, MENU_FILTER_LAYOUT_CLASS, MENU_LABEL_CLASS, MENU_SEPARATOR_CLASS } from "./menu-styles.js";
import { ContextMenu as ContextMenu$1 } from "@kitora/primitives/react";
import "react";
import { CheckIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/context-menu.tsx
/** A menu that opens at the pointer on right-click or long press over its trigger; `ContextMenu.Root` from @kitora/primitives. */
function ContextMenu({ ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Root, {
		"data-slot": "context-menu",
		...props
	});
}
/** Moves the context menu's popup to the end of the document (or into `container`). */
function ContextMenuPortal({ ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Portal, {
		"data-slot": "context-menu-portal",
		...props
	});
}
/** The area that opens the context menu on right-click or long press; takes `asChild` as well as `render`. */
function ContextMenuTrigger({ className, asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Trigger, {
		"data-slot": "context-menu-trigger",
		className: cn("select-none", className),
		...props,
		...asChildProp(asChild, children)
	});
}
/** An overlay behind the menu. A right-click on it never shows the browser's own menu. */
function ContextMenuBackdrop({ className, ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Backdrop, {
		"data-slot": "context-menu-backdrop",
		className: cn(POPUP_BACKDROP_CLASS, className),
		...props
	});
}
/** An arrow on the menu pointing at the point it opened at (`arrow` on `ContextMenuContent` adds it). */
function ContextMenuArrow({ className, ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Arrow, {
		"data-slot": "context-menu-arrow",
		className: cn(POPUP_ARROW_CLASS, className),
		...props
	});
}
/** The context menu's popup, portalled and positioned at the point it opened at, with an optional backdrop and arrow. */
function ContextMenuContent({ className, align = "start", alignOffset = 4, side = "inline-end", sideOffset = 0, backdrop = false, arrow = false, container, children, ...rest }) {
	const [positionerProps, props] = splitPositionerProps(rest);
	return /* @__PURE__ */ jsxs(ContextMenu$1.Portal, {
		container,
		children: [backdrop ? /* @__PURE__ */ jsx(ContextMenuBackdrop, {}) : null, /* @__PURE__ */ jsxs(ContextMenu$1.Positioner, {
			className: "isolate z-50 outline-none",
			align,
			alignOffset,
			side,
			sideOffset,
			...positionerProps,
			children: [/* @__PURE__ */ jsx(ContextMenu$1.Popup, {
				"data-slot": "context-menu-content",
				className: cn(MENU_FILTER_LAYOUT_CLASS, "z-50 max-h-(--available-height) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-[var(--dk-menu-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] p-1 text-popover-foreground shadow-[shadow:var(--dk-menu-shadow,0_2px_4px_-1px_rgb(0_0_0/0.06),0_4px_8px_-2px_rgb(0_0_0/0.06))] ring-1 ring-foreground/10 duration-100 outline-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-start-2 data-[side=inline-start]:slide-in-from-end-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-motion-scale,0.95)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-motion-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-motion-scale,0.95)]", className),
				...props,
				children
			}), arrow ? /* @__PURE__ */ jsx(ContextMenuArrow, {}) : null]
		})]
	});
}
/** Groups related context menu items, named by a `ContextMenuLabel` inside it. */
function ContextMenuGroup({ ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Group, {
		"data-slot": "context-menu-group",
		...props
	});
}
/** A muted heading that names a context menu group. */
function ContextMenuLabel({ className, inset, ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.GroupLabel, {
		"data-slot": "context-menu-label",
		"data-inset": inset,
		className: cn(MENU_LABEL_CLASS, className),
		...props
	});
}
/** One action in the context menu; runs on a press or Enter and closes the menu. */
function ContextMenuItem({ className, inset, variant = "default", ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Item, {
		"data-slot": "context-menu-item",
		"data-inset": inset,
		"data-variant": variant,
		className: cn(CONTEXT_MENU_ITEM_CLASS, className),
		...props
	});
}
/** A link in the menu (an `<a>`): navigates, and leaves the menu open unless `closeOnClick`. Render your router's link with `render`. */
function ContextMenuLinkItem({ className, inset, ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.LinkItem, {
		"data-slot": "context-menu-link-item",
		"data-inset": inset,
		className: cn(CONTEXT_MENU_ITEM_CLASS, className),
		...props
	});
}
/** A submenu inside the context menu: a `ContextMenuSubTrigger` and its `ContextMenuSubContent`. */
function ContextMenuSub({ ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.SubmenuRoot, {
		"data-slot": "context-menu-sub",
		...props
	});
}
/** The row that opens a submenu, with a chevron at its end. */
function ContextMenuSubTrigger({ className, inset, children, ...props }) {
	return /* @__PURE__ */ jsxs(ContextMenu$1.SubmenuTrigger, {
		"data-slot": "context-menu-sub-trigger",
		"data-inset": inset,
		className: cn(CONTEXT_MENU_SUB_TRIGGER_CLASS, className),
		...props,
		children: [children, /* @__PURE__ */ jsx(ChevronRightIcon, { className: "ms-auto rtl:rotate-180" })]
	});
}
/** The submenu's popup, placed beside its trigger; takes the same props as `ContextMenuContent`. */
function ContextMenuSubContent({ ...props }) {
	return /* @__PURE__ */ jsx(ContextMenuContent, {
		"data-slot": "context-menu-sub-content",
		className: "shadow-lg",
		side: "inline-end",
		...props
	});
}
/** A context menu row that toggles on and off, with a check mark while it is on. */
function ContextMenuCheckboxItem({ className, children, checked, inset, ...props }) {
	return /* @__PURE__ */ jsxs(ContextMenu$1.CheckboxItem, {
		"data-slot": "context-menu-checkbox-item",
		"data-inset": inset,
		className: cn(CONTEXT_MENU_CHOICE_ITEM_CLASS, className),
		checked,
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: CONTEXT_MENU_INDICATOR_CLASS,
			children: /* @__PURE__ */ jsx(ContextMenu$1.CheckboxItemIndicator, { children: /* @__PURE__ */ jsx(CheckIcon, {}) })
		}), children]
	});
}
/** A set of `ContextMenuRadioItem`s of which one is chosen; holds the chosen value. */
function ContextMenuRadioGroup({ ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.RadioGroup, {
		"data-slot": "context-menu-radio-group",
		...props
	});
}
/** One choice in a context menu radio group, with a check mark while it is chosen. */
function ContextMenuRadioItem({ className, children, inset, ...props }) {
	return /* @__PURE__ */ jsxs(ContextMenu$1.RadioItem, {
		"data-slot": "context-menu-radio-item",
		"data-inset": inset,
		className: cn(CONTEXT_MENU_CHOICE_ITEM_CLASS, className),
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: CONTEXT_MENU_INDICATOR_CLASS,
			children: /* @__PURE__ */ jsx(ContextMenu$1.RadioItemIndicator, { children: /* @__PURE__ */ jsx(CheckIcon, {}) })
		}), children]
	});
}
/** A thin rule between context menu items or groups. */
function ContextMenuSeparator({ className, ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Separator, {
		"data-slot": "context-menu-separator",
		className: cn(MENU_SEPARATOR_CLASS, className),
		...props
	});
}
/** A row's keyboard shortcut hint, at the row's end. */
function ContextMenuShortcut({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "context-menu-shortcut",
		className: cn(CONTEXT_MENU_SHORTCUT_CLASS, className),
		...props
	});
}
/** Makes the menu inside it searchable (`value` / `defaultValue` / `onValueChange`, `autoHighlight`, `filter`, `locale`). Renders nothing. */
function ContextMenuFilterProvider(props) {
	return /* @__PURE__ */ jsx(ContextMenu$1.FilterProvider, { ...props });
}
/** The filter's text box, above the items. Give it an `aria-label` (and a `placeholder`) that says what it searches. */
function ContextMenuInput({ className, ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Input, {
		"data-slot": "context-menu-input",
		className: cn(MENU_FILTER_INPUT_CLASS, className),
		...props
	});
}
/** Clears the text (shown only while there is text). `label` names it for assistive tech. */
function ContextMenuClear({ className, children, label = "Clear search", ...props }) {
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(ContextMenu$1.Clear, {
			"data-slot": "context-menu-clear",
			"aria-label": label,
			className: cn(MENU_FILTER_CLEAR_CLASS, className),
			...props,
			children: children ?? /* @__PURE__ */ jsx(XIcon, { "aria-hidden": true })
		})
	});
}
/** The message while nothing matches, below the items. */
function ContextMenuEmpty({ className, ...props }) {
	return /* @__PURE__ */ jsx(ContextMenu$1.Empty, {
		"data-slot": "context-menu-empty",
		className: cn(MENU_FILTER_EMPTY_CLASS, className),
		...props
	});
}
//#endregion
export { ContextMenu, ContextMenuArrow, ContextMenuBackdrop, ContextMenuCheckboxItem, ContextMenuClear, ContextMenuContent, ContextMenuEmpty, ContextMenuFilterProvider, ContextMenuGroup, ContextMenuInput, ContextMenuItem, ContextMenuLabel, ContextMenuLinkItem, ContextMenuPortal, ContextMenuRadioGroup, ContextMenuRadioItem, ContextMenuSeparator, ContextMenuShortcut, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuTrigger };
