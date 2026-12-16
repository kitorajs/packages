"use client";
import { POPUP_ARROW_CLASS, POPUP_BACKDROP_CLASS, POPUP_VIEWPORT_CLASS, asChildProp, cn, splitPositionerProps } from "./utils.js";
import { IconName } from "./icon-name.js";
import { DROPDOWN_MENU_CHOICE_ITEM_CLASS, DROPDOWN_MENU_INDICATOR_CLASS, DROPDOWN_MENU_ITEM_CLASS, DROPDOWN_MENU_SHORTCUT_CLASS, DROPDOWN_MENU_SUB_TRIGGER_CLASS, MENU_FILTER_CLEAR_CLASS, MENU_FILTER_EMPTY_CLASS, MENU_FILTER_INPUT_CLASS, MENU_FILTER_LAYOUT_CLASS, MENU_LABEL_CLASS, MENU_SEPARATOR_CLASS } from "./menu-styles.js";
import { Menu } from "@kitora/primitives/react";
import * as React from "react";
import { CheckIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/dropdown-menu.tsx
/** A menu of actions that opens from a trigger button; `Menu.Root` from @kitora/primitives. */
function DropdownMenu({ ...props }) {
	return /* @__PURE__ */ jsx(Menu.Root, {
		"data-slot": "dropdown-menu",
		...props
	});
}
/** Moves the menu's popup to the end of the document (or into `container`). */
function DropdownMenuPortal({ ...props }) {
	return /* @__PURE__ */ jsx(Menu.Portal, {
		"data-slot": "dropdown-menu-portal",
		...props
	});
}
/** The button that opens the menu; takes `asChild` as well as `render`. */
function DropdownMenuTrigger({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Menu.Trigger, {
		"data-slot": "dropdown-menu-trigger",
		...props,
		...asChildProp(asChild, children)
	});
}
/** An overlay behind the menu. */
function DropdownMenuBackdrop({ className, ...props }) {
	return /* @__PURE__ */ jsx(Menu.Backdrop, {
		"data-slot": "dropdown-menu-backdrop",
		className: cn(POPUP_BACKDROP_CLASS, className),
		...props
	});
}
/** An arrow on the menu pointing at its trigger (`arrow` on `DropdownMenuContent` adds it). */
function DropdownMenuArrow({ className, ...props }) {
	return /* @__PURE__ */ jsx(Menu.Arrow, {
		"data-slot": "dropdown-menu-arrow",
		className: cn(POPUP_ARROW_CLASS, className),
		...props
	});
}
/** The items of a menu opened by several triggers: they animate between them (`morph` on `DropdownMenuContent` adds it). */
function DropdownMenuViewport({ className, ...props }) {
	return /* @__PURE__ */ jsx(Menu.Viewport, {
		"data-slot": "dropdown-menu-viewport",
		className: cn(POPUP_VIEWPORT_CLASS, className),
		...props
	});
}
/**
* The menu's popup, portalled and placed against its trigger, with an optional backdrop, arrow and morph between triggers. It is as wide as
* its items (at least 8rem and the trigger's width) up to 20rem or the room the screen has, so an item's description wraps onto more lines
* instead of running past the edge, even from a small "…" trigger at the screen's edge. A host that wants another width passes a class.
*/
function DropdownMenuContent({ align = "start", alignOffset = 0, side = "bottom", sideOffset = 4, container, className, backdrop = false, arrow = false, morph = false, children, ...rest }) {
	const [positionerProps, props] = splitPositionerProps(rest);
	return /* @__PURE__ */ jsxs(Menu.Portal, {
		container,
		children: [backdrop ? /* @__PURE__ */ jsx(DropdownMenuBackdrop, {}) : null, /* @__PURE__ */ jsxs(Menu.Positioner, {
			className: cn("isolate z-50 outline-none", morph && "h-(--positioner-height) w-(--positioner-width) transition-[top,left,right,bottom,transform,width,height] duration-200 ease-out motion-reduce:transition-none"),
			align,
			alignOffset,
			side,
			sideOffset,
			...positionerProps,
			children: [/* @__PURE__ */ jsx(Menu.Popup, {
				"data-slot": "dropdown-menu-content",
				className: cn(MENU_FILTER_LAYOUT_CLASS, "z-50 max-h-(--available-height) w-max min-w-[max(8rem,var(--anchor-width))] max-w-[min(var(--available-width),20rem)] origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-[var(--dk-menu-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] p-1 text-popover-foreground shadow-[shadow:var(--dk-menu-shadow,0_2px_4px_-1px_rgb(0_0_0/0.06),0_4px_8px_-2px_rgb(0_0_0/0.06))] ring-1 ring-foreground/10 duration-100 outline-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-start-2 data-[side=inline-start]:slide-in-from-end-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-motion-scale,0.95)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-motion-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:overflow-hidden data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-motion-scale,0.95)]", morph && "h-(--popup-height,auto) transition-[height] ease-[var(--default-transition-timing-function)] motion-reduce:transition-none", className),
				...props,
				children: morph ? /* @__PURE__ */ jsx(DropdownMenuViewport, { children }) : children
			}), arrow ? /* @__PURE__ */ jsx(DropdownMenuArrow, {}) : null]
		})]
	});
}
/** Groups related menu items, named by a `DropdownMenuLabel` inside it. */
function DropdownMenuGroup({ ...props }) {
	return /* @__PURE__ */ jsx(Menu.Group, {
		"data-slot": "dropdown-menu-group",
		...props
	});
}
/** A muted heading that names a menu group. */
function DropdownMenuLabel({ className, inset, ...props }) {
	return /* @__PURE__ */ jsx(Menu.GroupLabel, {
		"data-slot": "dropdown-menu-label",
		"data-inset": inset,
		className: cn(MENU_LABEL_CLASS, className),
		...props
	});
}
/**
* How an item learns about a `DropdownMenuItemDescription` inside it: the description reports its id, and the item names it in
* `aria-describedby`, so a screen reader reads the item's label as its name and the second line as its description. Only while a description
* is mounted: an item without one renders exactly what it rendered before.
*/
const ItemDescriptionContext = /* @__PURE__ */ React.createContext(null);
/** The id of the description inside an item (if any), joined with the caller's own `aria-describedby`. */
function useItemDescription(own) {
	const [id, register] = React.useState(void 0);
	return {
		describedBy: [own, id].filter(Boolean).join(" ") || void 0,
		register
	};
}
/** One action in the menu; runs on a press or Enter and closes the menu. A `DropdownMenuItemDescription` inside becomes its description. */
function DropdownMenuItem({ className, inset, variant = "default", children, "aria-describedby": ariaDescribedBy, ...props }) {
	const { describedBy, register } = useItemDescription(ariaDescribedBy);
	return /* @__PURE__ */ jsx(Menu.Item, {
		"data-slot": "dropdown-menu-item",
		"data-inset": inset,
		"data-variant": variant,
		className: cn(DROPDOWN_MENU_ITEM_CLASS, className),
		"aria-describedby": describedBy,
		...props,
		children: /* @__PURE__ */ jsx(ItemDescriptionContext.Provider, {
			value: register,
			children
		})
	});
}
/**
* A muted second line under an item's label ("Share with link: anyone with the link can view"). Put the label and this in a column inside
* the item (`<div className="flex flex-col">Label<DropdownMenuItemDescription>…</DropdownMenuItemDescription></div>`) so an icon before
* them stays beside both lines. The item names it in `aria-describedby`. Inside `DropdownMenuItem`, `DropdownMenuLinkItem`,
* `DropdownMenuCheckboxItem` and `DropdownMenuRadioItem` (and the menubar's items, which are these).
*/
function DropdownMenuItemDescription({ className, id: idProp, ...props }) {
	const register = React.useContext(ItemDescriptionContext);
	const autoId = React.useId();
	const id = idProp ?? autoId;
	React.useEffect(() => {
		register?.(id);
		return () => register?.(void 0);
	}, [register, id]);
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "dropdown-menu-item-description",
		id,
		className: cn("block text-xs text-pretty text-muted-foreground", className),
		...props
	});
}
/** A link in the menu (an `<a>`): navigates, and leaves the menu open unless `closeOnClick`. Render your router's link with `render`. */
function DropdownMenuLinkItem({ className, inset, children, "aria-describedby": ariaDescribedBy, ...props }) {
	const { describedBy, register } = useItemDescription(ariaDescribedBy);
	return /* @__PURE__ */ jsx(Menu.LinkItem, {
		"data-slot": "dropdown-menu-link-item",
		"data-inset": inset,
		className: cn(DROPDOWN_MENU_ITEM_CLASS, className),
		"aria-describedby": describedBy,
		...props,
		children: /* @__PURE__ */ jsx(ItemDescriptionContext.Provider, {
			value: register,
			children
		})
	});
}
/** A submenu inside the menu: a `DropdownMenuSubTrigger` and its `DropdownMenuSubContent`. */
function DropdownMenuSub({ ...props }) {
	return /* @__PURE__ */ jsx(Menu.SubmenuRoot, {
		"data-slot": "dropdown-menu-sub",
		...props
	});
}
/** The row that opens a submenu, with a chevron at its end. */
function DropdownMenuSubTrigger({ className, inset, children, ...props }) {
	return /* @__PURE__ */ jsxs(Menu.SubmenuTrigger, {
		"data-slot": "dropdown-menu-sub-trigger",
		"data-inset": inset,
		className: cn(DROPDOWN_MENU_SUB_TRIGGER_CLASS, className),
		...props,
		children: [children, /* @__PURE__ */ jsx(ChevronRightIcon, { className: "ms-auto rtl:rotate-180" })]
	});
}
/** The submenu's popup, placed beside its trigger; takes the same props as `DropdownMenuContent`. */
function DropdownMenuSubContent({ align = "start", alignOffset = -3, side = "inline-end", sideOffset = 0, className, ...props }) {
	return /* @__PURE__ */ jsx(DropdownMenuContent, {
		"data-slot": "dropdown-menu-sub-content",
		className: cn(MENU_FILTER_LAYOUT_CLASS, "w-auto min-w-[96px] rounded-[var(--dk-menu-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-menu-bg,var(--popover))] p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-motion-scale,0.95)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-motion-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-motion-scale,0.95)]", className),
		align,
		alignOffset,
		side,
		sideOffset,
		...props
	});
}
/** A menu row that toggles on and off, with a check mark while it is on. */
function DropdownMenuCheckboxItem({ className, children, checked, inset, "aria-describedby": ariaDescribedBy, ...props }) {
	const { describedBy, register } = useItemDescription(ariaDescribedBy);
	return /* @__PURE__ */ jsxs(Menu.CheckboxItem, {
		"data-slot": "dropdown-menu-checkbox-item",
		"data-inset": inset,
		className: cn(DROPDOWN_MENU_CHOICE_ITEM_CLASS, className),
		checked,
		"aria-describedby": describedBy,
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: DROPDOWN_MENU_INDICATOR_CLASS,
			"data-slot": "dropdown-menu-checkbox-item-indicator",
			children: /* @__PURE__ */ jsx(Menu.CheckboxItemIndicator, { children: /* @__PURE__ */ jsx(CheckIcon, {}) })
		}), /* @__PURE__ */ jsx(ItemDescriptionContext.Provider, {
			value: register,
			children
		})]
	});
}
/** A set of `DropdownMenuRadioItem`s of which one is chosen; holds the chosen value. */
function DropdownMenuRadioGroup({ ...props }) {
	return /* @__PURE__ */ jsx(Menu.RadioGroup, {
		"data-slot": "dropdown-menu-radio-group",
		...props
	});
}
/** One choice in a menu radio group, with a check mark while it is chosen. */
function DropdownMenuRadioItem({ className, children, inset, "aria-describedby": ariaDescribedBy, ...props }) {
	const { describedBy, register } = useItemDescription(ariaDescribedBy);
	return /* @__PURE__ */ jsxs(Menu.RadioItem, {
		"data-slot": "dropdown-menu-radio-item",
		"data-inset": inset,
		className: cn(DROPDOWN_MENU_CHOICE_ITEM_CLASS, className),
		"aria-describedby": describedBy,
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: DROPDOWN_MENU_INDICATOR_CLASS,
			"data-slot": "dropdown-menu-radio-item-indicator",
			children: /* @__PURE__ */ jsx(Menu.RadioItemIndicator, { children: /* @__PURE__ */ jsx(CheckIcon, {}) })
		}), /* @__PURE__ */ jsx(ItemDescriptionContext.Provider, {
			value: register,
			children
		})]
	});
}
/** A thin rule between menu items or groups. */
function DropdownMenuSeparator({ className, ...props }) {
	return /* @__PURE__ */ jsx(Menu.Separator, {
		"data-slot": "dropdown-menu-separator",
		className: cn(MENU_SEPARATOR_CLASS, className),
		...props
	});
}
/** A row's keyboard shortcut hint, at the row's end. */
function DropdownMenuShortcut({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "dropdown-menu-shortcut",
		className: cn(DROPDOWN_MENU_SHORTCUT_CLASS, className),
		...props
	});
}
/** Connects a `DropdownMenu` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
const createDropdownMenuHandle = Menu.createHandle;
/** Makes the menu inside it searchable (`value` / `defaultValue` / `onValueChange`, `autoHighlight`, `filter`, `locale`). Renders nothing. */
function DropdownMenuFilterProvider(props) {
	return /* @__PURE__ */ jsx(Menu.FilterProvider, { ...props });
}
/** The filter's text box, above the items. Give it an `aria-label` (and a `placeholder`) that says what it searches. */
function DropdownMenuInput({ className, ...props }) {
	return /* @__PURE__ */ jsx(Menu.Input, {
		"data-slot": "dropdown-menu-input",
		className: cn(MENU_FILTER_INPUT_CLASS, className),
		...props
	});
}
/** Clears the text (shown only while there is text). `label` names it for assistive tech. */
function DropdownMenuClear({ className, children, label = "Clear search", ...props }) {
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(Menu.Clear, {
			"data-slot": "dropdown-menu-clear",
			"aria-label": label,
			className: cn(MENU_FILTER_CLEAR_CLASS, className),
			...props,
			children: children ?? /* @__PURE__ */ jsx(XIcon, { "aria-hidden": true })
		})
	});
}
/** The message while nothing matches, below the items. */
function DropdownMenuEmpty({ className, ...props }) {
	return /* @__PURE__ */ jsx(Menu.Empty, {
		"data-slot": "dropdown-menu-empty",
		className: cn(MENU_FILTER_EMPTY_CLASS, className),
		...props
	});
}
//#endregion
export { DropdownMenu, DropdownMenuArrow, DropdownMenuBackdrop, DropdownMenuCheckboxItem, DropdownMenuClear, DropdownMenuContent, DropdownMenuEmpty, DropdownMenuFilterProvider, DropdownMenuGroup, DropdownMenuInput, DropdownMenuItem, DropdownMenuItemDescription, ItemDescriptionContext as DropdownMenuItemDescriptionContext, DropdownMenuLabel, DropdownMenuLinkItem, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, DropdownMenuViewport, createDropdownMenuHandle, useItemDescription as useDropdownMenuItemDescription };
