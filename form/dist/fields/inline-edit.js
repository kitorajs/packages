"use client";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, describedBy } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { INLINE_EDIT_START_KEYS } from "@kitora/pickers/core";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Input } from "@kitora/ui/input";
import { InlineEdit } from "@kitora/pickers/ui";
//#region src/fields/inline-edit.tsx
/** Keys on the shown value that start editing (Enter, and F2 as in spreadsheets); the pickers kit's list. */
const INLINE_EDIT_KEYS = INLINE_EDIT_START_KEYS;
/** Shows the value as text and swaps in an input on click or `INLINE_EDIT_KEYS`; Enter commits, Escape cancels. */
function InlineEditField({ name, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions(rest, "text"));
	const [editing, setEditing] = useState(false);
	const text = typeof f.value === "string" ? f.value : "";
	const described = describedBy(f.id, f.error, rest.description);
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: text || void 0 }),
		submitAs: {
			name: f.name,
			value: f.value,
			native: editing
		},
		children: /* @__PURE__ */ jsxs(InlineEdit.Root, {
			value: text,
			disabled: rest.disabled || f.disabled,
			placeholder: rest.placeholder ?? msg.t("field.empty"),
			onEditingChange: setEditing,
			onSubmit: (next) => {
				f.setValue(next);
				f.onBlur();
			},
			children: [/* @__PURE__ */ jsx(InlineEdit.Preview, {
				id: f.id,
				"aria-labelledby": f.labelledBy,
				"aria-describedby": described
			}), /* @__PURE__ */ jsx(InlineEdit.Input, { render: (field) => /* @__PURE__ */ jsx(Input, {
				...field.inputProps,
				id: f.id,
				"aria-labelledby": f.labelledBy,
				"aria-describedby": described,
				"aria-invalid": f.error ? true : field.inputProps["aria-invalid"],
				name: f.name,
				value: field.value,
				placeholder: rest.placeholder,
				className: "h-7",
				onChange: (e) => field.setValue(e.target.value),
				onFocus: f.onFocus
			}) })]
		})
	});
}
//#endregion
export { INLINE_EDIT_KEYS, InlineEditField };
