"use client";
import { CARD_CVC_MASK, CARD_EXPIRY_MASK, cardDigits, cardExpiryCodec, cardNumberCodec, cardNumberMask, detectCardBrand } from "../core/catalog/card.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { FieldScope } from "../react/scope.js";
import { FormGrid, GROUP_TITLE_CLASS } from "./layout.js";
import { ReadOnlyValue } from "./field-config.js";
import { GroupTitle, labelSlotsOf } from "./field-help.js";
import { FieldShell, TextChrome, describedBy, useAdornments } from "./field-shell.js";
import { fieldOptions, nativeAttrs } from "./field-options.js";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { mergeProps, useMask, useMergedRefs } from "@kitora/primitives/react";
import { Input } from "@kitora/ui/input";
//#region src/fields/card.tsx
/** Brand names as shown beside the number. */
const CARD_BRAND_LABELS = {
	visa: "Visa",
	mastercard: "Mastercard",
	amex: "Amex",
	discover: "Discover",
	diners: "Diners",
	jcb: "JCB",
	unionpay: "UnionPay",
	unknown: ""
};
const LUHN_RULE = { rule: "luhn" };
const NOT_EXPIRED_RULE = { rule: "notExpired" };
/** A card number: grouped display, digits canonical, brand shown, `luhn` rule. */
function CardNumberField({ name, ref, inputProps, sensitive = "pci", ...rest }) {
	const rules = [...rest.rules ?? [], LUHN_RULE];
	const f = useField(name, {
		...fieldOptions({
			...rest,
			rules,
			sensitive
		}, "cardNumber"),
		codec: "cardNumber"
	});
	const digits = cardDigits(f.value);
	const brand = detectCardBrand(digits);
	const masked = digits ? `•••• ${digits.slice(-4)}` : void 0;
	const adorn = useAdornments(f.name, f.value, void 0, rest.suffix);
	const { ref: maskRef, ...maskProps } = useMask({
		mask: cardNumberMask,
		value: digits,
		onValueChange: (raw) => f.setValue(cardNumberCodec.parse(raw))
	}).inputProps;
	const inputRef = useMergedRefs(ref, maskRef);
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: masked }),
		submitAs: {
			name: f.name,
			value: digits || void 0
		},
		children: /* @__PURE__ */ jsx(TextChrome, {
			length: digits.length,
			suffix: /* @__PURE__ */ jsx("span", {
				"data-card-brand": brand,
				className: "min-w-[4.5ch] text-center",
				children: CARD_BRAND_LABELS[brand] || adorn.suffix || "—"
			}),
			children: /* @__PURE__ */ jsx(Input, {
				dir: "ltr",
				id: f.id,
				"aria-labelledby": f.labelledBy,
				ref: inputRef,
				...nativeAttrs(rest, "cc-number"),
				...mergeProps(maskProps, {
					onBlur: f.onBlur,
					onFocus: f.onFocus
				}),
				inputMode: "numeric",
				placeholder: rest.placeholder ?? "1234 1234 1234 1234",
				disabled: rest.disabled || f.disabled,
				"aria-invalid": f.error ? true : void 0,
				"aria-describedby": describedBy(f.id, f.error, rest.description),
				className: "tabular-nums",
				...inputProps
			})
		})
	});
}
/** A card expiry typed as digits (`0729` → `07/29`); `notExpired` rule; `cc-exp`. */
function CardExpiryField({ name, ref, inputProps, ...rest }) {
	const msg = useMessages();
	const rules = [...rest.rules ?? [], NOT_EXPIRED_RULE];
	const f = useField(name, {
		...fieldOptions({
			...rest,
			rules
		}, "cardExpiry"),
		codec: "cardExpiry"
	});
	const value = typeof f.value === "string" ? f.value : "";
	const { ref: maskRef, ...maskProps } = useMask({
		mask: CARD_EXPIRY_MASK,
		eager: true,
		value: cardDigits(value),
		onValueChange: (raw) => f.setValue(cardExpiryCodec.parse(raw))
	}).inputProps;
	const inputRef = useMergedRefs(ref, maskRef);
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: value || void 0 }),
		submitAs: {
			name: f.name,
			value: value || void 0
		},
		children: /* @__PURE__ */ jsx(Input, {
			dir: "ltr",
			id: f.id,
			"aria-labelledby": f.labelledBy,
			ref: inputRef,
			...nativeAttrs(rest, "cc-exp"),
			...mergeProps(maskProps, {
				onBlur: f.onBlur,
				onFocus: f.onFocus
			}),
			inputMode: "numeric",
			placeholder: rest.placeholder ?? msg.t("card.expiryPlaceholder"),
			disabled: rest.disabled || f.disabled,
			"aria-invalid": f.error ? true : void 0,
			"aria-describedby": describedBy(f.id, f.error, rest.description),
			className: "tabular-nums",
			...inputProps
		})
	});
}
/** Longest CVC (Amex uses 4 digits, every other brand 3). */
const MAX_CVC_LENGTH = 4;
/** A card security code: digits only, `cc-csc`, `sensitive: "pci"` (never shown in read-only views). */
function CardCvcField({ name, ref, inputProps, sensitive = "pci", ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions({
		...rest,
		sensitive,
		pattern: rest.pattern ?? "\\d{3,4}"
	}, "text"));
	const value = typeof f.value === "string" ? f.value : "";
	const { ref: maskRef, ...maskProps } = useMask({
		mask: CARD_CVC_MASK,
		value: cardDigits(value).slice(0, MAX_CVC_LENGTH),
		onValueChange: (raw) => f.setValue(raw)
	}).inputProps;
	const inputRef = useMergedRefs(ref, maskRef);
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: value ? "•••" : void 0 }),
		submitAs: {
			name: f.name,
			value: value || void 0
		},
		children: /* @__PURE__ */ jsx(Input, {
			dir: "ltr",
			id: f.id,
			"aria-labelledby": f.labelledBy,
			ref: inputRef,
			...nativeAttrs({
				...rest,
				maxLength: rest.maxLength ?? MAX_CVC_LENGTH
			}, "cc-csc"),
			...mergeProps(maskProps, {
				onBlur: f.onBlur,
				onFocus: f.onFocus
			}),
			inputMode: "numeric",
			placeholder: rest.placeholder ?? msg.t("card.cvc"),
			disabled: rest.disabled || f.disabled,
			"aria-invalid": f.error ? true : void 0,
			"aria-describedby": describedBy(f.id, f.error, rest.description),
			className: "tabular-nums",
			...inputProps
		})
	});
}
/**
* Number + expiry + CVC under one group path (`<FieldScope>`), so each part
* keeps its own node, rule and error message — a definition writes the same
* three as `f.group("card", [f.cardNumber("number"), f.cardExpiry("expiry"), f.text("cvc")])`.
*/
function PaymentCardField({ name, label, required, className, ...slots }) {
	const msg = useMessages();
	const titleId = useId();
	return /* @__PURE__ */ jsx(FieldScope, {
		name,
		label: typeof label === "string" ? label : void 0,
		children: /* @__PURE__ */ jsxs("div", {
			className: cn("flex flex-col gap-1.5", className),
			role: "group",
			"aria-label": typeof label === "string" ? label : label ? void 0 : msg.t("card.group"),
			"aria-labelledby": label && typeof label !== "string" ? titleId : void 0,
			children: [label ? /* @__PURE__ */ jsx(GroupTitle, {
				name,
				label,
				titleId,
				className: cn(GROUP_TITLE_CLASS, "mb-0.5"),
				...labelSlotsOf(slots)
			}) : null, /* @__PURE__ */ jsxs(FormGrid, {
				cols: {
					base: 2,
					sm: 4
				},
				children: [
					/* @__PURE__ */ jsx(CardNumberField, {
						name: ".number",
						label: msg.t("card.number"),
						required,
						span: {
							base: 2,
							sm: 2
						}
					}),
					/* @__PURE__ */ jsx(CardExpiryField, {
						name: ".expiry",
						label: msg.t("card.expiry"),
						required,
						span: 1
					}),
					/* @__PURE__ */ jsx(CardCvcField, {
						name: ".cvc",
						label: msg.t("card.cvc"),
						required,
						span: 1
					})
				]
			})]
		})
	});
}
//#endregion
export { CARD_BRAND_LABELS, CardCvcField, CardExpiryField, CardNumberField, PaymentCardField };
