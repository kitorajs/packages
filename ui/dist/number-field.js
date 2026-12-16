"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { useUIDefaults, withDefaults } from "./defaults.js";
import { IconName } from "./icon-name.js";
import { inputClassName } from "./input.js";
import { NumberField as NumberField$1, numberFieldModelOptions } from "@kitora/primitives/react";
import "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/number-field.tsx
/**
* A number input with steppers: locale-aware typing and formatting (`locale`, `format` as `Intl.NumberFormat` options), `min`, `max`,
* `step` (Shift takes `largeStep`, Alt `smallStep`), the arrow keys, press and hold on the buttons, `allowWheelScrub`, and a
* `NumberFieldScrubArea` to drag a value. Works with `Field`: the label names the input, the description and the error are announced with it,
* and `name` submits the raw number. Compose `NumberFieldGroup`, `NumberFieldInput`, `NumberFieldDecrement` and `NumberFieldIncrement` inside it.
*/
function NumberField({ className, ...props }) {
	return /* @__PURE__ */ jsx(NumberField$1.Root, {
		"data-slot": "number-field",
		className: cn("flex flex-col items-start gap-1", className),
		...props
	});
}
/** The bordered shell around the input and its buttons; it shows the focus ring when the input has focus. */
function NumberFieldGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx(NumberField$1.Group, {
		"data-slot": "number-field-group",
		className: cn("flex h-[var(--dk-input-h,calc(var(--spacing)*8))] w-40 items-stretch rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-[color:var(--dk-input-bg,transparent)] shadow-[shadow:var(--dk-input-shadow,0_0_#0000)] transition-colors focus-within:border-[color:var(--dk-input-focus-border,var(--ring))] focus-within:ring-[length:var(--dk-input-ring-w,3px)] focus-within:ring-[color:var(--dk-input-ring,var(--ring))] focus-within:inset-shadow-[var(--dk-input-focus-line,0_0_#0000)] data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:border-destructive dark:bg-[color:var(--dk-input-bg,color-mix(in_oklab,var(--input)_30%,transparent))]", className),
		...props
	});
}
/** The text input of the number field: a spinbutton. */
function NumberFieldInput({ className, ...props }) {
	return /* @__PURE__ */ jsx(NumberField$1.Input, {
		"data-slot": "number-field-input",
		className: cn(inputClassName, "h-full flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:border-0 focus-visible:ring-0 focus-visible:inset-shadow-none aria-invalid:border-0 aria-invalid:ring-0 dark:bg-transparent", className),
		...props
	});
}
const STEPPER = "flex aspect-square h-full shrink-0 items-center justify-center rounded-none text-muted-foreground aria-disabled:pointer-events-none aria-disabled:opacity-50";
/** The + stepper: a ghost icon button with a plus glyph (pass children to replace it). Press and hold repeats. */
function NumberFieldIncrement({ className, children, ...props }) {
	return /* @__PURE__ */ jsx(NumberField$1.Increment, {
		"data-slot": "number-field-increment",
		render: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size: "icon-xs"
		}),
		className: cn(STEPPER, className),
		...props,
		children: children ?? /* @__PURE__ */ jsx("svg", {
			"aria-hidden": true,
			viewBox: "0 0 16 16",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.5",
			strokeLinecap: "round",
			className: "size-3",
			children: /* @__PURE__ */ jsx("path", { d: "M8 3v10M3 8h10" })
		})
	});
}
/** The − stepper: a ghost icon button with a minus glyph (pass children to replace it). Press and hold repeats. */
function NumberFieldDecrement({ className, children, ...props }) {
	return /* @__PURE__ */ jsx(NumberField$1.Decrement, {
		"data-slot": "number-field-decrement",
		render: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size: "icon-xs"
		}),
		className: cn(STEPPER, className),
		...props,
		children: children ?? /* @__PURE__ */ jsx("svg", {
			"aria-hidden": true,
			viewBox: "0 0 16 16",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.5",
			strokeLinecap: "round",
			className: "size-3",
			children: /* @__PURE__ */ jsx("path", { d: "M3 8h10" })
		})
	});
}
/** A label (or any element) that changes the value when pressed and dragged: the pointer is locked while it is, and `NumberFieldScrubAreaCursor` follows it. */
function NumberFieldScrubArea({ className, direction, ...props }) {
	return /* @__PURE__ */ jsx(NumberField$1.ScrubArea, {
		"data-slot": "number-field-scrub-area",
		direction,
		className: cn(direction === "vertical" ? "cursor-ns-resize" : "cursor-ew-resize", className),
		...props
	});
}
/** The cursor that replaces the pointer while a scrub area is dragged. */
function NumberFieldScrubAreaCursor({ className, children, ...props }) {
	return /* @__PURE__ */ jsx(NumberField$1.ScrubAreaCursor, {
		"data-slot": "number-field-scrub-area-cursor",
		className: cn("pointer-events-none drop-shadow-sm", className),
		...props,
		children: children ?? /* @__PURE__ */ jsx("svg", {
			"aria-hidden": true,
			width: "26",
			height: "14",
			viewBox: "0 0 24 14",
			fill: "black",
			stroke: "white",
			className: "size-auto",
			children: /* @__PURE__ */ jsx("path", { d: "M19.5 5.5L6.49737 5.51844V2L1 6.9999L6.5 12L6.49737 8.5L19.5 8.5V12L25 6.9999L19.5 2V5.5Z" })
		})
	});
}
/**
* A `NumberFieldInput` `render` that runs the field's own `onChange`, `onKeyDown` and `onBlur` first and then the host's, so a host
* handler sees the committed value (the primitives' parts run a caller's handlers first). `NumberFieldControl`'s `inputProps` and the
* pickers kit's `NumberInput.Input` use it.
*/
function renderWithFieldHandlersFirst({ onChange, onKeyDown, onBlur }) {
	return (props) => /* @__PURE__ */ jsx("input", {
		...props,
		onChange: (event) => {
			props.onChange?.(event);
			onChange?.(event);
		},
		onKeyDown: (event) => {
			props.onKeyDown?.(event);
			onKeyDown?.(event);
		},
		onBlur: (event) => {
			props.onBlur?.(event);
			onBlur?.(event);
		}
	});
}
/** The English stepper names `NumberFieldControl` uses for any label `labels` leaves out. */
const DEFAULT_NUMBER_FIELD_LABELS = {
	increase: "Increase",
	decrease: "Decrease"
};
/**
* The number-input preset: the bordered group with the input and − / + steppers (out of the tab order: the input's arrow keys do the
* same; press and hold repeats), set up the way Kitora's number inputs always have been (`numberFieldModelOptions`: commit on blur
* or Enter, one percent per step for a percent format, Shift / PageUp for ten steps and Alt for a tenth, `stepOnWheel` only while the
* input has focus, `locale`, `format`, `formatter`, `min`, `max`, `step`, `largeStep`). `name` posts the raw number. The pickers kit's
* `NumberInput` renders this with its own look and its catalog's stepper names.
*/
function NumberFieldControl(inProps) {
	const d = useUIDefaults("numberField");
	const { id, name, form, required, placeholder, steppers = true, labels: labelsProp, icons, className, classNames = {}, inputProps = {}, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, ...options } = withDefaults(d, inProps);
	const labels = {
		...DEFAULT_NUMBER_FIELD_LABELS,
		...labelsProp
	};
	const { onChange, onKeyDown, onBlur, className: inputClassName, ...restInput } = inputProps;
	return /* @__PURE__ */ jsx(NumberField, {
		id,
		name,
		form,
		required,
		...numberFieldModelOptions(options),
		className: cn(classNames.root, className),
		children: /* @__PURE__ */ jsxs(NumberFieldGroup, {
			className: classNames.group,
			children: [/* @__PURE__ */ jsx(NumberFieldInput, {
				"aria-label": ariaLabel,
				"aria-labelledby": ariaLabelledBy,
				"aria-describedby": ariaDescribedBy,
				placeholder,
				...restInput,
				render: renderWithFieldHandlersFirst({
					onChange,
					onKeyDown,
					onBlur
				}),
				className: cn(classNames.input, inputClassName)
			}), steppers ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(IconName, {
				label: labels.decrease,
				children: /* @__PURE__ */ jsx(NumberFieldDecrement, {
					"aria-label": labels.decrease,
					className: classNames.decrement,
					children: icons?.decrement
				})
			}), /* @__PURE__ */ jsx(IconName, {
				label: labels.increase,
				children: /* @__PURE__ */ jsx(NumberFieldIncrement, {
					"aria-label": labels.increase,
					className: classNames.increment,
					children: icons?.increment
				})
			})] }) : null]
		})
	});
}
//#endregion
export { DEFAULT_NUMBER_FIELD_LABELS, NumberField, NumberFieldControl, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput, NumberFieldScrubArea, NumberFieldScrubAreaCursor, renderWithFieldHandlersFirst };
