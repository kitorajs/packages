"use client";
import { createContext, useContext, useId, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/imperative/views.tsx
const ViewsContext = /* @__PURE__ */ createContext({});
/**
* Registers sugar views for every overlay rendered below it. Overlays
* opened through the module-level `overlays` render in the provider's ROOT host,
* so for those this must sit ABOVE `OverlayProvider`; scoped overlays read it
* from anywhere above their `OverlayScope`.
*/
function OverlayViewsProvider({ views, children }) {
	return /* @__PURE__ */ jsx(ViewsContext, {
		value: views,
		children
	});
}
/** The views the sugar renders with: the nearest `OverlayViewsProvider`'s, else the unstyled defaults. */
function useOverlayViews() {
	return useContext(ViewsContext);
}
/** Unstyled default view of `alert()`: a heading, an optional description and one OK button. */
function DefaultAlertView({ title, description, okLabel, onOk }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-overlay-alert": "",
		children: [
			/* @__PURE__ */ jsx("h2", { children: title }),
			description ? /* @__PURE__ */ jsx("p", { children: description }) : null,
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onOk,
				"data-overlay-alert-ok": "",
				children: okLabel
			})
		]
	});
}
/** Unstyled default view of `prompt()`: a form with a labelled input, an inline validation error, and cancel and submit buttons. */
function DefaultPromptView({ title, description, label, defaultValue, placeholder, submitLabel, cancelLabel, validate, onSubmit, onCancel }) {
	const [value, setValue] = useState(defaultValue);
	const [error, setError] = useState(null);
	const inputId = useId();
	const errorId = useId();
	return /* @__PURE__ */ jsxs("form", {
		"data-overlay-prompt": "",
		onSubmit: (event) => {
			event.preventDefault();
			const problem = validate(value);
			setError(problem);
			if (problem === null) onSubmit(value);
		},
		children: [
			/* @__PURE__ */ jsx("h2", { children: title }),
			description ? /* @__PURE__ */ jsx("p", { children: description }) : null,
			/* @__PURE__ */ jsx("label", {
				htmlFor: inputId,
				children: label
			}),
			/* @__PURE__ */ jsx("input", {
				id: inputId,
				value,
				placeholder,
				"aria-invalid": error !== null || void 0,
				"aria-describedby": error === null ? void 0 : errorId,
				onChange: (event) => setValue(event.target.value)
			}),
			error === null ? null : /* @__PURE__ */ jsx("p", {
				id: errorId,
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onCancel,
				"data-overlay-prompt-cancel": "",
				children: cancelLabel
			}),
			/* @__PURE__ */ jsx("button", {
				type: "submit",
				"data-overlay-prompt-submit": "",
				children: submitLabel
			})
		]
	});
}
/** Unstyled default view of `choose()`: a heading, an optional description, a cancel button and one button per option. */
function DefaultChooseView({ title, description, options, cancelLabel, onChoose, onCancel }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-overlay-choose": "",
		children: [
			/* @__PURE__ */ jsx("h2", { children: title }),
			description ? /* @__PURE__ */ jsx("p", { children: description }) : null,
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onCancel,
				"data-overlay-choose-cancel": "",
				children: cancelLabel
			}),
			options.map((option) => /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: () => onChoose(option.key),
				"data-overlay-choice": option.key,
				"data-destructive": option.destructive ? "" : void 0,
				children: option.label
			}, option.key))
		]
	});
}
//#endregion
export { DefaultAlertView, DefaultChooseView, DefaultPromptView, OverlayViewsProvider, useOverlayViews };
