"use client";
import { INLINE_EDIT_START_KEYS, inlineEditKeyAction } from "../core/index.js";
import { useInlineEdit } from "../react/use-inline-edit.js";
import { usePickersMessages } from "./messages.js";
import { createContext, useContext, useEffect, useId, useRef } from "react";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { cn } from "@kitora/ui/utils";
import { CheckIcon, PencilIcon, XIcon } from "lucide-react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Input } from "@kitora/ui/input";
import { Textarea } from "@kitora/ui/textarea";
//#region src/ui/inline-edit.tsx
/** The identity codec for string values. */
const TEXT_CODEC = {
	format: (value) => value,
	parse: (text) => text
};
/**
* A typed set of InlineEdit parts for values of type `T`, with their own
* context. Pass a `codec` to let the default `Input` edit `T` as text;
* without one, give `Input` a `render` slot.
*/
function createInlineEdit({ codec: defaultCodec } = {}) {
	const Context = createContext(null);
	/** The edit state from the nearest Root of this set; throws outside one. */
	function useInlineEditContext() {
		const ctx = useContext(Context);
		if (!ctx) throw new Error("InlineEdit parts must sit inside the <InlineEdit.Root> of the same set");
		return ctx;
	}
	/** Owns the edit state (see `useInlineEdit`), the focus return and the blur rule. */
	function Root({ submitOnBlur = true, codec = defaultCodec, "aria-label": label, placeholder, className, classNames = {}, children, ...options }) {
		const edit = useInlineEdit(options);
		const id = useId();
		const rootRef = useRef(null);
		const previewRef = useRef(null);
		const returnFocus = useRef(false);
		useEffect(() => {
			if (edit.editing || !returnFocus.current) return;
			returnFocus.current = false;
			previewRef.current?.focus();
		}, [edit.editing]);
		const submitAndReturn = () => {
			returnFocus.current = true;
			edit.submit().then((closed) => {
				if (!closed) returnFocus.current = false;
			});
		};
		const cancelAndReturn = () => {
			returnFocus.current = true;
			edit.cancel();
		};
		const inputId = `${id}-input`;
		const errorId = `${id}-error`;
		const fieldFor = (multiline) => ({
			value: edit.draft,
			setValue: edit.setDraft,
			pending: edit.pending,
			error: edit.error,
			submit: submitAndReturn,
			cancel: cancelAndReturn,
			inputProps: {
				id: inputId,
				autoFocus: true,
				readOnly: edit.pending,
				"aria-label": label,
				"aria-invalid": edit.error ? true : void 0,
				"aria-describedby": edit.error ? errorId : void 0,
				onKeyDown: (event) => {
					const action = inlineEditKeyAction(event.key, {
						multiline,
						mod: event.ctrlKey || event.metaKey
					});
					if (action === null) return;
					event.preventDefault();
					if (action === "submit") submitAndReturn();
					else cancelAndReturn();
				},
				onBlur: (event) => {
					if (event.relatedTarget instanceof Node && rootRef.current?.contains(event.relatedTarget)) return;
					if (!edit.editing) return;
					if (submitOnBlur) edit.submit();
					else edit.cancel();
				}
			}
		});
		return /* @__PURE__ */ jsx(Context.Provider, {
			value: {
				edit,
				classNames,
				inputId,
				errorId,
				label,
				placeholder,
				codec,
				previewRef,
				submitAndReturn,
				cancelAndReturn,
				fieldFor
			},
			children: /* @__PURE__ */ jsx("div", {
				ref: rootRef,
				"data-slot": "inline-edit",
				"data-editing": edit.editing || void 0,
				"data-pending": edit.pending || void 0,
				"data-invalid": edit.error ? true : void 0,
				"data-disabled": edit.disabled || void 0,
				"aria-busy": edit.pending || void 0,
				className: cn("flex min-w-0 flex-col gap-1 text-[13px]", classNames.root, className),
				children: typeof children === "function" ? children(edit) : children
			})
		});
	}
	/** The value as a button; click, Enter or F2 starts editing. Renders nothing while editing. */
	function Preview({ className, children, icon = true, id, "aria-labelledby": labelledBy, "aria-describedby": describedBy }) {
		const msg = usePickersMessages();
		const { edit, classNames, label, placeholder, codec, previewRef } = useInlineEditContext();
		if (edit.editing) return null;
		const text = codec ? codec.format(edit.value) : edit.value === null || edit.value === void 0 ? "" : String(edit.value);
		const shown = typeof children === "function" ? children(edit.value) : children ?? text;
		const empty = children === void 0 && text === "";
		return /* @__PURE__ */ jsxs(Button, {
			ref: previewRef,
			id,
			"aria-labelledby": labelledBy,
			"aria-describedby": describedBy,
			type: "button",
			variant: "ghost",
			size: "sm",
			disabled: edit.disabled,
			"data-slot": "inline-edit-preview",
			"data-empty": empty || void 0,
			className: cn("group/inline-edit h-7 w-full justify-between gap-2 px-2 text-start font-normal text-foreground", empty && "text-muted-foreground", classNames.preview, className),
			onClick: edit.start,
			onKeyDown: (event) => {
				if (!INLINE_EDIT_START_KEYS.includes(event.key)) return;
				event.preventDefault();
				edit.start();
			},
			children: [/* @__PURE__ */ jsxs(TruncatedText, {
				content: empty ? placeholder ?? msg.empty : shown,
				children: [label ? /* @__PURE__ */ jsxs("span", {
					className: "sr-only",
					children: [label, ": "]
				}) : null, empty ? placeholder ?? msg.empty : shown]
			}), icon ? /* @__PURE__ */ jsx(PencilIcon, {
				size: 14,
				className: "size-3 shrink-0 opacity-0 group-hover/inline-edit:opacity-60 group-focus-visible/inline-edit:opacity-60"
			}) : null]
		});
	}
	/** The editor, only while editing: a text Input, a Textarea (`multiline`), or the `render` slot. */
	function Input$1({ className, placeholder, multiline = false, render }) {
		const { edit, classNames, codec, fieldFor } = useInlineEditContext();
		if (!edit.editing) return null;
		const field = fieldFor(multiline);
		if (render) return /* @__PURE__ */ jsx(Fragment$1, { children: render(field) });
		if (!codec) throw new Error("InlineEdit.Input needs a `render` slot, or a `codec` on Root / createInlineEdit, to edit a non-text value");
		const shared = {
			...field.inputProps,
			placeholder,
			value: codec.format(field.value),
			"data-slot": "inline-edit-input"
		};
		return multiline ? /* @__PURE__ */ jsx(Textarea, {
			...shared,
			onChange: (e) => field.setValue(codec.parse(e.target.value)),
			className: cn("min-h-14 text-[13px] md:text-[13px]", classNames.input, className)
		}) : /* @__PURE__ */ jsx(Input, {
			...shared,
			onChange: (e) => field.setValue(codec.parse(e.target.value)),
			className: cn("h-7 text-[13px] md:text-[13px]", classNames.input, className)
		});
	}
	/** The `validate` or submit-failure message, announced; nothing when there is none. */
	function ErrorMessage({ className }) {
		const { edit, classNames, errorId } = useInlineEditContext();
		if (!edit.error) return null;
		return /* @__PURE__ */ jsx("p", {
			id: errorId,
			role: "alert",
			"data-slot": "inline-edit-error",
			className: cn("text-[12px] text-destructive", classNames.error, className),
			children: edit.error
		});
	}
	/** A row for the Submit and Cancel buttons, only while editing. */
	function Controls({ className, children }) {
		const { edit, classNames } = useInlineEditContext();
		if (!edit.editing) return null;
		return /* @__PURE__ */ jsx("div", {
			"data-slot": "inline-edit-controls",
			className: cn("flex items-center gap-1", classNames.controls, className),
			children: children ?? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Submit, {}), /* @__PURE__ */ jsx(Cancel, {})] })
		});
	}
	/** Submits the draft (disabled while pending). */
	function Submit({ className, children, "aria-label": ariaLabelProp }) {
		const msg = usePickersMessages();
		const ariaLabel = ariaLabelProp ?? msg.save;
		const { edit, classNames, submitAndReturn } = useInlineEditContext();
		return /* @__PURE__ */ jsx(Button, {
			type: "button",
			size: "icon-xs",
			variant: "soft",
			"aria-label": ariaLabel,
			disabled: edit.pending,
			"data-slot": "inline-edit-submit",
			className: cn(classNames.submit, className),
			onMouseDown: (e) => e.preventDefault(),
			onClick: submitAndReturn,
			children: children ?? /* @__PURE__ */ jsx(CheckIcon, {
				size: 14,
				className: "size-3"
			})
		});
	}
	/** Cancels the edit. */
	function Cancel({ className, children, "aria-label": ariaLabelProp }) {
		const msg = usePickersMessages();
		const ariaLabel = ariaLabelProp ?? msg.cancel;
		const { edit, classNames, cancelAndReturn } = useInlineEditContext();
		return /* @__PURE__ */ jsx(Button, {
			type: "button",
			size: "icon-xs",
			variant: "ghost",
			"aria-label": ariaLabel,
			disabled: edit.pending,
			"data-slot": "inline-edit-cancel",
			className: cn(classNames.cancel, className),
			onMouseDown: (e) => e.preventDefault(),
			onClick: cancelAndReturn,
			children: children ?? /* @__PURE__ */ jsx(XIcon, {
				size: 14,
				className: "size-3"
			})
		});
	}
	return {
		Root,
		Preview,
		Input: Input$1,
		Error: ErrorMessage,
		Controls,
		Submit,
		Cancel,
		useContext: useInlineEditContext
	};
}
const textParts = createInlineEdit({ codec: TEXT_CODEC });
/** The ready-made text inline edit, composed only from the public parts: preview, input, controls, error. */
function InlineEditPreset({ value, defaultValue = "", multiline = false, controls = false, placeholder, ...root }) {
	const state = value === void 0 ? { defaultValue } : { value };
	return /* @__PURE__ */ jsx(textParts.Root, {
		...state,
		placeholder,
		...root,
		children: (edit) => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx(textParts.Preview, {}),
			edit.editing ? /* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-1",
				children: [/* @__PURE__ */ jsx(textParts.Input, {
					multiline,
					placeholder,
					className: "flex-1"
				}), controls ? /* @__PURE__ */ jsx(textParts.Controls, { className: "pt-0.5" }) : null]
			}) : null,
			/* @__PURE__ */ jsx(textParts.Error, {})
		] })
	});
}
/** The text inline edit (see file header), plus its parts. For other value types use {@link createInlineEdit}. */
const InlineEdit = /* @__PURE__ */ Object.assign(InlineEditPreset, textParts);
//#endregion
export { InlineEdit, TEXT_CODEC, createInlineEdit };
