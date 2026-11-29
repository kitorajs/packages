"use client";
import { EN_MESSAGES } from "../core/messages.js";
import { useMessages } from "../react/messages.js";
import { useField, useIsClient } from "../react/hooks.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, describedBy, labelIdOf } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { Suspense, lazy } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/fields/rich-text.tsx
const RichTextEditor = /* @__PURE__ */ lazy(() => import("./rich-text-editor.js"));
/** Default accessible name of the formatting toolbar. */
const RICH_TEXT_TOOLBAR_LABEL = EN_MESSAGES["richText.toolbar"];
/** Placeholder with the editor's height (toolbar + 6rem body) so nothing jumps when the chunk lands. */
function EditorSkeleton() {
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		className: "h-[7.75rem] w-full animate-pulse rounded-lg bg-muted",
		"data-rich-text-loading": "chunk"
	});
}
/** A lazily loaded rich-text editor storing a JSON document (or HTML with `format="html"`), `null` when there is no text. */
function RichTextField({ name, format = "json", minLength, maxLength, toolbarLabel, ...rest }) {
	const msg = useMessages();
	const lengthRule = minLength !== void 0 || maxLength !== void 0 ? [{
		rule: "richTextLength",
		args: {
			...minLength !== void 0 ? { min: minLength } : {},
			...maxLength !== void 0 ? { max: maxLength } : {}
		}
	}] : [];
	const rules = lengthRule.length ? [...rest.rules ?? [], ...lengthRule] : rest.rules;
	const f = useField(name, fieldOptions({
		...rest,
		rules
	}, "richText", { props: {
		format,
		minLength,
		maxLength
	} }));
	const client = useIsClient();
	const value = f.value ?? null;
	const editor = (editable) => client ? /* @__PURE__ */ jsx(Suspense, {
		fallback: /* @__PURE__ */ jsx(EditorSkeleton, {}),
		children: /* @__PURE__ */ jsx(RichTextEditor, {
			id: f.id,
			labelledBy: f.labelledBy ?? labelIdOf(f.id),
			describedBy: describedBy(f.id, f.error, rest.description),
			invalid: Boolean(f.error),
			value,
			format,
			editable: editable && !rest.disabled && !f.disabled,
			placeholder: rest.placeholder,
			toolbarLabel: toolbarLabel ?? msg.t("richText.toolbar"),
			onChange: f.setValue,
			onBlur: f.onBlur,
			onFocus: f.onFocus
		})
	}) : /* @__PURE__ */ jsx(EditorSkeleton, {});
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
		readOnlyContent: editor(false),
		submitAs: {
			name: f.name,
			value
		},
		children: editor(true)
	});
}
//#endregion
export { RICH_TEXT_TOOLBAR_LABEL, RichTextField };
