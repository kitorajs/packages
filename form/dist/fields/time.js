"use client";
import { detectTimeZone, formatOffset, formatTime, isTimeZone, prefersHour12, timeString, timeZoneOffsetMinutes } from "../core/catalog/time.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue, useFieldConfig } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell, describedBy } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { FieldOverlay, useOverlaySurface } from "./overlay.js";
import { formatIsoDate, isoDateAt, parseToEpoch, wallClockAt } from "@kitora/pickers/core";
import { useMemo, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { useCurrentTime, useDefaultLocale } from "@kitora/primitives/react";
import { TruncatedText } from "@kitora/ui/truncate";
import { Input } from "@kitora/ui/input";
import { DatePicker, TimeZoneList } from "@kitora/pickers/ui";
import { ChevronDown, Clock, LocateFixed } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@kitora/ui/popover";
//#region src/fields/time.tsx
const SECONDS_IN_MINUTE = 60;
/** Default picker granularity in minutes. */
const DEFAULT_TIME_STEP = 15;
/**
* A time of day: a styled native `<input type="time">` (keyboard entry, the
* platform's own spin fields) plus an optional slot list for pointer users.
*/
function TimeField({ name, min, max, step = 15, hour12, picker = true, ...rest }) {
	const msg = useMessages();
	const range = min !== void 0 || max !== void 0 ? [{
		rule: "timeRange",
		args: {
			min: min ?? null,
			max: max ?? null
		}
	}] : [];
	const rules = range.length ? [...rest.rules ?? [], ...range] : rest.rules;
	const f = useField(name, fieldOptions({
		...rest,
		rules
	}, "time", { props: {
		min,
		max,
		step
	} }));
	const locale = useDefaultLocale();
	const h12 = hour12 ?? prefersHour12(locale);
	const { overlay } = useFieldConfig();
	const value = typeof f.value === "string" ? f.value : "";
	const off = rest.disabled || f.disabled;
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: value ? formatTime(value, h12) : void 0 }),
		submitAs: {
			name: f.name,
			value,
			native: true
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1",
			children: [/* @__PURE__ */ jsx(Input, {
				id: f.id,
				"aria-labelledby": f.labelledBy,
				name: f.name,
				type: "time",
				value,
				min,
				max,
				step: step * SECONDS_IN_MINUTE,
				autoComplete: rest.autoComplete,
				disabled: off,
				"aria-invalid": f.error ? true : void 0,
				"aria-describedby": describedBy(f.id, f.error, rest.description),
				className: cn("w-36 tabular-nums", picker && "[&::-webkit-calendar-picker-indicator]:hidden"),
				onChange: (e) => f.setValue(e.target.value),
				onBlur: f.onBlur,
				onFocus: f.onFocus
			}), picker ? /* @__PURE__ */ jsx(DatePicker.Root, {
				mode: "time",
				value: value || null,
				onChange: (t) => {
					f.setValue(t ?? "");
					f.onBlur();
				},
				minuteStep: step,
				minTime: min,
				maxTime: max,
				hourCycle: h12 ? 12 : 24,
				locale: msg.locale,
				surface: overlay,
				confirm: false,
				disabled: off,
				children: /* @__PURE__ */ jsx(DatePicker.Surface, {
					name: typeof rest.label === "string" ? rest.label : msg.t("time.choose"),
					title: rest.label ?? msg.t("time.choose"),
					className: "w-36 min-w-0 p-1",
					trigger: /* @__PURE__ */ jsx("button", {
						type: "button",
						disabled: off,
						"aria-label": msg.t("time.choose"),
						className: "inline-flex size-7 items-center justify-center rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input dark:bg-input/30 text-muted-foreground hover:bg-accent disabled:opacity-50",
						children: /* @__PURE__ */ jsx(Clock, { className: "size-3.5" })
					}),
					children: /* @__PURE__ */ jsx(DatePicker.TimePanel, {
						heading: false,
						"aria-label": msg.t("time.list"),
						className: "w-full"
					})
				})
			}) : null]
		})
	});
}
/**
* A zoned date-time: the pickers kit's DatePicker at minute granularity in the
* field's zone (a button showing the date and time, a calendar and a time list
* in one surface), with the zone shown beside it. Until both the day and the
* time are picked the field holds no value (a half date-time is not an instant).
*/
function DateTimeField({ name, timeZone, step = 15, valueKind = "zoned", ...rest }) {
	const msg = useMessages();
	const zone = timeZone ?? detectTimeZone();
	const f = useField(name, fieldOptions(rest, "datetime", { props: {
		timeZone: zone,
		valueKind
	} }));
	const value = typeof f.value === "string" && f.value !== "" ? f.value : null;
	const { overlay } = useFieldConfig();
	const off = rest.disabled || f.disabled;
	const epoch = value === null ? null : parseToEpoch(value, { timeZone: zone });
	const wall = epoch === null ? null : wallClockAt(epoch, zone);
	const shown = epoch === null || wall === null ? void 0 : `${formatIsoDate(isoDateAt(epoch, zone), msg.locale)} ${timeString({
		h: wall.hour,
		m: wall.minute,
		s: wall.second
	})} (${zone})`;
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: shown }),
		submitAs: {
			name: f.name,
			value: value ?? ""
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center gap-1.5",
			children: [/* @__PURE__ */ jsx(DatePicker.Root, {
				granularity: "minute",
				minuteStep: step,
				timeZone: zone,
				valueKind,
				value,
				onChange: (next) => {
					f.setValue(next ?? "");
					f.onBlur();
				},
				locale: msg.locale,
				surface: overlay,
				confirm: false,
				disabled: off,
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
						className: "h-7 min-w-48 gap-2 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input px-2 text-[13px] dark:bg-input/30 disabled:opacity-50"
					}),
					children: /* @__PURE__ */ jsxs("div", {
						className: "flex flex-col items-start gap-2 sm:flex-row",
						children: [/* @__PURE__ */ jsx(DatePicker.Calendar, {}), /* @__PURE__ */ jsx("div", {
							className: "border-t pt-2 sm:border-s sm:border-t-0 sm:ps-2 sm:pt-0",
							children: /* @__PURE__ */ jsx(DatePicker.TimePanel, { "aria-label": msg.t("time.list") })
						})]
					})
				})
			}), /* @__PURE__ */ jsx("span", {
				className: "text-xs text-muted-foreground",
				"data-zone": "",
				children: zone
			})]
		})
	});
}
/**
* Most zones the old typed list rendered at once.
* @deprecated The field now shows the pickers kit's `TimeZoneList`, which renders every zone (off-screen rows skip layout); kept only because the package exports it.
*/
const TIMEZONE_LIST_LIMIT = 200;
/** Zone list height in a phone's bottom sheet (the popover keeps the kit's own height). */
const SHEET_LIST_CLASS = "max-h-[55dvh]";
/**
* An IANA zone: a trigger showing the zone and its offset that opens the
* pickers kit's searchable `TimeZoneList` (the primitives' inline combobox over
* a grouped listbox; ↑/↓ and PageUp/PageDown move, Enter picks, typing filters,
* the browser's zone listed first), plus a "Detect" button that picks the
* browser's zone.
*/
function TimezoneField({ name, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions(rest, "timezone"));
	const value = typeof f.value === "string" ? f.value : "";
	const nowMs = useCurrentTime();
	const current = useMemo(() => isTimeZone(value) ? {
		zone: value,
		offsetLabel: `UTC${formatOffset(timeZoneOffsetMinutes(value, new Date(nowMs)))}`
	} : void 0, [value, nowMs]);
	const [open, setOpen] = useState(false);
	const surface = useOverlaySurface();
	const off = rest.disabled || f.disabled;
	const pick = (zone) => {
		f.setValue(zone);
		f.onBlur();
		setOpen(false);
	};
	const shown = current ? `${current.zone} (${current.offsetLabel})` : value;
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: shown || void 0 }),
		submitAs: {
			name: f.name,
			value
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1",
			children: [/* @__PURE__ */ jsxs(Popover, {
				open: open && surface === "popover",
				onOpenChange: setOpen,
				children: [/* @__PURE__ */ jsx(PopoverTrigger, {
					asChild: true,
					children: /* @__PURE__ */ jsxs("button", {
						type: "button",
						id: f.id,
						"aria-labelledby": f.labelledBy,
						"aria-haspopup": "dialog",
						disabled: off,
						"data-invalid": f.error ? "" : void 0,
						"aria-describedby": describedBy(f.id, f.error, rest.description),
						onFocus: f.onFocus,
						className: cn("inline-flex h-7 min-w-0 flex-1 items-center justify-between gap-2 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-transparent px-2 text-[13px] dark:bg-input/30", "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none data-invalid:border-destructive disabled:opacity-50", !shown && "text-muted-foreground"),
						children: [/* @__PURE__ */ jsx(TruncatedText, { children: shown ? shown.replace(/_/g, " ") : rest.placeholder ?? msg.t("timezone.search") }), /* @__PURE__ */ jsx(ChevronDown, { className: "size-3.5 shrink-0 opacity-60" })]
					})
				}), /* @__PURE__ */ jsx(FieldOverlay, {
					surface,
					open,
					onOpenChange: setOpen,
					title: rest.label ?? msg.t("timezone.list"),
					popover: (body) => /* @__PURE__ */ jsx(PopoverContent, {
						className: "w-[min(24rem,calc(100vw-2rem))] p-0",
						align: "start",
						children: body
					}),
					children: /* @__PURE__ */ jsx(TimeZoneList, {
						value,
						locale: msg.locale,
						onSelect: pick,
						labels: {
							trigger: msg.t("timezone.list"),
							search: msg.t("timezone.search"),
							detected: msg.t("timezone.detected"),
							empty: msg.t("timezone.noMatches")
						},
						listClassName: surface === "sheet" ? SHEET_LIST_CLASS : void 0
					})
				})]
			}), /* @__PURE__ */ jsxs("button", {
				type: "button",
				disabled: off,
				className: "inline-flex h-7 shrink-0 items-center gap-1 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input dark:bg-input/30 px-2 text-xs hover:bg-accent disabled:opacity-50",
				onClick: () => pick(detectTimeZone()),
				children: [/* @__PURE__ */ jsx(LocateFixed, { className: "size-3.5" }), msg.t("timezone.detect")]
			})]
		})
	});
}
//#endregion
export { DEFAULT_TIME_STEP, DateTimeField, TIMEZONE_LIST_LIMIT, TimeField, TimezoneField };
