"use client";
import { cn } from "./utils.js";
import { useUIDefaults, withDefaults } from "./defaults.js";
import { OTPFieldPreview, otpAutoFocusIndex, otpGroups, otpModelOptions } from "@kitora/primitives/react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/otp-field.tsx
/**
* A one-time-code field: one box per character. Typing moves on, a paste or an autofill spreads the whole code, Backspace steps
* back and the arrow keys move between boxes. `length` boxes need `length` `OTPFieldInput` inside; `validationType` picks digits, letters or both,
* `mask` hides the characters and `onValueComplete` fires once the last box is filled. Works with `Field` (the label names the group and the
* first box). Built from Base UI's OTPFieldPreview parts.
*/
function OTPFieldRoot({ className, ...props }) {
	return /* @__PURE__ */ jsx(OTPFieldPreview.Root, {
		"data-slot": "otp-field",
		className: cn("flex items-center gap-1.5", className),
		...props
	});
}
/** Size and text per opt-in size, merged before `className` so a caller's own size or text still wins (plain classes, not `data-[size]:`
* variants, whose higher specificity would beat it). `md` adds nothing: the default box is untouched. */
const OTP_SIZE_CLASS = {
	sm: "size-[calc(var(--dk-otp-size,calc(var(--spacing)*10))*0.8)] text-[14px]",
	lg: "size-[calc(var(--dk-otp-size,calc(var(--spacing)*10))*1.2)] text-[20px]"
};
/** One box of the code. */
function OTPFieldInput({ className, size, ...props }) {
	return /* @__PURE__ */ jsx(OTPFieldPreview.Input, {
		"data-slot": "otp-field-input",
		"data-size": size === "md" ? void 0 : size,
		className: cn("size-[var(--dk-otp-size,calc(var(--spacing)*10))] rounded-[var(--dk-otp-radius,calc(var(--radius)*0.75))] border border-input bg-[color:var(--dk-otp-bg,var(--background))] shadow-[shadow:var(--dk-otp-shadow,0_0_#0000)] text-center font-mono text-[17px] font-medium tabular-nums caret-primary outline-none transition-[border-color,box-shadow] dark:bg-[color:var(--dk-otp-bg,color-mix(in_oklab,var(--input)_30%,transparent))]", "data-filled:border-foreground/25 focus:border-[color:var(--dk-otp-focus-border,var(--ring))] focus:ring-[length:var(--dk-otp-ring-w,3px)] focus:ring-[color:var(--dk-otp-ring,color-mix(in_oklab,var(--ring)_40%,transparent))] focus:inset-shadow-[var(--dk-otp-focus-line,0_0_#0000)] data-filled:focus:border-[color:var(--dk-otp-filled-focus-border,color-mix(in_oklab,var(--foreground)_25%,transparent))]", "aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50", size && size !== "md" ? OTP_SIZE_CLASS[size] : void 0, className),
		...props
	});
}
/** A dash between two groups of boxes. */
function OTPFieldSeparator({ className, ...props }) {
	return /* @__PURE__ */ jsx(OTPFieldPreview.Separator, {
		"data-slot": "otp-field-separator",
		className: cn("h-px w-2.5 bg-muted-foreground/50", className),
		...props
	});
}
/** A run of boxes between separators. */
function OTPFieldGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "otp-field-group",
		className: cn("flex items-center gap-1.5", className),
		...props
	});
}
/** The English strings `OTPField` uses for any label `labels` leaves out. */
const DEFAULT_OTP_FIELD_LABELS = { group: "One-time code" };
/**
* The one-time-code preset: `length` boxes in groups with a separator between them (`groupSize`), sized by `size` from the `otp`
* slot, `charset` `numeric` or upper-cased `alphanumeric`, `onComplete` once the last box is filled, `invalid`, `autoFocus` (the
* first empty box), `autoComplete="one-time-code"` on the first box (an autofilled code spreads), `name` posting the code, each
* box named "One-time code, character N of M" (`labels`). Keyboard and ARIA are the primitives' (typing advances, paste and
* autofill spread, Backspace steps back, arrows, Home / End, right to left flips the arrows). The pickers kit's `OtpField`, the
* auth kit's re-export and the form kit's `OTPField` render this.
*/
function OTPField(inProps) {
	const d = useUIDefaults("otpField");
	const { groupSize, size, labels: labelsProp, name, form, required, id, className, classNames = {}, ...options } = withDefaults(d, inProps);
	const length = options.length ?? 6;
	const labels = {
		...DEFAULT_OTP_FIELD_LABELS,
		...options.label === void 0 ? {} : { group: options.label },
		...labelsProp
	};
	const groups = otpGroups(length, groupSize);
	const [autoFocusIndex] = React.useState(() => otpAutoFocusIndex(options));
	return /* @__PURE__ */ jsx(OTPFieldRoot, {
		...otpModelOptions(options),
		id,
		name,
		form,
		required,
		"aria-label": labels.group,
		"data-invalid": options.invalid ? "" : void 0,
		className: cn(classNames.root, className),
		children: groups.map((group, g) => /* @__PURE__ */ jsxs(React.Fragment, { children: [g > 0 ? /* @__PURE__ */ jsx(OTPFieldSeparator, {
			"aria-hidden": true,
			className: classNames.separator
		}) : null, /* @__PURE__ */ jsx(OTPFieldGroup, {
			className: classNames.group,
			children: group.map((index) => /* @__PURE__ */ jsx(OTPFieldInput, {
				index,
				size,
				autoFocus: autoFocusIndex === index || void 0,
				"aria-label": `${labels.group}, character ${index + 1} of ${length}`,
				"aria-invalid": options.invalid || void 0,
				className: classNames.slot
			}, index))
		})] }, group[0]))
	});
}
//#endregion
export { DEFAULT_OTP_FIELD_LABELS, OTPField, OTPFieldGroup, OTPFieldInput, OTPFieldRoot, OTPFieldSeparator };
