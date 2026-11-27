"use client";
import { cn } from "./utils.js";
import { renderChoiceLabel, useChoiceIds } from "./choice-label.js";
import { checkboxControlClassName, checkboxIndicatorClassName, checkboxSizeClassName } from "./choice-styles.js";
import { Checkbox as Checkbox$1 } from "@kitora/primitives/react";
import { CheckIcon, MinusIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/checkbox.tsx
/** A checkbox with an optional label and description beside it and opt-in sizes; the box is `Checkbox.Root` from @kitora/primitives. */
function Checkbox({ className, label, description, wrapperClassName, labelClassName, descriptionClassName, size, id, ...props }) {
	const { controlId, descriptionId, describedBy, labelledBy } = useChoiceIds(id, label !== void 0, description !== void 0, props["aria-describedby"], props["aria-labelledby"]);
	const control = /* @__PURE__ */ jsx(Checkbox$1.Root, {
		"data-slot": "checkbox",
		"data-size": size,
		id: controlId,
		className: cn(checkboxControlClassName, checkboxSizeClassName, className),
		...props,
		...describedBy === void 0 ? {} : { "aria-describedby": describedBy },
		...labelledBy === void 0 ? {} : { "aria-labelledby": labelledBy },
		children: /* @__PURE__ */ jsxs(Checkbox$1.Indicator, {
			"data-slot": "checkbox-indicator",
			className: checkboxIndicatorClassName,
			children: [/* @__PURE__ */ jsx(CheckIcon, { className: "group-data-indeterminate/checkbox:hidden" }), /* @__PURE__ */ jsx(MinusIcon, { className: "hidden group-data-indeterminate/checkbox:block" })]
		})
	});
	if (label === void 0 && description === void 0) return control;
	return renderChoiceLabel({
		slot: "checkbox",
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
export { Checkbox };
