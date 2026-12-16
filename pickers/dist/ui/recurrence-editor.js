"use client";
import { pluralRules } from "../core/intl.js";
import { addMonths, formatIsoDate, localeWeekStart, parseIsoDate } from "../core/date.js";
import { ENGLISH_RECURRENCE_PHRASES, RECURRENCE_ENDS, RECURRENCE_FREQUENCIES, buildRRule, defaultRule, monthlyChoices, occurrences, parseRRule, summarizeRule, weekdayFromIndex, weekdayLongName } from "../core/recurrence.js";
import { useControllableState } from "../react/use-controllable-state.js";
import { DatePicker } from "./date-picker.js";
import { useId, useState } from "react";
import { useDefaultLocale } from "@kitora/primitives/react";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Input } from "@kitora/ui/input";
import { RadioGroup, RadioGroupItem } from "@kitora/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kitora/ui/select";
//#region src/ui/recurrence-editor.tsx
/** The frequency select's extra option meaning "no rule" (value ""). */
const NO_REPEAT = "none";
const FREQUENCY_CHOICES = [NO_REPEAT, ...RECURRENCE_FREQUENCIES];
/** How many upcoming dates the preview lists by default. */
const RECURRENCE_PREVIEW_COUNT = 5;
const DAYS_IN_WEEK = 7;
const EN_UNIT = {
	DAILY: ["day", "days"],
	WEEKLY: ["week", "weeks"],
	MONTHLY: ["month", "months"],
	YEARLY: ["year", "years"]
};
/** English editor labels (the default). */
const ENGLISH_RECURRENCE_LABELS = {
	repeat: "Repeat",
	frequency: {
		none: "Does not repeat",
		DAILY: "Daily",
		WEEKLY: "Weekly",
		MONTHLY: "Monthly",
		YEARLY: "Yearly"
	},
	every: "Every",
	unit: (freq, plural) => EN_UNIT[freq][plural === "one" ? 0 : 1],
	onDays: "On",
	monthlyOn: "Monthly on",
	ends: "Ends",
	end: {
		never: "Never",
		count: "After",
		until: "On"
	},
	occurrencesSuffix: "occurrences",
	endDate: "End date",
	next: "Next",
	customRule: "This rule uses parts the editor cannot show; choosing a frequency replaces it."
};
const capitalise = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** The monthly choice the rule currently matches. */
function activeMonthlyKey(rule) {
	if (rule.monthlyMode === "date") return "date";
	return rule.ordinal === -1 ? "last" : "ordinal";
}
/**
* A compact repeat-rule form (frequency, interval, weekdays, monthly mode,
* end) with a live summary and the next dates. Emits a canonical RRULE value on
* every change; an unparseable incoming value is shown verbatim and replaced
* only when the user picks a frequency.
*/
function RecurrenceEditor({ value: controlled, defaultValue = "", onChange: onChangeProp, start, locale: localeProp, labels: labelPatch, phrases = ENGLISH_RECURRENCE_PHRASES, previewCount = 5, disabled = false, className, renderFrequencySelect, summaryNote }) {
	const labels = {
		...ENGLISH_RECURRENCE_LABELS,
		...labelPatch
	};
	const [value, onChange] = useControllableState({
		value: controlled,
		defaultValue,
		onChange: onChangeProp
	});
	const locale = useDefaultLocale(localeProp);
	const id = useId();
	const [draft, setDraft] = useState(() => parseRRule(value, defaultRule(start)) ?? defaultRule(start));
	const parsed = value ? parseRRule(value, draft) : null;
	const custom = value !== "" && parsed === null;
	const rule = parsed ?? draft;
	const repeats = value !== "" && !custom;
	const plural = pluralRules(locale);
	const update = (patch) => {
		const next = {
			...rule,
			...patch
		};
		setDraft(next);
		onChange(buildRRule(next));
	};
	const setFrequency = (choice) => {
		if (choice === NO_REPEAT) onChange("");
		else update({ freq: choice });
	};
	const weekStart = localeWeekStart(locale);
	const weekdays = Array.from({ length: DAYS_IN_WEEK }, (_, i) => weekdayFromIndex(weekStart + i));
	const choices = monthlyChoices(start);
	const choiceLabel = (c) => {
		if (c.key === "date") return capitalise(phrases.onMonthDay(rule.monthlyMode === "date" ? rule.monthDay : c.patch.monthDay ?? 1).trim());
		return capitalise(phrases.onOrdinalWeekday(c.patch.ordinal ?? 1, weekdayLongName(c.patch.ordinalWeekday ?? 0, locale)).trim());
	};
	const preview = repeats && previewCount > 0 ? occurrences(rule, start, previewCount) : [];
	const untilMin = parseIsoDate(start) ? start : void 0;
	const freqChoice = repeats ? rule.freq : NO_REPEAT;
	const freqOptions = FREQUENCY_CHOICES.map((c) => ({
		value: c,
		label: labels.frequency[c]
	}));
	const pickFrequency = (v) => setFrequency(FREQUENCY_CHOICES.find((c) => c === v) ?? NO_REPEAT);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-2 text-[13px]", className),
		"data-slot": "recurrence-editor",
		children: [
			/* @__PURE__ */ jsxs(Row, {
				label: labels.repeat,
				htmlFor: `${id}-freq`,
				labelId: `${id}-freq-label`,
				children: [renderFrequencySelect ? renderFrequencySelect({
					id: `${id}-freq`,
					labelId: `${id}-freq-label`,
					value: freqChoice,
					options: freqOptions,
					onChange: pickFrequency,
					disabled
				}) : /* @__PURE__ */ jsxs(Select, {
					items: freqOptions,
					value: freqChoice,
					onValueChange: (next) => next !== null && pickFrequency(next),
					disabled,
					children: [/* @__PURE__ */ jsx(SelectTrigger, {
						id: `${id}-freq`,
						size: "sm",
						"aria-labelledby": `${id}-freq-label`,
						className: "w-40 text-[13px]",
						children: /* @__PURE__ */ jsx(SelectValue, {})
					}), /* @__PURE__ */ jsx(SelectContent, {
						alignItemWithTrigger: false,
						className: "text-[13px]",
						children: freqOptions.map((option) => /* @__PURE__ */ jsx(SelectItem, {
							value: option.value,
							children: option.label
						}, option.value))
					})]
				}), repeats ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ jsx("label", {
							htmlFor: `${id}-interval`,
							className: "text-muted-foreground",
							children: labels.every
						}),
						/* @__PURE__ */ jsx(Input, {
							id: `${id}-interval`,
							type: "number",
							inputMode: "numeric",
							min: 1,
							value: rule.interval,
							disabled,
							className: "h-7 w-14 px-2 text-[13px] tabular-nums md:text-[13px]",
							onChange: (e) => update({ interval: Math.max(1, Math.floor(Number(e.currentTarget.value)) || 1) })
						}),
						/* @__PURE__ */ jsx("span", { children: labels.unit(rule.freq, plural.select(rule.interval)) })
					]
				}) : null]
			}),
			custom ? /* @__PURE__ */ jsxs("p", {
				className: "rounded-md border border-dashed border-border px-2 py-1.5 text-xs text-muted-foreground",
				role: "status",
				children: [
					/* @__PURE__ */ jsx("code", {
						className: "font-mono text-foreground",
						children: value
					}),
					" — ",
					labels.customRule
				]
			}) : null,
			repeats && rule.freq === "WEEKLY" ? /* @__PURE__ */ jsx(Row, {
				label: labels.onDays,
				children: /* @__PURE__ */ jsx("div", {
					role: "group",
					"aria-label": labels.onDays,
					className: "flex flex-wrap gap-1",
					children: weekdays.map((w) => {
						const on = rule.weekdays.includes(w);
						return /* @__PURE__ */ jsx(IconName, {
							label: weekdayLongName(w, locale),
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								"aria-pressed": on,
								"aria-label": weekdayLongName(w, locale),
								disabled: disabled || on && rule.weekdays.length === 1,
								className: cn("inline-flex h-7 min-w-8 items-center justify-center rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input px-1.5 text-xs font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed", on && "border-primary bg-primary text-primary-foreground hover:bg-primary/90"),
								onClick: () => update({ weekdays: on ? rule.weekdays.filter((x) => x !== w) : [...rule.weekdays, w] }),
								children: weekdayLongName(w, locale, "short")
							})
						}, w);
					})
				})
			}) : null,
			repeats && rule.freq === "MONTHLY" ? /* @__PURE__ */ jsx(Row, {
				label: labels.monthlyOn,
				labelId: `${id}-monthly`,
				children: /* @__PURE__ */ jsx(RadioGroup, {
					"aria-labelledby": `${id}-monthly`,
					value: activeMonthlyKey(rule),
					disabled,
					className: "flex w-auto flex-wrap gap-x-3 gap-y-1",
					onValueChange: (v) => {
						const choice = choices.find((c) => c.key === v);
						if (choice) update(choice.patch);
					},
					children: choices.map((c) => /* @__PURE__ */ jsxs("label", {
						className: "inline-flex h-7 cursor-pointer items-center gap-1.5",
						children: [/* @__PURE__ */ jsx(RadioGroupItem, {
							value: c.key,
							className: "size-3.5"
						}), choiceLabel(c)]
					}, c.key))
				})
			}) : null,
			repeats ? /* @__PURE__ */ jsx(Row, {
				label: labels.ends,
				labelId: `${id}-ends`,
				children: /* @__PURE__ */ jsx(RadioGroup, {
					"aria-labelledby": `${id}-ends`,
					value: rule.end,
					disabled,
					className: "flex w-auto flex-wrap items-center gap-x-3 gap-y-1",
					onValueChange: (v) => {
						const end = RECURRENCE_ENDS.find((e) => e === v);
						if (end) update({
							end,
							until: end === "until" && !parseIsoDate(rule.until) ? addMonths(start, 3) : rule.until
						});
					},
					children: RECURRENCE_ENDS.map((e) => /* @__PURE__ */ jsxs("span", {
						className: "inline-flex h-7 items-center gap-1.5",
						children: [
							/* @__PURE__ */ jsxs("label", {
								className: "inline-flex cursor-pointer items-center gap-1.5",
								children: [/* @__PURE__ */ jsx(RadioGroupItem, {
									value: e,
									className: "size-3.5"
								}), labels.end[e]]
							}),
							e === "count" ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Input, {
								type: "number",
								"aria-label": `${labels.end.count} … ${labels.occurrencesSuffix}`,
								min: 1,
								value: rule.count,
								disabled: disabled || rule.end !== "count",
								className: "h-7 w-14 px-2 text-[13px] tabular-nums md:text-[13px]",
								onChange: (ev) => update({ count: Math.max(1, Math.floor(Number(ev.currentTarget.value)) || 1) })
							}), /* @__PURE__ */ jsx("span", {
								className: "text-muted-foreground",
								children: labels.occurrencesSuffix
							})] }) : null,
							e === "until" && rule.end === "until" ? /* @__PURE__ */ jsx(DatePicker, {
								value: parseIsoDate(rule.until) ? rule.until : null,
								onChange: (v) => update({ until: v ?? rule.until }),
								min: untilMin,
								locale,
								"aria-label": labels.endDate
							}) : null
						]
					}, e))
				})
			}) : null,
			repeats ? /* @__PURE__ */ jsxs("div", {
				className: "rounded-md border border-border bg-muted/30 px-2.5 py-1.5",
				"aria-live": "polite",
				"data-slot": "recurrence-summary",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "font-medium",
					children: [summarizeRule(rule, start, locale, phrases), summaryNote ? /* @__PURE__ */ jsx("span", {
						className: "ms-1 font-normal text-muted-foreground",
						children: summaryNote
					}) : null]
				}), preview.length > 0 ? /* @__PURE__ */ jsxs("p", {
					className: "mt-0.5 text-xs text-muted-foreground tabular-nums",
					children: [/* @__PURE__ */ jsxs("span", {
						className: "me-1",
						children: [labels.next, ":"]
					}), preview.map((d, i) => /* @__PURE__ */ jsxs("span", { children: [i > 0 ? /* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						children: " · "
					}) : null, /* @__PURE__ */ jsx("time", {
						dateTime: d,
						children: formatIsoDate(d, locale, {
							weekday: "short",
							month: "short",
							day: "numeric",
							year: "numeric"
						})
					})] }, d))]
				}) : null]
			}) : null
		]
	});
}
/** One labelled line of the form: a fixed-width caption, then the controls. */
function Row({ label, htmlFor, labelId, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-wrap items-center gap-x-2 gap-y-1",
		children: [htmlFor ? /* @__PURE__ */ jsx("label", {
			id: labelId,
			htmlFor,
			className: "w-20 shrink-0 text-muted-foreground",
			children: label
		}) : /* @__PURE__ */ jsx("span", {
			id: labelId,
			className: "w-20 shrink-0 text-muted-foreground",
			children: label
		}), children]
	});
}
//#endregion
export { ENGLISH_RECURRENCE_LABELS, RECURRENCE_PREVIEW_COUNT, RecurrenceEditor };
