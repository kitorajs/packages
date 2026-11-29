"use client";
import { sharedWord } from "../core/messages.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue, useFieldConfig } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, TextChrome, describedBy, labelIdOf, useAdornments } from "./field-shell.js";
import "./option-select.js";
import { fieldOptions, nativeAttrs } from "./field-options.js";
import { useOverlaySurface } from "./overlay.js";
import { SheetSearchSelect } from "./sheet-select.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { useUIDefaults } from "@kitora/ui/defaults";
import { Combobox } from "@kitora/collections/ui";
import { OtpField } from "@kitora/pickers/ui";
import { PasswordInput } from "@kitora/ui/password-input";
import { SecretInput } from "@kitora/ui/secret-input";
import { RadioGroup, RadioGroupItem } from "@kitora/ui/radio-group";
import { Slider } from "@kitora/ui/slider";
//#region src/fields/fields-extra.tsx
/** Longest run of mask dots the read-only view shows (never reveals the real length beyond it). */
const PASSWORD_MASK_MAX = 12;
/**
* The user's own login password. `autoComplete` defaults to `current-password`, or `new-password`
* with `new` (signup / change-password), so password managers save and fill
* the right credential. For a secret that is not a login password (an API token, an app
* secret, a signing key) use {@link SecretField}: password managers take this field for a
* credential and may open over a pasted token. Sensitive by default (`sensitive` = `true`):
* redacted in logs, never in drafts or other tabs.
*/
function PasswordField({ name, new: isNew = false, ref, inputProps, ...rest }) {
	const f = useField(name, fieldOptions(secretDefaults(rest), "password"));
	const msg = useMessages();
	const ui = useUIDefaults("passwordInput").labels;
	const text = typeof f.value === "string" ? f.value : "";
	const adorn = useAdornments(f.name, f.value, rest.prefix, rest.suffix);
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: text ? "•".repeat(Math.min(text.length, PASSWORD_MASK_MAX)) : void 0 }),
		submitAs: {
			name: f.name,
			value: f.value,
			native: true
		},
		children: /* @__PURE__ */ jsx(TextChrome, {
			prefix: adorn.prefix,
			suffix: adorn.suffix,
			counter: rest.counter,
			length: text.length,
			maxLength: rest.maxLength,
			children: /* @__PURE__ */ jsx(PasswordInput, {
				id: f.id,
				"aria-labelledby": f.labelledBy,
				ref,
				name: f.name,
				...nativeAttrs(rest, isNew ? "new-password" : "current-password"),
				dir: rest.dir ?? "ltr",
				labels: {
					show: sharedWord(msg, "password.show", ui?.show),
					hide: sharedWord(msg, "password.hide", ui?.hide)
				},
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
/** A secret field is sensitive unless the author classed it (`"pii"`, `"pci"`, …): redacted in logs, never in drafts or other tabs. */
function secretDefaults(props) {
	return props.sensitive === void 0 ? {
		...props,
		sensitive: true
	} : props;
}
/**
* A secret that is not a login password: an API token, an app secret, a signing key. Masked with the
* show / hide eye (the same parts as {@link PasswordField}), never presented to password managers as a
* credential (`autocomplete="off"` and the managers' ignore hints, `NOT_A_CREDENTIAL_ATTRS` in
* `@kitora/ui/secret-input`), typed verbatim (no spell check, autocorrect or capitalisation), with no
* strength meter. `pasteButton` adds a button that reads the clipboard and sets the value through the
* form; when the browser refuses or the clipboard is empty it says so under the field. Every word comes
* from the messages catalog (`secret.*`). Sensitive by default, like the password field. Left-to-right
* in every language unless `dir` says otherwise.
*/
function SecretField({ name, ref, inputProps, pasteButton = false, readClipboard, masking, ...rest }) {
	const f = useField(name, fieldOptions(secretDefaults(rest), "secret"));
	const msg = useMessages();
	const config = useFieldConfig();
	const ui = useUIDefaults("secretInput").labels;
	const text = typeof f.value === "string" ? f.value : "";
	const adorn = useAdornments(f.name, f.value, rest.prefix, rest.suffix);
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: text ? "•".repeat(Math.min(text.length, PASSWORD_MASK_MAX)) : void 0 }),
		submitAs: {
			name: f.name,
			value: f.value,
			native: true
		},
		children: /* @__PURE__ */ jsx(TextChrome, {
			prefix: adorn.prefix,
			suffix: adorn.suffix,
			counter: rest.counter,
			length: text.length,
			maxLength: rest.maxLength,
			children: /* @__PURE__ */ jsx(SecretInput, {
				id: f.id,
				"aria-labelledby": f.labelledBy,
				ref,
				name: f.name,
				...nativeAttrs(rest, "off"),
				dir: rest.dir ?? "ltr",
				value: text,
				onValueChange: (v) => f.setValue(v),
				masking: masking ?? config.secretMasking,
				pasteButton,
				readClipboard,
				labels: {
					show: sharedWord(msg, "secret.show", ui?.show),
					hide: sharedWord(msg, "secret.hide", ui?.hide),
					paste: sharedWord(msg, "secret.paste", ui?.paste),
					pasteRefused: sharedWord(msg, "secret.pasteRefused", ui?.pasteRefused),
					pasteEmpty: sharedWord(msg, "secret.pasteEmpty", ui?.pasteEmpty),
					maskingHint: sharedWord(msg, "secret.maskingHint", ui?.maskingHint)
				},
				placeholder: rest.placeholder,
				disabled: rest.disabled || f.disabled,
				"aria-invalid": f.error ? true : void 0,
				"aria-describedby": describedBy(f.id, f.error, rest.description),
				onBlur: f.onBlur,
				onFocus: f.onFocus,
				...inputProps
			})
		})
	});
}
/** Radio group bound to a string path. */
function RadioGroupField({ name, options, ...rest }) {
	const f = useField(name, fieldOptions(rest, "radio", { options }));
	const selected = options.find((o) => o.value === f.value)?.label;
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: selected }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: /* @__PURE__ */ jsx(RadioGroup, {
			value: f.value ?? "",
			onValueChange: (v) => f.setValue(String(v)),
			"aria-invalid": f.error ? true : void 0,
			className: "gap-1.5",
			children: options.map((o) => /* @__PURE__ */ jsxs("label", {
				className: "flex items-center gap-2 text-[13px]",
				children: [/* @__PURE__ */ jsx(RadioGroupItem, {
					value: o.value,
					disabled: rest.disabled || f.disabled
				}), o.label]
			}, o.value))
		})
	});
}
/** Range slider bound to a number path. */
function SliderField({ name, min = 0, max = 100, step = 1, ...rest }) {
	const f = useField(name, fieldOptions(rest, "slider"));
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: Number.isFinite(f.value) ? f.value : void 0 }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: /* @__PURE__ */ jsx(Slider, {
			"aria-labelledby": labelIdOf(f.id),
			min,
			max,
			step,
			value: Number.isFinite(f.value) ? f.value : min,
			onValueChange: (v) => f.setValue(Array.isArray(v) ? v[0] : v),
			disabled: rest.disabled || f.disabled
		})
	});
}
/** One-time-code input of `length` cells, bound to one string path (pickers' `OtpField`: paste, autofill spread, arrows, Backspace walking back). */
function OTPField({ name, length = 6, ...rest }) {
	const f = useField(name, fieldOptions(rest, "otp"));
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
			value: f.value
		},
		children: /* @__PURE__ */ jsx("div", {
			dir: "ltr",
			className: "w-fit",
			children: /* @__PURE__ */ jsx(OtpField, {
				length,
				value: f.value ?? "",
				onValueChange: (v) => f.setValue(v),
				autoComplete: rest.autoComplete ?? "one-time-code",
				label: typeof rest.label === "string" ? rest.label : void 0,
				invalid: f.error ? true : void 0,
				disabled: rest.disabled || f.disabled,
				groupSize: null,
				size: "sm",
				className: "gap-1",
				classNames: {
					group: "gap-1",
					slot: "w-8 text-[13px]"
				}
			})
		})
	});
}
/** Searchable single select over a static option list; `freeText` / `action` switch to the free-text combobox. */
function ComboboxField({ freeText = false, action, ...props }) {
	if (freeText || action !== void 0) return /* @__PURE__ */ jsx(FreeTextCombobox, {
		action,
		...props
	});
	return /* @__PURE__ */ jsx(PickerCombobox, { ...props });
}
const toItem = (o) => ({
	id: o.value,
	label: o.label,
	hint: o.hint
});
/**
* "Pick or type" (N11): the collections `Combobox` with `freeText`, so the typed
* text is the value unless it equals an option's label. An `action` resolves a
* new option, which is selected and remembered locally (a static list has
* nothing to refetch); a failed action shows its message under the field.
*/
function FreeTextCombobox({ name, options, action, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions(rest, "combobox", { props: { freeText: true } }));
	const [created, setCreated] = useState([]);
	const [actionError, setActionError] = useState(void 0);
	const all = [...options, ...created.filter((c) => !options.some((o) => o.value === c.value))];
	const shown = all.find((o) => o.value === f.value)?.label ?? f.value;
	const runAction = async (run) => {
		setActionError(void 0);
		try {
			const o = await run();
			setCreated((c) => [...c.filter((x) => x.value !== o.value), o]);
			return toItem(o);
		} catch (err) {
			setActionError(err instanceof Error ? err.message : msg.t("picker.createFailed"));
			return null;
		}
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: shown || void 0 }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: [/* @__PURE__ */ jsx(Combobox, {
			freeText: true,
			virtualized: all.length >= 100 || void 0,
			id: f.id,
			"aria-labelledby": f.labelledBy,
			"aria-describedby": describedBy(f.id, f.error, rest.description),
			items: all.map(toItem),
			value: f.value || null,
			clearable: false,
			onChange: (v) => f.setValue(v ?? ""),
			action: action ? {
				label: action.label,
				run: () => runAction(action.run)
			} : void 0,
			placeholder: rest.placeholder ?? msg.t("picker.search"),
			toggleLabel: (open) => msg.t(open ? "picker.hideOptions" : "picker.showOptions"),
			disabled: rest.disabled || f.disabled,
			invalid: !!f.error,
			onFocus: f.onFocus,
			onBlur: f.onBlur,
			className: "h-7 w-full text-[13px]"
		}), actionError ? /* @__PURE__ */ jsx("p", {
			role: "alert",
			className: "text-xs text-destructive",
			children: actionError
		}) : null]
	});
}
function PickerCombobox({ name, options, ...rest }) {
	const f = useField(name, fieldOptions(rest, "combobox", { options }));
	const msg = useMessages();
	const surface = useOverlaySurface();
	const selected = options.find((o) => o.value === f.value)?.label;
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: selected }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: surface === "sheet" ? /* @__PURE__ */ jsx(SheetSearchSelect, {
			id: f.id,
			labelledBy: labelIdOf(f.id),
			value: f.value,
			options: options.map((o) => ({
				value: o.value,
				label: o.label,
				text: o.label
			})),
			onChange: (v) => f.setValue(v),
			title: rest.label ?? msg.t("picker.chooseOption"),
			placeholder: rest.placeholder ?? msg.t("picker.choose"),
			searchPlaceholder: msg.t("picker.search"),
			emptyText: msg.t("picker.noMatches"),
			disabled: rest.disabled || f.disabled,
			invalid: !!f.error,
			describedBy: describedBy(f.id, f.error, rest.description)
		}) : /* @__PURE__ */ jsx(Combobox, {
			virtualized: options.length >= 100 || void 0,
			id: f.id,
			"aria-labelledby": f.labelledBy,
			"aria-describedby": describedBy(f.id, f.error, rest.description),
			items: options.map((o) => ({
				id: o.value,
				label: o.label,
				hint: o.hint
			})),
			value: f.value || null,
			clearable: false,
			onChange: (v) => f.setValue(v ?? ""),
			placeholder: rest.placeholder ?? msg.t("picker.search"),
			emptyText: msg.t("picker.noMatches"),
			toggleLabel: (open) => msg.t(open ? "picker.hideOptions" : "picker.showOptions"),
			disabled: rest.disabled || f.disabled,
			invalid: !!f.error,
			onFocus: f.onFocus,
			onBlur: f.onBlur,
			className: "h-7 w-full text-[13px]"
		})
	});
}
//#endregion
export { ComboboxField, OTPField, PasswordField, RadioGroupField, SecretField, SliderField };
