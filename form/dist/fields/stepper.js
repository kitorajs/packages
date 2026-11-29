"use client";
import { parseNumberInput } from "../core/number.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, describedBy } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { useEffect, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Minus, Plus } from "lucide-react";
//#region src/fields/stepper.tsx
/** Hold-to-repeat timing: wait before the first repeat, then the interval between repeats (ms). */
const STEPPER_REPEAT_DELAY_MS = 400;
/** Hold-to-repeat interval between repeats, in ms. */
const STEPPER_REPEAT_INTERVAL_MS = 80;
/** PageUp / PageDown move this many steps. */
const STEPPER_PAGE_STEPS = 10;
/** Clamp into [min, max] and round to the step's precision (0.1 + 0.2 shows 0.3, not 0.30000000000000004). */
function settle(n, step, min, max) {
	const decimals = (String(step).split(".")[1] ?? "").length;
	const rounded = Number(n.toFixed(decimals));
	return Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min ?? Number.NEGATIVE_INFINITY, rounded));
}
/** A number field with minus and plus buttons (hold to repeat) and arrow / Page keys, clamped to `min` and `max`. */
function NumberStepperField({ name, min, max, step = 1, ...rest }) {
	const msg = useMessages();
	const bounds = [...min !== void 0 ? [{
		rule: "min",
		value: min
	}] : [], ...max !== void 0 ? [{
		rule: "max",
		value: max
	}] : []];
	const rules = bounds.length ? [...rest.rules ?? [], ...bounds] : rest.rules;
	const f = useField(name, fieldOptions({
		...rest,
		rules
	}, "stepper", { props: {
		min,
		max,
		step
	} }));
	const value = typeof f.value === "number" && Number.isFinite(f.value) ? f.value : void 0;
	const latest = useRef(value);
	latest.current = value;
	const timer = useRef(void 0);
	const off = rest.disabled || f.disabled;
	useEffect(() => () => clearTimeout(timer.current), []);
	const by = (delta) => {
		const next = settle((latest.current ?? min ?? 0) + delta, step, min, max);
		latest.current = next;
		f.setValue(next);
	};
	const startRepeat = (delta) => {
		by(delta);
		const again = () => {
			by(delta);
			timer.current = setTimeout(again, 80);
		};
		timer.current = setTimeout(again, 400);
	};
	const stopRepeat = () => clearTimeout(timer.current);
	const btn = "inline-flex size-7 shrink-0 items-center justify-center border-input text-muted-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50";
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value }),
		submitAs: {
			name: f.name,
			value,
			native: true
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: cn("inline-flex w-fit items-stretch rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input", f.error && "border-destructive"),
			children: [
				/* @__PURE__ */ jsx("button", {
					type: "button",
					tabIndex: -1,
					"aria-label": msg.t("stepper.decrease"),
					disabled: off || min !== void 0 && value !== void 0 && value <= min,
					className: cn(btn, "rounded-s-lg border-e"),
					onPointerDown: (e) => {
						e.preventDefault();
						startRepeat(-step);
					},
					onPointerUp: stopRepeat,
					onPointerLeave: stopRepeat,
					onClick: (e) => e.detail === 0 ? by(-step) : void 0,
					children: /* @__PURE__ */ jsx(Minus, { className: "size-3.5" })
				}),
				/* @__PURE__ */ jsx("input", {
					dir: "ltr",
					id: f.id,
					"aria-labelledby": f.labelledBy,
					name: f.name,
					role: "spinbutton",
					inputMode: "decimal",
					autoComplete: "off",
					"aria-valuenow": value,
					"aria-valuemin": min,
					"aria-valuemax": max,
					"aria-invalid": f.error ? true : void 0,
					"aria-describedby": describedBy(f.id, f.error, rest.description),
					disabled: off,
					value: value ?? "",
					className: "w-14 bg-transparent text-center text-[13px] tabular-nums outline-none",
					onChange: (e) => {
						const n = parseNumberInput(e.target.value);
						f.setValue(n === void 0 || n === null ? void 0 : n);
					},
					onKeyDown: (e) => {
						const page = step * 10;
						const move = {
							ArrowUp: () => by(step),
							ArrowDown: () => by(-step),
							PageUp: () => by(page),
							PageDown: () => by(-page),
							Home: () => min !== void 0 ? f.setValue(min) : void 0,
							End: () => max !== void 0 ? f.setValue(max) : void 0
						}[e.key];
						if (move) {
							e.preventDefault();
							move();
						}
					},
					onBlur: () => {
						if (value !== void 0) {
							const settled = settle(value, step, min, max);
							if (settled !== value) f.setValue(settled);
						}
						f.onBlur();
					},
					onFocus: f.onFocus
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					tabIndex: -1,
					"aria-label": msg.t("stepper.increase"),
					disabled: off || max !== void 0 && value !== void 0 && value >= max,
					className: cn(btn, "rounded-e-lg border-s"),
					onPointerDown: (e) => {
						e.preventDefault();
						startRepeat(step);
					},
					onPointerUp: stopRepeat,
					onPointerLeave: stopRepeat,
					onClick: (e) => e.detail === 0 ? by(step) : void 0,
					children: /* @__PURE__ */ jsx(Plus, { className: "size-3.5" })
				})
			]
		})
	});
}
//#endregion
export { NumberStepperField, STEPPER_PAGE_STEPS, STEPPER_REPEAT_DELAY_MS, STEPPER_REPEAT_INTERVAL_MS };
