"use client";
import { cn } from "./utils.js";
import { Separator as Separator$1 } from "./separator.js";
import { Field as Field$1 } from "@kitora/primitives/react";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/field.tsx
/**
* Orientation layouts (shadcn's Field API is the reference). `vertical` adds nothing to today's column; `horizontal`
* puts the label (or a `FieldContent` with label and description) and the control side by side, the label taking
* the free space so the control sits at the end; `responsive` is vertical until its `FieldGroup` container is at
* least `@md` (28rem) wide, then horizontal. A container query, not a viewport one, so the same field reflows in a
* narrow sidebar and a wide page; outside a `FieldGroup` there is no container and it stays vertical.
* With a `FieldContent` beside it the row is top-aligned so a two-line label and description do not centre the control.
*/
const FIELD_ORIENTATION_CLASSES = {
	vertical: "",
	horizontal: "flex-row items-center gap-3 [&>[data-slot=field-label]]:flex-auto has-[>[data-slot=field-content]]:items-start",
	responsive: "@md/field-group:flex-row @md/field-group:items-center @md/field-group:gap-3 @md/field-group:[&>[data-slot=field-label]]:flex-auto @md/field-group:has-[>[data-slot=field-content]]:items-start"
};
/** One form field: a label, its control, a description and an error, wired together for assistive tech and laid out vertically, horizontally or by container width; `Field.Root` from @kitora/primitives. */
function Field({ className, orientation = "vertical", ...props }) {
	return /* @__PURE__ */ jsx(Field$1.Root, {
		"data-slot": "field",
		"data-orientation": orientation,
		className: cn("group/field flex w-full flex-col items-start gap-1.5 data-disabled:opacity-60", FIELD_ORIENTATION_CLASSES[orientation], className),
		...props
	});
}
/**
* A stack of fields (or of `FieldSet`s, or of nested groups), and the size container a `responsive` Field reads.
* Nested groups sit closer than top-level ones. Layout only: no role (wrap related fields in a `Fieldset` for a
* named group).
*/
function FieldGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "field-group",
		className: cn("group/field-group @container/field-group flex w-full flex-col gap-6 [&>[data-slot=field-group]]:gap-4", className),
		...props
	});
}
/** The label and the description stacked as one column, for a horizontal field (and a choice card) where they sit beside the control. */
function FieldContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "field-content",
		className: cn("group/field-content flex flex-1 flex-col gap-1 leading-snug", className),
		...props
	});
}
/**
* A heading for a field that is not its control's label: the title of a choice card whose control is named by a
* `FieldLabel` wrapping the whole card, or a section title. A plain `<div>`, so it names nothing by itself.
*/
function FieldTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "field-title",
		className: cn("flex w-fit items-center gap-2 text-sm leading-snug font-medium group-data-disabled/field:opacity-50", className),
		...props
	});
}
/**
* A rule between fields or groups, with optional centred text ("Or continue with"). The rule is decorative
* (the `Separator` underneath is a `separator`; with text the text carries the meaning and is read in order).
*/
function FieldSeparator({ className, children, ...props }) {
	const hasContent = children !== void 0 && children !== null;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "field-separator",
		"data-content": hasContent ? "" : void 0,
		className: cn("relative -my-2 h-5 text-sm", className),
		...props,
		children: [/* @__PURE__ */ jsx(Separator$1, { className: "absolute inset-x-0 top-1/2" }), hasContent ? /* @__PURE__ */ jsx("span", {
			"data-slot": "field-separator-content",
			className: "relative mx-auto block w-fit bg-background px-2 text-muted-foreground",
			children
		}) : null]
	});
}
/** The accessible label of the control. A native `<label>`; a `Checkbox` or `Switch` placed inside it is labelled by it too. Its text can be selected and copied. */
function FieldLabel({ className, required = false, children, ...props }) {
	return /* @__PURE__ */ jsxs(Field$1.Label, {
		"data-slot": "field-label",
		"data-required": required ? "" : void 0,
		className: cn("flex items-center gap-2 text-sm leading-snug font-medium data-disabled:cursor-not-allowed data-invalid:text-destructive", className),
		...props,
		children: [children, required ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			"data-slot": "field-label-required",
			className: "-ms-1.5 text-destructive",
			children: "*"
		}) : null]
	});
}
/** The form control. Prefer the styled `Input` from `@kitora/ui/input`, which is the same part with the field's look; this one reads the same `input` slot variables (design languages). */
function FieldControl({ className, ...props }) {
	return /* @__PURE__ */ jsx(Field$1.Control, {
		"data-slot": "field-control",
		className: cn("h-[var(--dk-input-h,calc(var(--spacing)*8))] w-full min-w-0 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-[color:var(--dk-input-bg,transparent)] shadow-[shadow:var(--dk-input-shadow,0_0_#0000)] px-2.5 py-1 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-[color:var(--dk-input-focus-border,var(--ring))] focus-visible:ring-[length:var(--dk-input-ring-w,3px)] focus-visible:inset-shadow-[var(--dk-input-focus-line,0_0_#0000)] focus-visible:ring-[color:var(--dk-input-ring,var(--ring))] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-[color:var(--dk-input-bg,color-mix(in_oklab,var(--input)_30%,transparent))]", className),
		...props
	});
}
/** More about the field; announced with the control. */
function FieldDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(Field$1.Description, {
		"data-slot": "field-description",
		className: cn("text-xs text-muted-foreground", className),
		...props
	});
}
/** The message shown while the field is invalid; `match` narrows it to one validity flag (`valueMissing`, `typeMismatch`...). */
function FieldError({ className, ...props }) {
	return /* @__PURE__ */ jsx(Field$1.Error, {
		"data-slot": "field-error",
		className: cn("text-xs text-destructive transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 [&_ul]:list-disc [&_ul]:ps-4", className),
		...props
	});
}
/** One item of a checkbox group or radio group, with its own label and description. */
function FieldItem({ className, ...props }) {
	return /* @__PURE__ */ jsx(Field$1.Item, {
		"data-slot": "field-item",
		className: cn("flex items-center gap-2 data-disabled:opacity-60", className),
		...props
	});
}
/** A render function over the field's validity, for messages of your own. */
const FieldValidity = Field$1.Validity;
//#endregion
export { Field, FieldContent, FieldControl, FieldDescription, FieldError, FieldGroup, FieldItem, FieldLabel, FieldSeparator, FieldTitle, FieldValidity };
