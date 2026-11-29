"use client";
import { parseNumberInput } from "../core/number.js";
import { useFormStore } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, TextChrome, describedBy, labelIdOf, useAdornments } from "./field-shell.js";
import { OptionSelect } from "./option-select.js";
import { defaultAutoComplete } from "./autocomplete.js";
import { fieldOptions, nativeAttrs } from "./field-options.js";
import { CreateRelatedButton } from "./form-dialog.js";
import { useOverlaySurface } from "./overlay.js";
import { SheetSelect } from "./sheet-select.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { mergeProps, useMask, useMergedRefs } from "@kitora/primitives/react";
import { Input } from "@kitora/ui/input";
import { NumberInput } from "@kitora/pickers/ui";
import { Textarea } from "@kitora/ui/textarea";
import { Checkbox } from "@kitora/ui/checkbox";
import { Switch } from "@kitora/ui/switch";
//#region src/fields/fields.tsx
/** An inherited value as placeholder text: primitives only (an object has no honest one-line form). */
function inheritedText(v) {
	return typeof v === "string" || typeof v === "number" ? String(v) : void 0;
}
/** The inherit affordances under a text control (see {@link InheritActions}); nothing when none apply. */
function InheritButtons({ path, value, inherited, actions }) {
	const store = useFormStore();
	if (!actions) return null;
	const empty = value === void 0 || value === null || value === "";
	if (empty && inherited !== void 0 && actions.adopt) return /* @__PURE__ */ jsx("button", {
		type: "button",
		className: "h-6 w-fit rounded px-1.5 text-[12px] text-muted-foreground hover:bg-muted hover:text-foreground",
		"data-inherit-action": "adopt",
		onClick: () => store.adopt(path),
		children: actions.adopt
	});
	if (!empty && actions.inherit) return /* @__PURE__ */ jsx("button", {
		type: "button",
		className: "h-6 w-fit rounded px-1.5 text-[12px] text-muted-foreground hover:bg-muted hover:text-foreground",
		"data-inherit-action": "inherit",
		onClick: () => store.inherit(path),
		children: actions.inherit
	});
	return null;
}
/** Input types whose values are left-to-right in every language (bidi-isolated by default, H22). */
const LTR_INPUT_TYPES = [
	"email",
	"url",
	"tel",
	"number",
	"password"
];
/** The control direction for an input `type` unless the author chose one. */
function inputDir(type, dir) {
	return dir ?? (LTR_INPUT_TYPES.includes(type) ? "ltr" : void 0);
}
/** Single-line text input bound to a string path; `type` passes through (email, url, tel…). */
function TextField({ name, type = "text", ref, inputProps, dir, inheritActions, mask, ...rest }) {
	const f = useField(name, fieldOptions(rest, type));
	const text = typeof f.value === "string" ? f.value : "";
	const controlDir = inputDir(type, dir);
	const adorn = useAdornments(f.name, f.value, rest.prefix, rest.suffix);
	const control = {
		id: f.id,
		"aria-labelledby": f.labelledBy,
		...nativeAttrs(rest, defaultAutoComplete(type)),
		type,
		dir: controlDir,
		inputMode: rest.inputMode,
		placeholder: rest.placeholder ?? inheritedText(f.inherited),
		disabled: rest.disabled || f.disabled,
		"aria-invalid": f.error ? true : void 0,
		"aria-describedby": describedBy(f.id, f.error, rest.description)
	};
	return /* @__PURE__ */ jsxs(FieldShell, {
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, {
			value: f.value,
			dir: controlDir
		}),
		submitAs: {
			name: f.name,
			value: f.value,
			native: !mask
		},
		children: [/* @__PURE__ */ jsx(TextChrome, {
			prefix: adorn.prefix,
			suffix: adorn.suffix,
			counter: rest.counter,
			length: text.length,
			maxLength: rest.maxLength,
			children: mask ? /* @__PURE__ */ jsx(MaskedTextInput, {
				mask,
				value: text,
				onValueChange: (raw) => f.setValue(raw),
				inputRef: ref,
				control,
				onBlur: f.onBlur,
				onFocus: f.onFocus,
				inputProps
			}) : /* @__PURE__ */ jsx(Input, {
				...control,
				ref,
				name: f.name,
				value: f.value ?? "",
				onChange: (e) => f.setValue(e.target.value),
				onBlur: f.onBlur,
				onFocus: f.onFocus,
				...inputProps
			})
		}), /* @__PURE__ */ jsx(InheritButtons, {
			path: f.name,
			value: f.value,
			inherited: f.inherited,
			actions: inheritActions
		})]
	});
}
/**
* TextField's input with a `mask`: the primitives' `useMask` formats as the person types and keeps the
* caret; the stored value is the raw one (only the characters typed into the slots), which FieldShell posts.
*/
function MaskedTextInput(props) {
	const { mask, value, onValueChange, inputRef, control, onBlur, onFocus, inputProps } = props;
	const { ref: maskRef, ...maskProps } = useMask({
		mask,
		value,
		onValueChange
	}).inputProps;
	const ref = useMergedRefs(inputRef, maskRef);
	return /* @__PURE__ */ jsx(Input, {
		...control,
		...mergeProps(maskProps, {
			onBlur,
			onFocus
		}),
		inputMode: control.inputMode ?? maskProps.inputMode,
		ref,
		...inputProps
	});
}
/** The number field shows plain digits (no grouping, every typed decimal), in one fixed notation, so the text is what a native number input showed and what it posts. */
const NUMBER_TEXT_LOCALE = "en-US";
const NUMBER_TEXT_FORMAT = {
	useGrouping: false,
	maximumFractionDigits: 20
};
/** Restores the ui `Input` look on pickers' borderless spinbutton (it is drawn for pickers' own shell; in a form the input is the bordered control, so prefix/suffix chrome can square its corners). */
const NUMBER_INPUT_CLASS = "h-8 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input px-2.5 py-1 text-base shadow-none focus-visible:ring-3 focus-visible:ring-ring md:text-sm dark:bg-input/30";
/**
* A number. The stored value is a finite number or the `empty` value
* (`undefined` by default, `null` with `empty="null"`) — never NaN.
* The control is pickers' `NumberInput` spinbutton (↑/↓ step, Shift/PageUp for
* ten, Home/End), committing on every keystroke like a native number input.
*/
function NumberField({ name, empty, ref, inputProps, dir, ...rest }) {
	const f = useField(name, fieldOptions(rest, "number"));
	const shown = typeof f.value === "number" && Number.isFinite(f.value) ? f.value : void 0;
	const controlDir = inputDir("number", dir);
	const adorn = useAdornments(f.name, shown, rest.prefix, rest.suffix);
	const { value: _value, defaultValue: _defaultValue, type: _type, min: _min, max: _max, step: _step, role: _role, ...hostInputProps } = inputProps ?? {};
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, {
			value: shown,
			dir: controlDir
		}),
		submitAs: {
			name: f.name,
			value: shown,
			native: true
		},
		children: /* @__PURE__ */ jsx(TextChrome, {
			prefix: adorn.prefix,
			suffix: adorn.suffix,
			counter: rest.counter,
			length: shown === void 0 ? 0 : String(shown).length,
			maxLength: rest.maxLength,
			children: /* @__PURE__ */ jsx(NumberInput.Root, {
				id: f.id,
				value: shown ?? null,
				onValueChange: (v) => f.setValue(v === null ? parseNumberInput("", empty) : v),
				commitOnInput: true,
				locale: NUMBER_TEXT_LOCALE,
				format: NUMBER_TEXT_FORMAT,
				disabled: rest.disabled || f.disabled,
				"aria-labelledby": f.labelledBy,
				"aria-describedby": describedBy(f.id, f.error, rest.description),
				className: "flex w-full",
				children: /* @__PURE__ */ jsx(NumberInput.Input, {
					ref,
					name: f.name,
					...nativeAttrs(rest),
					dir: controlDir,
					placeholder: rest.placeholder,
					"aria-invalid": f.error ? true : void 0,
					onBlur: f.onBlur,
					onFocus: f.onFocus,
					...hostInputProps,
					className: cn(NUMBER_INPUT_CLASS, hostInputProps.className)
				})
			})
		})
	});
}
/** Rows a textarea shows when the author gives none. */
const DEFAULT_TEXTAREA_ROWS = 3;
/** Multi-line text bound to a string path. */
function TextareaField({ name, rows, ref, inputProps, ...rest }) {
	const f = useField(name, fieldOptions(rest, "textarea", { props: { rows } }));
	const text = typeof f.value === "string" ? f.value : "";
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: f.value }),
		submitAs: {
			name: f.name,
			value: f.value,
			native: true
		},
		children: /* @__PURE__ */ jsx(TextChrome, {
			counter: rest.counter,
			length: text.length,
			maxLength: rest.maxLength,
			children: /* @__PURE__ */ jsx(Textarea, {
				id: f.id,
				"aria-labelledby": f.labelledBy,
				ref,
				name: f.name,
				autoComplete: rest.autoComplete,
				maxLength: rest.maxLength,
				minLength: rest.minLength,
				autoFocus: rest.autoFocus,
				rows: rows ?? DEFAULT_TEXTAREA_ROWS,
				value: f.value ?? "",
				placeholder: rest.placeholder,
				disabled: rest.disabled || f.disabled,
				"aria-invalid": f.error ? true : void 0,
				"aria-describedby": describedBy(f.id, f.error, rest.description),
				onChange: (e) => f.setValue(e.target.value),
				onBlur: f.onBlur,
				onFocus: f.onFocus,
				...inputProps
			})
		})
	});
}
/** A model option as a select option: values are strings in a select; a non-string label shows the value. */
const toSelectOption = (o) => ({
	value: String(o.value),
	label: typeof o.label === "string" ? o.label : String(o.value)
});
/** Single select over static or model-driven options; `onStale` decides what happens when the current value leaves the option list. */
function SelectField({ name, options: source, createRelated, onStale, ...rest }) {
	const msg = useMessages();
	const [created, setCreated] = useState([]);
	const given = Array.isArray(source) ? source : void 0;
	const staticOptions = given && created.length ? [...given, ...created.filter((c) => !given.some((o) => o.value === c.value))] : given;
	const f = useField(name, {
		...fieldOptions(rest, "select", { options: staticOptions ?? source }),
		onStale
	});
	const options = staticOptions ?? (f.options ?? []).map(toSelectOption);
	const selected = options.find((o) => o.value === f.value)?.label;
	const surface = useOverlaySurface();
	return /* @__PURE__ */ jsxs(FieldShell, {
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: selected }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: [surface === "sheet" ? /* @__PURE__ */ jsx(SheetSelect, {
			id: f.id,
			labelledBy: f.labelledBy,
			value: f.value,
			options,
			onChange: (v) => f.setValue(v),
			title: rest.label ?? rest.placeholder ?? msg.t("picker.chooseOption"),
			placeholder: rest.placeholder,
			disabled: rest.disabled || f.disabled,
			invalid: !!f.error,
			describedBy: describedBy(f.id, f.error, rest.description)
		}) : /* @__PURE__ */ jsx(OptionSelect, {
			id: f.id,
			"aria-labelledby": f.labelledBy ?? labelIdOf(f.id),
			"aria-describedby": describedBy(f.id, f.error, rest.description),
			options,
			value: f.value,
			onChange: (v) => f.setValue(v),
			placeholder: rest.placeholder ?? msg.t("picker.choose"),
			emptyText: msg.t("picker.noResults"),
			disabled: rest.disabled || f.disabled,
			invalid: !!f.error,
			onFocus: f.onFocus,
			onBlur: f.onBlur,
			className: "h-7 w-full text-[13px]"
		}), createRelated ? /* @__PURE__ */ jsx(CreateRelatedButton, {
			spec: createRelated,
			disabled: rest.disabled || f.disabled,
			onCreated: (o) => {
				setCreated((cur) => [...cur, o]);
				f.setValue(o.value);
			}
		}) : null]
	});
}
/** One checkbox bound to a boolean path. */
function CheckboxField({ name, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions(rest, "checkbox"));
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating || f.confirming,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		inlineLabel: true,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: msg.t(f.value ? "boolean.yes" : "boolean.no") }),
		submitAs: {
			name: f.name,
			value: f.value === true
		},
		children: /* @__PURE__ */ jsx(Checkbox, {
			id: f.id,
			"aria-labelledby": f.labelledBy,
			checked: !!f.value,
			disabled: rest.disabled || f.disabled || f.confirming,
			"aria-busy": f.confirming || void 0,
			"aria-invalid": f.error ? true : void 0,
			"aria-describedby": describedBy(f.id, f.error, rest.description),
			onCheckedChange: (checked) => f.setValue(!!checked)
		})
	});
}
/**
* On/off switch bound to a boolean path (same value contract as `CheckboxField`).
* Gap H — `tristate`: an UNSET value (`undefined`/`null`) is a third state, "inherit",
* and the switch shows the field's `inherited` boolean instead of off; any click writes
* an explicit boolean, and `store.inherit(path)` goes back to unset. The control carries
* `data-inherit-state="inherit" | "override"` for the host's caption.
*/
function SwitchField({ name, tristate = false, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions(rest, "switch"));
	const inheriting = tristate && (f.value === void 0 || f.value === null);
	const on = inheriting ? f.inherited === true : f.value === true;
	return /* @__PURE__ */ jsx(FieldShell, {
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating || f.confirming,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		inlineLabel: true,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: msg.t(on ? "boolean.on" : "boolean.off") }),
		submitAs: {
			name: f.name,
			value: inheriting ? "" : f.value === true
		},
		children: /* @__PURE__ */ jsx(Switch, {
			id: f.id,
			"aria-labelledby": f.labelledBy,
			checked: on,
			"data-inherit-state": tristate ? inheriting ? "inherit" : "override" : void 0,
			disabled: rest.disabled || f.disabled || f.confirming,
			"aria-busy": f.confirming || void 0,
			"aria-invalid": f.error ? true : void 0,
			"aria-describedby": describedBy(f.id, f.error, rest.description),
			onCheckedChange: (checked) => f.setValue(!!checked)
		})
	});
}
//#endregion
export { CheckboxField, LTR_INPUT_TYPES, NumberField, SelectField, SwitchField, TextField, TextareaField, inputDir };
