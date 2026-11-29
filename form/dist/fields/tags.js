"use client";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, describedBy } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { jsx } from "react/jsx-runtime";
import { TagsInput } from "@kitora/collections/ui";
//#region src/fields/tags.tsx
/** Free-text tag list bound to a `string[]` path. */
function TagsField({ name, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions(rest, "tags"));
	const tags = f.value ?? [];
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: tags.join(", ") }),
		submitAs: {
			name: f.name,
			value: tags
		},
		children: /* @__PURE__ */ jsx(TagsInput, {
			id: f.id,
			"aria-labelledby": f.labelledBy,
			"aria-describedby": describedBy(f.id, f.error, rest.description),
			value: tags,
			onChange: (next) => f.setValue(next),
			placeholder: rest.placeholder ?? msg.t("tags.placeholder"),
			removeLabel: (tag) => msg.t("action.removeItem", { name: tag }),
			disabled: rest.disabled || f.disabled,
			invalid: !!f.error,
			onFocus: f.onFocus,
			onBlur: f.onBlur,
			className: "min-h-7 w-full text-[13px]"
		})
	});
}
//#endregion
export { TagsField };
