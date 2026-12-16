"use client";
import { weekdayName } from "../core/messages.js";
import { parseTime, timeString, timeToSeconds } from "../core/catalog/time.js";
import { AVAILABILITY_DAYS, availabilityCount, availabilityProblem, copyDayToAll, spansOf } from "../core/catalog/availability.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Checkbox } from "@kitora/ui/checkbox";
import { Copy, Plus, X } from "lucide-react";
import { IconName } from "@kitora/ui/icon-name";
//#region src/fields/availability.tsx
/** The range a day gets when it is switched on. */
const DEFAULT_SPAN = {
	from: "09:00",
	to: "17:00"
};
/** Length of a range added after an existing one (minutes). */
const ADDED_SPAN_MINUTES = 60;
/** Latest representable end of a day (a range cannot cross midnight). */
const END_OF_DAY = "23:59";
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
/** `"HH:mm"` `minutes` after `t`, capped at {@link END_OF_DAY}. */
function addMinutes(t, minutes) {
	const parts = parseTime(t);
	if (!parts) return END_OF_DAY;
	const total = Math.floor(timeToSeconds(parts) / SECONDS_PER_MINUTE) + minutes;
	const end = parseTime(END_OF_DAY);
	const cap = end ? Math.floor(timeToSeconds(end) / SECONDS_PER_MINUTE) : total;
	const m = Math.min(total, cap);
	return timeString({
		h: Math.floor(m / MINUTES_PER_HOUR),
		m: m % MINUTES_PER_HOUR,
		s: 0
	});
}
/** The range "Add" appends to a day: right after the last one, or the default span. */
function nextSpan(spans) {
	const last = spans[spans.length - 1];
	if (!last) return { ...DEFAULT_SPAN };
	return {
		from: last.to,
		to: addMinutes(last.to, 60)
	};
}
/** Summary line of a day for the read-only view ("09:00–12:00, 13:00–17:00"). */
function daySummary(spans) {
	return spans.map((s) => `${s.from}–${s.to}`).join(", ");
}
/** Seven days × time ranges bound to a `WeeklyAvailability` path; always validated by the `availability` rule (see the file header). */
function WeeklyAvailabilityField({ name, stepMinutes = 15, dayLabels, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions({
		...rest,
		rules: [...rest.rules ?? [], { rule: "availability" }]
	}, "weeklyAvailability", { props: { stepMinutes } }));
	const value = f.value ?? {};
	const off = rest.disabled || f.disabled;
	const problem = availabilityProblem(value);
	const label = (d) => dayLabels?.[d] ?? weekdayName(AVAILABILITY_DAYS.indexOf(d), msg.locale);
	/** Store `next`, or `null` when the week has no range left (so `required` sees it as empty). */
	const store = (next) => f.setValue(availabilityCount(next) ? next : null);
	const setDay = (day, spans) => store({
		...value,
		[day]: spans
	});
	const editSpan = (day, index, patch) => setDay(day, spansOf(value, day).map((s, i) => i === index ? {
		...s,
		...patch
	} : s));
	const readOnly = availabilityCount(value) ? /* @__PURE__ */ jsx("dl", {
		className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[13px]",
		children: AVAILABILITY_DAYS.map((d) => /* @__PURE__ */ jsxs("div", {
			className: "contents",
			children: [/* @__PURE__ */ jsx("dt", {
				className: "text-muted-foreground",
				children: label(d)
			}), /* @__PURE__ */ jsx("dd", {
				className: "tabular-nums",
				children: spansOf(value, d).length ? daySummary(spansOf(value, d)) : msg.t("availability.unavailable")
			})]
		}, d))
	}) : /* @__PURE__ */ jsx(ReadOnlyValue, { value: null });
	return /* @__PURE__ */ jsx(FieldShell, {
		group: true,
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
		readOnlyContent: readOnly,
		submitAs: {
			name: f.name,
			value
		},
		children: /* @__PURE__ */ jsx("div", {
			className: "divide-y divide-border rounded-lg border border-input",
			onBlur: f.onBlur,
			onFocus: f.onFocus,
			children: AVAILABILITY_DAYS.map((day) => {
				const spans = spansOf(value, day);
				const on = spans.length > 0;
				const dayId = `${f.id}-${day}`;
				return /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-start gap-x-3 gap-y-1 px-2 py-1.5 sm:flex-nowrap",
					"data-day": day,
					children: [
						/* @__PURE__ */ jsxs("label", {
							htmlFor: dayId,
							className: "order-1 flex h-7 w-28 shrink-0 items-center gap-2 text-[13px]",
							children: [/* @__PURE__ */ jsx(Checkbox, {
								id: dayId,
								checked: on,
								disabled: off,
								onCheckedChange: (checked) => setDay(day, checked ? [{ ...DEFAULT_SPAN }] : [])
							}), label(day)]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "order-3 flex min-w-0 basis-full flex-col gap-1 sm:order-2 sm:basis-auto sm:flex-1",
							children: on ? spans.map((s, i) => {
								const bad = problem?.day === day && problem.index === i;
								const n = i + 1;
								const timeClass = cn("h-7 w-[6.5rem] rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-transparent px-1.5 text-[13px] tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 dark:bg-input/30 dark:[color-scheme:dark]", bad && "border-destructive");
								return /* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-1",
									children: [
										/* @__PURE__ */ jsx("input", {
											type: "time",
											"aria-label": msg.t("availability.rangeStart", {
												day: label(day),
												n
											}),
											"aria-invalid": bad || void 0,
											step: stepMinutes * SECONDS_PER_MINUTE,
											disabled: off,
											value: s.from,
											onChange: (e) => editSpan(day, i, { from: e.target.value }),
											className: timeClass
										}),
										/* @__PURE__ */ jsx("span", {
											"aria-hidden": true,
											className: "text-muted-foreground",
											children: "–"
										}),
										/* @__PURE__ */ jsx("input", {
											type: "time",
											"aria-label": msg.t("availability.rangeEnd", {
												day: label(day),
												n
											}),
											"aria-invalid": bad || void 0,
											step: stepMinutes * SECONDS_PER_MINUTE,
											disabled: off,
											value: s.to,
											onChange: (e) => editSpan(day, i, { to: e.target.value }),
											className: timeClass
										}),
										/* @__PURE__ */ jsx(IconName, {
											label: msg.t("availability.removeRangeShort"),
											children: /* @__PURE__ */ jsx("button", {
												type: "button",
												"aria-label": msg.t("availability.removeRange", {
													day: label(day),
													n
												}),
												disabled: off,
												onClick: () => setDay(day, spans.filter((_, j) => j !== i)),
												className: "inline-flex size-7 items-center justify-center rounded-[var(--dk-button-radius,calc(var(--radius)*0.75))] text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-50",
												children: /* @__PURE__ */ jsx(X, { className: "size-3.5" })
											})
										})
									]
								}, i);
							}) : /* @__PURE__ */ jsx("span", {
								className: "flex h-7 items-center text-[13px] text-muted-foreground",
								children: msg.t("availability.unavailable")
							})
						}),
						on ? /* @__PURE__ */ jsxs("div", {
							className: "order-2 ms-auto flex shrink-0 items-center gap-0.5 sm:order-3 sm:ms-0",
							children: [/* @__PURE__ */ jsx(IconName, {
								label: msg.t("availability.addRangeShort"),
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									"aria-label": msg.t("availability.addRange", { day: label(day) }),
									disabled: off,
									onClick: () => setDay(day, [...spans, nextSpan(spans)]),
									className: "inline-flex size-7 items-center justify-center rounded-[var(--dk-button-radius,calc(var(--radius)*0.75))] text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-50",
									children: /* @__PURE__ */ jsx(Plus, { className: "size-3.5" })
								})
							}), /* @__PURE__ */ jsx(IconName, {
								label: msg.t("availability.copyDayShort"),
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									"aria-label": msg.t("availability.copyDay", { day: label(day) }),
									disabled: off,
									onClick: () => store(copyDayToAll(value, day)),
									className: "inline-flex size-7 items-center justify-center rounded-[var(--dk-button-radius,calc(var(--radius)*0.75))] text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-50",
									children: /* @__PURE__ */ jsx(Copy, { className: "size-3.5" })
								})
							})]
						}) : null
					]
				}, day);
			})
		})
	});
}
//#endregion
export { ADDED_SPAN_MINUTES, DEFAULT_SPAN, WeeklyAvailabilityField };
