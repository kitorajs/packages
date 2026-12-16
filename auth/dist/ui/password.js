"use client";
import { usePasswordStrength } from "../react/use-password.js";
import { AuthField, fieldControlProps, useAuthField } from "./parts.js";
import { useEffect } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Check, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { PasswordInput } from "@kitora/ui/password-input";
//#region src/ui/password.tsx
/**
* `@kitora/ui`'s `PasswordInput`, compact (13px) and wired to the enclosing `<AuthField>` (label,
* hint or error, invalid state), as `AuthInput` is for a text input. The Caps Lock hint is on by
* default here, as auth forms always had it; pass `capsLockHint={false}` on a confirm field.
* Outside a field, use `PasswordInput` from `@kitora/ui/password-input` directly: auth does not
* re-export it, so a bare input can never sit in an `<AuthField>` without its label wiring. For your
* own markup, `usePasswordReveal` gives the same behaviour as prop getters.
*/
function AuthPasswordInput({ capsLockHint = true, className, ...props }) {
	const field = useAuthField();
	return /* @__PURE__ */ jsx(PasswordInput, {
		...fieldControlProps(field),
		capsLockHint,
		className: cn("rounded-md text-[13px] md:text-[13px]", className),
		...props
	});
}
/** Bar colour per score; a host restyles through `classNames.bar` or the `data-score` attribute. */
const STRENGTH_BAR_CLASS = {
	0: "bg-destructive",
	1: "bg-destructive",
	2: "bg-amber-500",
	3: "bg-emerald-500",
	4: "bg-emerald-600"
};
const STRENGTH_SEGMENTS = 4;
/** A four-segment strength meter with the score's label, and the estimator's warning below. */
function PasswordStrengthMeter({ strength, className, classNames, showFeedback = true, renderLabel }) {
	const score = strength?.score ?? 0;
	const empty = !strength || strength.guessesLog10 === 0;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "password-strength",
		"data-score": empty ? void 0 : score,
		className: cn("grid gap-1", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsx("div", {
				className: cn("flex flex-1 gap-1", classNames?.bars),
				role: "meter",
				"aria-label": "Password strength",
				"aria-valuemin": 0,
				"aria-valuemax": 4,
				"aria-valuenow": empty ? 0 : score,
				"aria-valuetext": empty ? "Empty" : strength.label,
				children: Array.from({ length: STRENGTH_SEGMENTS }, (_, i) => /* @__PURE__ */ jsx("span", {
					"data-on": !empty && i < Math.max(1, score) ? "" : void 0,
					className: cn("h-1 flex-1 rounded-full bg-muted transition-colors", !empty && i < Math.max(1, score) && STRENGTH_BAR_CLASS[score], classNames?.bar)
				}, i))
			}), /* @__PURE__ */ jsx("span", {
				className: cn("w-[72px] text-right text-[11.5px] text-muted-foreground tabular-nums", classNames?.label),
				children: empty ? "" : renderLabel ? renderLabel(strength) : strength.label
			})]
		}), showFeedback && !empty && strength.warning ? /* @__PURE__ */ jsx("p", {
			className: cn("text-[11.5px] text-muted-foreground", classNames?.feedback),
			children: strength.warning
		}) : null]
	});
}
/** The password policy as a list of rules, each ticked once the typed value passes it. */
function PasswordChecklist({ rules, className, classNames, renderRule }) {
	return /* @__PURE__ */ jsx("ul", {
		"data-slot": "password-checklist",
		className: cn("grid gap-0.5 text-[12px]", className),
		"aria-label": "Password requirements",
		children: rules.map((r) => /* @__PURE__ */ jsxs("li", {
			"data-rule": r.id,
			"data-passed": r.passed ? "" : void 0,
			className: cn("flex items-center gap-1.5", r.passed ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground", classNames?.item),
			children: [renderRule ? renderRule(r) : /* @__PURE__ */ jsxs(Fragment, { children: [r.passed ? /* @__PURE__ */ jsx(Check, {
				className: cn("size-3", classNames?.icon),
				"aria-hidden": true
			}) : /* @__PURE__ */ jsx(X, {
				className: cn("size-3 opacity-60", classNames?.icon),
				"aria-hidden": true
			}), /* @__PURE__ */ jsx("span", { children: r.label })] }), /* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: r.passed ? "(met)" : "(not met)"
			})]
		}, r.id))
	});
}
/** Password + meter + checklist, for sign-up, reset and change password. */
function NewPasswordField({ value, onValueChange, label = "Password", hint, placeholder, name = "new-password", error, policy, estimator, userInputs, show, onAcceptableChange, autoFocus, className, classNames, ...slots }) {
	const check = usePasswordStrength(value, {
		policy,
		estimator,
		userInputs
	});
	useEffect(() => {
		onAcceptableChange?.(check.acceptable);
	}, [check.acceptable, onAcceptableChange]);
	return /* @__PURE__ */ jsxs(AuthField, {
		name,
		label,
		hint,
		error,
		className,
		...slots,
		children: [
			/* @__PURE__ */ jsx(AuthPasswordInput, {
				name,
				autoComplete: "new-password",
				placeholder,
				value,
				onChange: (e) => onValueChange(e.target.value),
				autoFocus,
				required: true,
				className: classNames?.input
			}),
			show?.meter === false ? null : /* @__PURE__ */ jsx(PasswordStrengthMeter, {
				strength: value ? check.strength : null,
				className: classNames?.meter
			}),
			show?.checklist === false || !value ? null : /* @__PURE__ */ jsx(PasswordChecklist, {
				rules: check.rules,
				className: classNames?.checklist
			})
		]
	});
}
//#endregion
export { AuthPasswordInput, NewPasswordField, PasswordChecklist, PasswordStrengthMeter, STRENGTH_BAR_CLASS };
