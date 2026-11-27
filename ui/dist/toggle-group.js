"use client";
import { cn } from "./utils.js";
import { toggleVariants } from "./toggle.js";
import { Toggle, ToggleGroup as ToggleGroup$1 } from "@kitora/primitives/react";
import * as React from "react";
import { CheckIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import "class-variance-authority";
//#region src/toggle-group.tsx
/** The group's own classes (the layout, the corners, the vertical layout). */
const toggleGroupClasses = "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-[var(--dk-toggle-group-radius,calc(var(--radius)*0.75))] data-[size=sm]:rounded-[min(var(--dk-toggle-group-radius-sm,calc(var(--radius)*0.75)),10px)] data-vertical:flex-col data-vertical:items-stretch";
/** Added on a group with no spacing (the segmented case): the language's track fill and inset. */
const toggleGroupTrackClasses = "bg-[color:var(--dk-toggle-track,transparent)] p-[var(--dk-toggle-track-inset,0px)]";
/** Each item's classes on top of `toggleVariants`: how the segments of a group with no spacing join. */
const toggleGroupItemClasses = "shrink-0 group-data-[spacing=0]/toggle-group:rounded-[var(--dk-toggle-segment-radius,0px)] group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pe-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:ps-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-s-[var(--dk-toggle-end-radius,calc(var(--radius)*0.75))] group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-[var(--dk-toggle-end-radius,calc(var(--radius)*0.75))] group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-e-[var(--dk-toggle-end-radius,calc(var(--radius)*0.75))] group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-[var(--dk-toggle-end-radius,calc(var(--radius)*0.75))] group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-s-[length:var(--dk-toggle-seam,0px)] group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-[length:var(--dk-toggle-seam,0px)] group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-s group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t";
/**
* The opt-in chip look (`variant="chip"`): selectable filter chips (Mantine's Chip.Group, AntD's
* CheckableTag) on the same ToggleGroup behaviour. Each item is a pill drawn on the outline toggle, tinted with the
* primary colour while pressed, with a check icon that shows only while pressed (`group-aria-pressed/toggle`, the
* toggle's own group), so the pressed state is not told by colour alone (WCAG 1.4.1). A chip group defaults to a
* gap and wraps, since chips never join into segments. The default and outline looks are untouched.
*/
const toggleGroupChipItemClasses = "rounded-full px-3 aria-pressed:border-primary/40 aria-pressed:bg-primary/10 aria-pressed:text-primary hover:aria-pressed:bg-primary/15";
/** The chip's check icon: kept in the tree so the chip's width changes without a re-render, drawn only while pressed. */
const toggleGroupChipCheckClasses = "hidden size-3.5 group-aria-pressed/toggle:block";
const ToggleGroupContext = /* @__PURE__ */ React.createContext({
	size: "default",
	variant: "default",
	spacing: 0,
	orientation: "horizontal"
});
/**
* A row (or column) of toggles. `orientation` drives the arrow keys (←/→
* horizontal, ↑/↓ vertical) and the layout; the primitive writes
* `aria-orientation` only when `role` allows it (the default role `group`
* does not, and axe flags it).
*
* Every primitive prop passes through, including `disallowEmptySelection`: a press that would leave nothing
* pressed is cancelled, so a single-choice group (an alignment, a view mode) always holds a value.
*/
function ToggleGroup({ className, variant, size, spacing: spacingProp, orientation = "horizontal", role, children, ...props }) {
	const spacing = spacingProp ?? (variant === "chip" ? 2 : 0);
	return /* @__PURE__ */ jsx(ToggleGroup$1, {
		"data-slot": "toggle-group",
		"data-variant": variant,
		"data-size": size,
		"data-spacing": spacing,
		"data-orientation": orientation,
		orientation,
		role: role ?? "group",
		style: { "--gap": spacing },
		className: cn(toggleGroupClasses, spacing === 0 && "bg-[color:var(--dk-toggle-track,transparent)] p-[var(--dk-toggle-track-inset,0px)]", variant === "chip" && "flex-wrap", className),
		...props,
		children: /* @__PURE__ */ jsx(ToggleGroupContext.Provider, {
			value: {
				variant,
				size,
				spacing,
				orientation
			},
			children
		})
	});
}
/** One toggle in a `ToggleGroup`: it takes the group's look, size and spacing (a chip draws a check while pressed). */
function ToggleGroupItem({ className, children, variant = "default", size = "default", ...props }) {
	const context = React.useContext(ToggleGroupContext);
	const resolved = context.variant || variant;
	const chip = resolved === "chip";
	return /* @__PURE__ */ jsxs(Toggle, {
		"data-slot": "toggle-group-item",
		"data-variant": resolved,
		"data-size": context.size || size,
		"data-spacing": context.spacing,
		className: cn(toggleGroupItemClasses, toggleVariants({
			variant: chip ? "outline" : resolved,
			size: context.size || size
		}), chip && toggleGroupChipItemClasses, className),
		...props,
		children: [chip ? /* @__PURE__ */ jsx(CheckIcon, {
			"data-slot": "toggle-group-chip-check",
			"aria-hidden": "true",
			className: toggleGroupChipCheckClasses
		}) : null, children]
	});
}
//#endregion
export { ToggleGroup, ToggleGroupItem, toggleGroupClasses, toggleGroupItemClasses, toggleGroupTrackClasses };
