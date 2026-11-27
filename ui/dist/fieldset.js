"use client";
import { cn } from "./utils.js";
import { Fieldset as Fieldset$1, useId, useIsoLayoutEffect } from "@kitora/primitives/react";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/fieldset.tsx
const FieldsetDescriptionContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") FieldsetDescriptionContext.displayName = "FieldsetDescriptionContext";
/** A group of related fields under one legend. A disabled fieldset disables the fields inside it. A `FieldsetDescription` inside describes it (`aria-describedby`). */
function Fieldset({ className, ...props }) {
	const [descriptionIds, setDescriptionIds] = React.useState([]);
	const context = React.useMemo(() => ({ register(id) {
		setDescriptionIds((ids) => ids.includes(id) ? ids : [...ids, id]);
		return () => setDescriptionIds((ids) => ids.filter((item) => item !== id));
	} }), []);
	const describedBy = descriptionIds.length === 0 ? void 0 : [...descriptionIds, props["aria-describedby"]].filter(Boolean).join(" ");
	return /* @__PURE__ */ jsx(FieldsetDescriptionContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsx(Fieldset$1.Root, {
			"data-slot": "fieldset",
			className: cn("flex w-full flex-col gap-3 data-disabled:opacity-60", className),
			...props,
			...describedBy === void 0 ? {} : { "aria-describedby": describedBy }
		})
	});
}
/** The group's name: tied to the fieldset with `aria-labelledby`. */
function FieldsetLegend({ className, ...props }) {
	return /* @__PURE__ */ jsx(Fieldset$1.Legend, {
		"data-slot": "fieldset-legend",
		className: cn("text-sm leading-snug font-medium", className),
		...props
	});
}
/** More about the group, under the legend: tied to the fieldset with `aria-describedby`, so it is announced when focus enters the group. */
function FieldsetDescription({ className, id: idProp, ...props }) {
	const id = useId(idProp);
	const context = React.useContext(FieldsetDescriptionContext);
	useIsoLayoutEffect(() => context?.register(id), [context, id]);
	return /* @__PURE__ */ jsx("p", {
		"data-slot": "fieldset-description",
		id,
		className: cn("-mt-1.5 text-xs text-muted-foreground", className),
		...props
	});
}
//#endregion
export { Fieldset, FieldsetDescription, FieldsetLegend };
