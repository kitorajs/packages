"use client";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell } from "./field-shell.js";
import { OptionSelect } from "./option-select.js";
import { fieldOptions } from "./field-options.js";
import { useOverlaySurface } from "./overlay.js";
import { SheetSelect } from "./sheet-select.js";
import { defaultRule, parseIsoDate, parseRRule, summarizeRule, todayIso } from "@kitora/pickers/core";
import { jsx } from "react/jsx-runtime";
import { RECURRENCE_PREVIEW_COUNT, RecurrenceEditor } from "@kitora/pickers/ui";
//#region src/fields/recurrence.tsx
/** How many upcoming occurrences the preview lists (the pickers editor's default). */
const RECURRENCE_PREVIEW_COUNT$1 = RECURRENCE_PREVIEW_COUNT;
/** Catalog keys of each frequency's name and its (plural) unit (exhaustive: a new frequency is a compile error here). */
const FREQ_KEYS = {
	DAILY: {
		label: "recurrence.daily",
		unit: "recurrence.unitDaily"
	},
	WEEKLY: {
		label: "recurrence.weekly",
		unit: "recurrence.unitWeekly"
	},
	MONTHLY: {
		label: "recurrence.monthly",
		unit: "recurrence.unitMonthly"
	},
	YEARLY: {
		label: "recurrence.yearly",
		unit: "recurrence.unitYearly"
	}
};
const END_KEYS = {
	never: "recurrence.endNever",
	count: "recurrence.endCount",
	until: "recurrence.endUntil"
};
/**
* The editor's words from the form catalog. `interval` is the rule's current
* interval: the catalog pluralizes by count (`{ n }`), the editor asks by
* plural category, and the only count it ever asks about is the interval shown.
*/
function editorLabels(msg, interval) {
	return {
		repeat: msg.t("recurrence.frequency"),
		frequency: {
			none: msg.t("recurrence.doesNotRepeat"),
			DAILY: msg.t(FREQ_KEYS.DAILY.label),
			WEEKLY: msg.t(FREQ_KEYS.WEEKLY.label),
			MONTHLY: msg.t(FREQ_KEYS.MONTHLY.label),
			YEARLY: msg.t(FREQ_KEYS.YEARLY.label)
		},
		every: msg.t("recurrence.every"),
		unit: (freq) => msg.t(FREQ_KEYS[freq].unit, { n: interval }),
		onDays: msg.t("recurrence.onDays"),
		monthlyOn: msg.t("recurrence.monthlyOn"),
		ends: msg.t("recurrence.ends"),
		end: {
			never: msg.t(END_KEYS.never),
			count: msg.t(END_KEYS.count),
			until: msg.t(END_KEYS.until)
		},
		occurrencesSuffix: msg.t("recurrence.times"),
		endDate: msg.t("recurrence.endDate"),
		next: msg.t("recurrence.next"),
		customRule: msg.t("recurrence.customRule")
	};
}
/**
* The editor's RRULE in the spelling this field has always stored (rrule.js's):
* a positive monthly ordinal carries its sign (`BYDAY=+2MO`, the kit writes
* `2MO`) and UNTIL is the last second of the day in UTC (`20261231T235959Z`,
* the kit writes the DATE `20261231`), because the field's `start` may be a
* DATE-TIME and RFC 5545 §3.3.10 then requires a DATE-TIME UNTIL. The kit
* parses both spellings, so stored values round-trip.
*/
function toStoredRRule(value) {
	return value.replace(/(^|;)BYDAY=(\d)(MO|TU|WE|TH|FR|SA|SU)(?=;|$)/, "$1BYDAY=+$2$3").replace(/(^|;)UNTIL=(\d{8})(?=;|$)/, "$1UNTIL=$2T235959Z");
}
/** A repeat rule field storing an RFC 5545 RRULE string, edited with the pickers kit's recurrence editor and previewed from `start`. */
function RecurrenceField({ name, start, timeZone, ...rest }) {
	const msg = useMessages();
	const surface = useOverlaySurface();
	const f = useField(name, fieldOptions(rest, "recurrence", { props: {
		start,
		timeZone
	} }));
	const day = start && parseIsoDate(start.slice(0, 10)) ? start.slice(0, 10) : todayIso();
	const value = typeof f.value === "string" ? f.value : "";
	const rule = value ? parseRRule(value, defaultRule(day)) : null;
	const interval = rule?.interval ?? 1;
	const off = rest.disabled === true || f.disabled;
	const text = rule ? summarizeRule(rule, day, msg.locale) : value;
	const frequencySelect = (p) => surface === "sheet" ? /* @__PURE__ */ jsx(SheetSelect, {
		id: p.id,
		value: p.value,
		options: p.options,
		onChange: p.onChange,
		title: msg.t("recurrence.frequency"),
		disabled: p.disabled,
		className: "w-40"
	}) : /* @__PURE__ */ jsx(OptionSelect, {
		id: p.id,
		"aria-labelledby": p.labelId,
		options: p.options,
		value: p.value,
		onChange: p.onChange,
		disabled: p.disabled,
		className: "h-7 w-40 text-[13px]"
	});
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
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: text || void 0 }),
		submitAs: {
			name: f.name,
			value: value || void 0
		},
		children: /* @__PURE__ */ jsx("div", {
			onBlur: f.onBlur,
			onFocus: f.onFocus,
			children: /* @__PURE__ */ jsx(RecurrenceEditor, {
				value,
				onChange: (next) => f.setValue(toStoredRRule(next)),
				start: day,
				locale: msg.locale,
				labels: editorLabels(msg, interval),
				previewCount: RECURRENCE_PREVIEW_COUNT$1,
				disabled: off,
				renderFrequencySelect: frequencySelect,
				summaryNote: timeZone ? `(${timeZone})` : void 0
			})
		})
	});
}
//#endregion
export { RECURRENCE_PREVIEW_COUNT$1 as RECURRENCE_PREVIEW_COUNT, RecurrenceField };
