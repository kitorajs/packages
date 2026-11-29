"use client";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue, useFieldConfig } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, describedBy } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { formatIsoDate, formatRange, parseIsoDate } from "@kitora/pickers/core";
import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { DatePicker } from "@kitora/pickers/ui";
//#region src/fields/date.tsx
/** Months the range calendar shows side by side in a popover (the sheet stacks its own vertical scroller instead). */
const RANGE_MONTHS = 2;
/**
* The stored ISO string as a plain date, or null. Takes `unknown` because a
* mounted-hidden branch or a shared relative name (`.value` is a number
* in one variant case and a date in another) can hand this field a value of
* another widget's shape.
*/
function toIsoDate(iso) {
	return typeof iso === "string" && parseIsoDate(iso) ? iso : null;
}
const DATE_TRIGGER_CLASS = /* @__PURE__ */ cn("h-7 w-full gap-2 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-transparent px-2 text-[13px] transition-colors dark:bg-input/30", "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none", "data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50");
/** A reason, when there is one, as a JSON entry. */
const reasonJson = (reason) => reason === void 0 ? {} : { reason };
/** One rule as JSON for the model node (the shapes are JSON already; this only drops absent reasons). */
function ruleJson(rule) {
	if ("weekdays" in rule) return {
		weekdays: [...rule.weekdays],
		...reasonJson(rule.reason)
	};
	if ("dates" in rule) return {
		dates: rule.dates.map((d) => typeof d === "string" ? d : {
			date: d.date,
			...reasonJson(d.reason)
		}),
		...reasonJson(rule.reason)
	};
	if ("ranges" in rule) return {
		ranges: rule.ranges.map((r) => ({
			start: r.start,
			end: r.end,
			...reasonJson(r.reason)
		})),
		...reasonJson(rule.reason)
	};
	if ("before" in rule) return {
		before: rule.before,
		...reasonJson(rule.reason)
	};
	return {
		after: rule.after,
		...reasonJson(rule.reason)
	};
}
/** The field's validators plus a `dateRules` rule when any rule prop is set (absent stays absent in the model). */
function withDateRules(rules, p) {
	const { min, max, disablePast, disableFuture, dateRules } = p;
	if (min === void 0 && max === void 0 && !disablePast && !disableFuture && !dateRules?.length) return rules;
	const args = {
		...min !== void 0 ? { min } : {},
		...max !== void 0 ? { max } : {},
		...disablePast ? { disablePast: true } : {},
		...disableFuture ? { disableFuture: true } : {},
		...dateRules?.length ? { rules: dateRules.map(ruleJson) } : {}
	};
	return [...rules ?? [], {
		rule: "dateRules",
		args
	}];
}
/**
* Calendar date picker; the value is a `YYYY-MM-DD` string, never a `Date`, so
* it serializes and compares without time zones. A pick commits and closes on
* either surface (the form keeps its one-tap pick: `confirm={false}`).
*/
function DateField({ name, min, max, disablePast, disableFuture, dateRules, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions({
		...rest,
		rules: withDateRules(rest.rules, {
			min,
			max,
			disablePast,
			disableFuture,
			dateRules
		})
	}, "date"));
	const { overlay } = useFieldConfig();
	const iso = toIsoDate(f.value);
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: iso ? formatIsoDate(iso, msg.locale) : void 0 }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: /* @__PURE__ */ jsx(DatePicker.Root, {
			value: iso,
			onChange: (d) => {
				f.setValue(d ?? "");
				f.onBlur();
			},
			locale: msg.locale,
			min,
			max,
			disablePast,
			disableFuture,
			rules: dateRules,
			surface: overlay,
			confirm: false,
			disabled: rest.disabled || f.disabled,
			placeholder: rest.placeholder ?? msg.t("date.pick"),
			children: /* @__PURE__ */ jsx(DatePicker.Surface, {
				name: typeof rest.label === "string" ? rest.label : msg.t("date.pick"),
				title: rest.label ?? msg.t("date.pick"),
				trigger: /* @__PURE__ */ jsx(DatePicker.Trigger, {
					variant: "button",
					id: f.id,
					"aria-labelledby": f.labelledBy,
					"data-invalid": f.error ? "" : void 0,
					"aria-describedby": describedBy(f.id, f.error, rest.description),
					className: DATE_TRIGGER_CLASS
				}),
				children: /* @__PURE__ */ jsx(DatePicker.Calendar, {})
			})
		})
	});
}
/**
* Date range picker; the value is `{ from, to }` of `YYYY-MM-DD` strings,
* written once both ends are picked (the second pick closes the picker).
*/
function DateRangeField({ name, min, max, disablePast, disableFuture, dateRules, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions({
		...rest,
		rules: withDateRules(rest.rules, {
			min,
			max,
			disablePast,
			disableFuture,
			dateRules
		})
	}, "dateRange"));
	const { overlay } = useFieldConfig();
	const value = f.value ?? {};
	const range = {
		start: toIsoDate(value.from),
		end: toIsoDate(value.to)
	};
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: range.start ? formatRange(range, msg.locale) : void 0 }),
		submitAs: {
			name: f.name,
			value: f.value
		},
		children: /* @__PURE__ */ jsx(DatePicker.Root, {
			mode: "range",
			numberOfMonths: RANGE_MONTHS,
			value: range,
			onChange: (r) => {
				f.setValue({
					from: r.start ?? void 0,
					to: r.end ?? void 0
				});
				f.onBlur();
			},
			locale: msg.locale,
			min,
			max,
			disablePast,
			disableFuture,
			rules: dateRules,
			surface: overlay,
			confirm: false,
			disabled: rest.disabled || f.disabled,
			placeholder: rest.placeholder ?? msg.t("date.pickRange"),
			children: /* @__PURE__ */ jsx(DatePicker.Surface, {
				name: typeof rest.label === "string" ? rest.label : msg.t("date.pickRange"),
				title: rest.label ?? msg.t("date.pickRange"),
				trigger: /* @__PURE__ */ jsx(DatePicker.Trigger, {
					variant: "button",
					id: f.id,
					"aria-labelledby": f.labelledBy,
					"data-invalid": f.error ? "" : void 0,
					"aria-describedby": describedBy(f.id, f.error, rest.description),
					className: DATE_TRIGGER_CLASS
				}),
				children: /* @__PURE__ */ jsx(DatePicker.Calendar, {})
			})
		})
	});
}
//#endregion
export { DateField, DateRangeField };
