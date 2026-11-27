"use client";
import { cn } from "./utils.js";
import { renderChoiceLabel, useChoiceIds } from "./choice-label.js";
import { radioControlClassName, radioDotClassName, radioIndicatorClassName } from "./choice-styles.js";
import { Radio, RadioGroup as RadioGroup$1 } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
//#region src/radio-group.tsx
/** A group of radios with one value: `RadioGroup` from @kitora/primitives laid out as a column, or a wrapping row with `orientation="horizontal"`. */
function RadioGroup({ className, orientation, ...props }) {
	return /* @__PURE__ */ jsx(RadioGroup$1, {
		"data-slot": "radio-group",
		"data-orientation": orientation,
		"aria-orientation": orientation,
		className: cn("grid w-full gap-2", orientation === "horizontal" && "flex flex-wrap items-center gap-x-4 gap-y-2", className),
		...props
	});
}
/** One radio in a `RadioGroup`: the themed circle and dot, with an optional `label` and `description` beside it. */
function RadioGroupItem({ className, label, description, wrapperClassName, labelClassName, descriptionClassName, id, ...props }) {
	const { controlId, descriptionId, describedBy, labelledBy } = useChoiceIds(id, label !== void 0, description !== void 0, props["aria-describedby"], props["aria-labelledby"]);
	const control = /* @__PURE__ */ jsx(Radio.Root, {
		"data-slot": "radio-group-item",
		id: controlId,
		className: cn(radioControlClassName, className),
		...props,
		...describedBy === void 0 ? {} : { "aria-describedby": describedBy },
		...labelledBy === void 0 ? {} : { "aria-labelledby": labelledBy },
		children: /* @__PURE__ */ jsx(Radio.Indicator, {
			"data-slot": "radio-group-indicator",
			className: radioIndicatorClassName,
			children: /* @__PURE__ */ jsx("span", { className: radioDotClassName })
		})
	});
	if (label === void 0 && description === void 0) return control;
	return renderChoiceLabel({
		slot: "radio-group-item",
		control,
		controlId,
		descriptionId,
		labelledBy,
		label,
		description,
		wrapperClassName,
		labelClassName,
		descriptionClassName
	});
}
//#endregion
export { RadioGroup, RadioGroupItem };
