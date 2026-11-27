"use client";
import { useMemo } from "react";
import { Select } from "@kitora/collections";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
//#region src/ui/parts.tsx
/**
* A compact (h-7, 13px) single select: the collections `Select` preset with a string value.
* Invariant: `value` is a plain string; the empty string means "nothing picked"
* and shows `placeholder` (the collections root models that as `null`). The
* field sizes to its content (`w-auto`) unless `className` sets a width, and
* the popup is never narrower than 10rem so short triggers ("25") still list
* readable labels.
*/
function MiniSelect({ value, options, onChange, label, className, placeholder }) {
	const items = useMemo(() => options.map((o) => ({
		id: o.value,
		label: o.label,
		disabled: o.disabled
	})), [options]);
	return /* @__PURE__ */ jsx(Select, {
		"aria-label": label,
		items,
		value: value === "" ? null : value,
		placeholder,
		onChange: (next) => {
			if (next !== null) onChange(next);
		},
		className: cn("h-7 w-auto min-w-0 gap-1 pl-2 pr-1.5 text-[13px]", className),
		classNames: { popup: "min-w-40" }
	});
}
//#endregion
export { MiniSelect };
