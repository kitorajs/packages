"use client";
import { useBuilder } from "../react/context.js";
import { useMemo, useState } from "react";
import { AutoForm } from "@kitora/form/auto";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/preview.tsx
const NO_VALUES = {};
/** A definition, rendered with AutoForm, plus the submitted payload. Usable without a builder. */
function FormPreview({ def, widgets, className, classNames, submitLabel, onSubmit, renderPayload, messages, translate }) {
	const [payload, setPayload] = useState(void 0);
	const key = useMemo(() => JSON.stringify(def), [def]);
	const { __t: _phantom, ...untyped } = def;
	const values = untyped;
	if (def.fields.length === 0) return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-40 items-center justify-center text-[13px] text-muted-foreground", classNames?.empty, className),
		children: "Nothing to preview yet: add a field."
	});
	const submit = (p) => {
		setPayload(p);
		onSubmit?.(p);
	};
	const panel = renderPayload !== void 0 ? renderPayload(payload) : /* @__PURE__ */ jsxs("aside", {
		className: cn("self-start overflow-hidden rounded-lg border bg-card text-[12px]", classNames?.payload),
		children: [/* @__PURE__ */ jsx("div", {
			className: "flex h-8 items-center border-b bg-muted/40 px-3 font-medium",
			children: "Submitted payload"
		}), /* @__PURE__ */ jsx("pre", {
			tabIndex: 0,
			"data-fb-payload": "",
			className: "max-h-80 overflow-auto p-3 text-[11px] leading-relaxed",
			children: payload === void 0 ? /* @__PURE__ */ jsx("span", {
				className: "text-muted-foreground",
				children: "Fill the form and submit it."
			}) : JSON.stringify(payload, null, 2)
		})]
	});
	return /* @__PURE__ */ jsxs("div", {
		className: cn("grid grid-cols-1 gap-4", panel !== null && "lg:grid-cols-[minmax(0,1fr)_240px]", classNames?.root, className),
		"data-fb": "preview",
		"data-submitted": payload !== void 0 || void 0,
		children: [/* @__PURE__ */ jsx("div", {
			className: cn("min-w-0 rounded-lg border bg-card p-4 shadow-xs", classNames?.form),
			children: /* @__PURE__ */ jsx(AutoForm, {
				def: values,
				defaultValues: NO_VALUES,
				widgets,
				submitLabel,
				messages,
				translate,
				onSubmit: submit
			}, key)
		}), panel]
	});
}
/** The builder's preview pane. */
function BuilderPreview({ className, classNames }) {
	const { def, widgets, translations, previewMessages } = useBuilder();
	return /* @__PURE__ */ jsx("div", {
		className: cn("h-full w-full min-h-0 overflow-y-auto bg-muted/30 p-4", className),
		children: /* @__PURE__ */ jsx(FormPreview, {
			def,
			widgets,
			className: "mx-auto max-w-4xl",
			classNames,
			messages: translations ? previewMessages : void 0,
			translate: translations?.translate
		})
	});
}
//#endregion
export { BuilderPreview, FormPreview };
