"use client";
import { cn } from "./utils.js";
import { buttonVariants } from "./button.js";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu.js";
import { Toggle, ToggleGroup, Toolbar as Toolbar$1, useOverflow, useToolbarRootContext } from "@kitora/primitives/react";
import * as React from "react";
import { MoreHorizontalIcon } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import "class-variance-authority";
//#region src/toolbar.tsx
/**
* How dense the bar is. `default`: `Button`-sized items (the `button` slot's sizes, `variant` and `size` per item). `compact`: a tighter bar
* (2px inset and gap) whose items are square 28px tool buttons with 13px text and no `Button` chrome (no border, press nudge or weight): the look
* the collections kit's item-array Toolbar has always had, kept here so both toolbars draw from one place.
*/
const TOOLBAR_DENSITIES = ["default", "compact"];
const ToolbarDensityContext = /* @__PURE__ */ React.createContext("default");
/**
* The compact item look (`density="compact"`). Exported so a kit that also renders these items outside a toolbar (as a plain button another
* row roves) draws the same pixels there. The pressed fill, text and inner shade read the `toolbar` slot like `ToolbarButton`'s.
*/
const toolbarCompactItemClass = "inline-flex h-7 min-w-7 items-center justify-center gap-1.5 rounded-md px-1.5 text-[13px] text-foreground/80 outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-40 aria-[pressed=true]:bg-[color:var(--dk-toolbar-pressed-bg,color-mix(in_oklab,var(--primary)_12%,transparent))] aria-[pressed=true]:text-[color:var(--dk-toolbar-pressed-fg,var(--primary))] aria-[pressed=true]:inset-shadow-[var(--dk-toolbar-pressed-shade,0_0_#0000)] aria-expanded:bg-accent [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
const defaultItemStateClass = "aria-pressed:bg-[color:var(--dk-toolbar-pressed-bg,color-mix(in_oklab,var(--primary)_12%,transparent))] aria-pressed:text-[color:var(--dk-toolbar-pressed-fg,var(--primary))] aria-pressed:inset-shadow-[var(--dk-toolbar-pressed-shade,0_0_#0000)] data-pressed:bg-[color:var(--dk-toolbar-pressed-bg,color-mix(in_oklab,var(--primary)_12%,transparent))] data-pressed:text-[color:var(--dk-toolbar-pressed-fg,var(--primary))] data-pressed:inset-shadow-[var(--dk-toolbar-pressed-shade,0_0_#0000)] aria-expanded:bg-muted aria-disabled:pointer-events-none aria-disabled:opacity-50";
/**
* A row (or column) of controls with ONE tab stop: Tab enters it once, the arrow keys along its `orientation` (mirrored in right to left)
* move between its buttons, links, inputs, toggles and menu triggers, Home and End jump to the ends. A disabled button stays focusable
* (`aria-disabled`) unless it sets `focusableWhenDisabled={false}`. The parts are the primitives' `Toolbar.*`; `ToolbarButton` takes
* `Button`'s `variant` and `size`, so a toggle, a menu trigger or a split button can render through it with `render`.
*/
function Toolbar({ className, density = "default", ...props }) {
	return /* @__PURE__ */ jsx(ToolbarDensityContext.Provider, {
		value: density,
		children: /* @__PURE__ */ jsx(Toolbar$1.Root, {
			"data-slot": "toolbar",
			"data-density": density === "default" ? void 0 : density,
			className: cn("flex w-fit items-center gap-1 rounded-[var(--dk-toolbar-radius,calc(var(--radius)*1.25))] border border-[color:var(--dk-toolbar-edge,var(--border))] bg-[color:var(--dk-toolbar-bg,var(--background))] p-1 data-vertical:flex-col data-vertical:items-stretch", density === "compact" && "gap-0.5 p-0.5", className),
			...props
		})
	});
}
/** A set of related items: they share a gap, and `disabled` disables all of them. */
function ToolbarGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toolbar$1.Group, {
		"data-slot": "toolbar-group",
		className: cn("flex items-center gap-0.5 data-vertical:flex-col data-vertical:items-stretch", className),
		...props
	});
}
/**
* A button. Pressed toggles read as such (`aria-pressed` or `data-pressed`), and a disabled one stays in the tab order but looks and acts disabled.
* In a `density="compact"` bar it is a 28px tool button and `variant` / `size` do not apply.
*/
function ToolbarButton({ className, variant = "ghost", size = "sm", density: densityProp, ...props }) {
	const inherited = React.useContext(ToolbarDensityContext);
	if ((densityProp ?? inherited) === "compact") return /* @__PURE__ */ jsx(Toolbar$1.Button, {
		"data-slot": "toolbar-button",
		className: cn(toolbarCompactItemClass, className),
		...props
	});
	return /* @__PURE__ */ jsx(Toolbar$1.Button, {
		"data-slot": "toolbar-button",
		"data-variant": variant,
		"data-size": size,
		className: cn(buttonVariants({
			variant,
			size
		}), defaultItemStateClass, className),
		...props
	});
}
/**
* A two-state button (`aria-pressed`) that is one stop of the bar: Bold, Italic, Wrap. Base UI's composition, `Toolbar.Button` rendering a
* `Toggle`, so the toolbar owns the focus and the toggle owns the state; it draws as `ToolbarButton` with the toolbar slot's pressed fill. Pressed
* is controlled (`pressed` + `onPressedChange`) or not (`defaultPressed`). Inside a `ToolbarToggleGroup`, `value` names it and the group holds the state.
*/
function ToolbarToggle({ pressed, defaultPressed, onPressedChange, value, ...props }) {
	return /* @__PURE__ */ jsx(ToolbarButton, {
		"data-slot": "toolbar-toggle",
		render: /* @__PURE__ */ jsx(Toggle, {
			pressed,
			defaultPressed,
			onPressedChange,
			value
		}),
		...props
	});
}
/**
* A set of toggles sharing one value (`multiple` or a single choice; `value` + `onValueChange` controlled, `defaultValue` not). It is the
* primitives' `ToggleGroup` inside the toolbar, which hands its toggles to the toolbar's roving focus: each `ToolbarToggle` in it is a stop of the
* bar, not a nested tab stop. It follows the toolbar's orientation unless given its own.
*/
function ToolbarToggleGroup({ className, orientation, ...props }) {
	const toolbar = useToolbarRootContext(true);
	return /* @__PURE__ */ jsx(ToggleGroup, {
		"data-slot": "toolbar-toggle-group",
		orientation: orientation ?? toolbar?.orientation ?? "horizontal",
		className: cn("flex gap-0.5 data-vertical:flex-col", className),
		...props
	});
}
/** Free space that pushes the items after it to the far end of the bar (give the `Toolbar` a width, e.g. `w-full`, for it to have room). Hidden from assistive technology. */
function ToolbarSpacer({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "toolbar-spacer",
		"aria-hidden": "true",
		className: cn("flex-1", className),
		...props
	});
}
/** A link styled like a ghost button. */
function ToolbarLink({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toolbar$1.Link, {
		"data-slot": "toolbar-link",
		className: cn(buttonVariants({
			variant: "ghost",
			size: "sm"
		}), "no-underline", className),
		...props
	});
}
/** A text field. Its arrow keys move its caret; they hand over to the toolbar once the caret is at the edge of the text. */
function ToolbarInput({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toolbar$1.Input, {
		"data-slot": "toolbar-input",
		className: cn("h-7 min-w-0 rounded-md border border-input bg-transparent px-2 text-[13px] outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 disabled:opacity-50", className),
		...props
	});
}
const toolbarSeparatorClass = "shrink-0 bg-border data-vertical:mx-1 data-vertical:h-5 data-vertical:w-px data-horizontal:my-1 data-horizontal:h-px data-horizontal:w-5 data-horizontal:self-center";
const toolbarSeparatorCompactClass = "data-vertical:h-4 data-horizontal:w-4";
/** A divider between items, across the toolbar. */
function ToolbarSeparator({ className, density: densityProp, ...props }) {
	const inherited = React.useContext(ToolbarDensityContext);
	const density = densityProp ?? inherited;
	return /* @__PURE__ */ jsx(Toolbar$1.Separator, {
		"data-slot": "toolbar-separator",
		className: cn(toolbarSeparatorClass, density === "compact" && toolbarSeparatorCompactClass, className),
		...props
	});
}
/** Separators that would sit at an end of a list or next to another separator are not drawn. */
function tidySeparators(entries) {
	const out = [];
	for (const entry of entries) {
		if (entry.kind === "separator" && (out.length === 0 || out[out.length - 1]?.kind === "separator")) continue;
		out.push(entry);
	}
	while (out.length > 0 && out[out.length - 1]?.kind === "separator") out.pop();
	return out;
}
/** The class a bar item of this density draws with: the same string for the live item and its measuring copy, so both are the same size. */
function overflowItemClass(density) {
	return density === "compact" ? toolbarCompactItemClass : cn(buttonVariants({
		variant: "ghost",
		size: "sm"
	}), defaultItemStateClass);
}
function OverflowItemFace({ item }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [item.icon, (!item.icon || item.showLabel) && item.label] });
}
/**
* Items of a `Toolbar` that collapse into a trailing "More" menu when the bar is too narrow (opt-in; a bar without it is unchanged). It fills
* the rest of the bar (`flex-1`), so give the `Toolbar` a width (`w-full`, a `max-w-*`) for there to be something to fit; a vertical bar
* fits heights the same way. The fitted items keep their order and the overflowed ones continue it in the menu: the bar stays one tab stop,
* arrows walk the fitted items then the More trigger, and if the focused item overflows, focus moves to the trigger. Toggles keep their
* state while they move between bar and menu. The More menu's open state is controlled (`open` + `onOpenChange`) or not (`defaultOpen`).
*/
function ToolbarOverflow({ items, moreLabel = "More", moreIcon, onOverflowChange, open, defaultOpen, onOpenChange, className, ...props }) {
	const density = React.useContext(ToolbarDensityContext);
	const vertical = useToolbarRootContext(true)?.orientation === "vertical";
	const itemClass = overflowItemClass(density);
	const [ownPressed, setOwnPressed] = React.useState(() => Object.fromEntries(items.flatMap((item) => item.kind === "toggle" && item.defaultPressed ? [[item.id, true]] : [])));
	const pressedOf = (item) => item.pressed ?? ownPressed[item.id] ?? false;
	const setPressed = (item, next) => {
		if (item.pressed === void 0) setOwnPressed((current) => ({
			...current,
			[item.id]: next
		}));
		item.onPressedChange?.(next);
	};
	const shape = items.map((item) => item.kind === "separator" ? `|${item.id}` : `${item.id}:${item.label}:${item.showLabel ? 1 : 0}:${item.icon ? 1 : 0}`).join("\n");
	const overflow = useOverflow({
		count: items.length,
		axis: vertical ? "block" : "inline",
		shapeKey: `${density}\n${shape}`,
		getKey: (index) => {
			const item = items[index];
			return !item || item.kind === "separator" ? null : item.id;
		},
		onOverflowChange
	});
	const visible = tidySeparators(items.slice(0, overflow.visibleEnd));
	const hidden = tidySeparators(items.slice(overflow.visibleEnd));
	const indexOf = (id) => items.findIndex((item) => item.id === id);
	return /* @__PURE__ */ jsxs("div", {
		ref: overflow.rootRef,
		"data-slot": "toolbar-overflow",
		"data-overflowing": hidden.length > 0 ? "" : void 0,
		className: cn("relative flex min-w-0 min-h-0 flex-1 items-center", density === "compact" ? "gap-0.5" : "gap-1", vertical && "flex-col items-stretch", className),
		...props,
		children: [
			visible.map((item) => {
				if (item.kind === "separator") return /* @__PURE__ */ jsx(ToolbarSeparator, { ...overflow.itemProps(indexOf(item.id)) }, item.id);
				const common = {
					...overflow.itemProps(indexOf(item.id)),
					"aria-label": item.icon && !item.showLabel ? item.label : void 0,
					disabled: item.disabled
				};
				if (item.kind === "toggle") return /* @__PURE__ */ jsx(ToolbarToggle, {
					...common,
					pressed: pressedOf(item),
					onPressedChange: (next) => setPressed(item, next),
					children: /* @__PURE__ */ jsx(OverflowItemFace, { item })
				}, item.id);
				return /* @__PURE__ */ jsx(ToolbarButton, {
					...common,
					onClick: item.onSelect,
					children: /* @__PURE__ */ jsx(OverflowItemFace, { item })
				}, item.id);
			}),
			hidden.length > 0 && /* @__PURE__ */ jsxs(DropdownMenu, {
				open,
				defaultOpen,
				onOpenChange,
				children: [/* @__PURE__ */ jsx(ToolbarButton, {
					ref: overflow.focusReserveRef,
					"data-slot": "toolbar-overflow-trigger",
					"aria-label": moreLabel,
					render: /* @__PURE__ */ jsx(DropdownMenuTrigger, {}),
					children: moreIcon ?? /* @__PURE__ */ jsx(MoreHorizontalIcon, {})
				}), /* @__PURE__ */ jsx(DropdownMenuContent, {
					align: "end",
					"data-slot": "toolbar-overflow-menu",
					children: hidden.map((item) => {
						if (item.kind === "separator") return /* @__PURE__ */ jsx(DropdownMenuSeparator, {}, item.id);
						if (item.kind === "toggle") return /* @__PURE__ */ jsxs(DropdownMenuCheckboxItem, {
							disabled: item.disabled,
							checked: pressedOf(item),
							onCheckedChange: (next) => setPressed(item, next),
							children: [item.icon, item.label]
						}, item.id);
						return /* @__PURE__ */ jsxs(DropdownMenuItem, {
							disabled: item.disabled,
							onClick: item.onSelect,
							children: [item.icon, item.label]
						}, item.id);
					})
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				ref: overflow.measureRef,
				"aria-hidden": "true",
				inert: true,
				"data-slot": "toolbar-overflow-measure",
				className: cn("pointer-events-none invisible absolute start-0 top-0 flex size-0 items-center overflow-hidden [&>*]:shrink-0", density === "compact" ? "gap-0.5" : "gap-1", vertical && "flex-col"),
				children: [items.map((item, index) => item.kind === "separator" ? /* @__PURE__ */ jsx("div", {
					...overflow.measureItemProps(index),
					...vertical ? { "data-horizontal": "" } : { "data-vertical": "" },
					className: cn(toolbarSeparatorClass, density === "compact" && toolbarSeparatorCompactClass)
				}, item.id) : /* @__PURE__ */ jsx("span", {
					...overflow.measureItemProps(index),
					className: itemClass,
					children: /* @__PURE__ */ jsx(OverflowItemFace, { item })
				}, item.id)), /* @__PURE__ */ jsx("span", {
					...overflow.measureReserveProps,
					className: itemClass,
					children: moreIcon ?? /* @__PURE__ */ jsx(MoreHorizontalIcon, {})
				})]
			})
		]
	});
}
//#endregion
export { TOOLBAR_DENSITIES, Toolbar, ToolbarButton, ToolbarGroup, ToolbarInput, ToolbarLink, ToolbarOverflow, ToolbarSeparator, ToolbarSpacer, ToolbarToggle, ToolbarToggleGroup, toolbarCompactItemClass };
