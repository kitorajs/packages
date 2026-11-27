"use client";
import { useDateField } from "../react/use-date-field.js";
import { usePickersMessages } from "./messages.js";
import { FIELD_SHELL } from "./parts.js";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/date-segments.tsx
/** A literal holding a letter, not just separators. */
const LETTER = /\p{L}/u;
/** Each segment's accessible name from the `pickers` catalog. */
function segmentLabels(msg) {
	return {
		segments: {
			year: msg.segmentYear,
			quarter: msg.segmentQuarter,
			month: msg.segmentMonth,
			week: msg.segmentWeek,
			day: msg.segmentDay,
			hour: msg.segmentHour,
			minute: msg.segmentMinute,
			second: msg.segmentSecond,
			dayPeriod: msg.segmentDayPeriod
		},
		empty: msg.empty
	};
}
/** A locale-ordered row of spinbutton segments, the view of `useDateField` (see its header). Public for a field of your own; the named fields (`DateInput`, `DatePicker.Field`) are built on it. */
function DateSegments({ shape, date, time, onValue, locale, disabled, readOnly, invalid, id, className, end, referenceYear, today, onPasteText, ...aria }) {
	const msg = usePickersMessages();
	const field = useDateField({
		shape,
		date,
		time,
		onValue,
		labels: segmentLabels(msg),
		locale,
		disabled,
		readOnly,
		invalid,
		referenceYear,
		today,
		todayKey: msg.todayKey,
		onPasteText,
		words: msg
	});
	return /* @__PURE__ */ jsxs("div", {
		id,
		role: "group",
		"data-slot": "date-segments",
		"aria-label": aria["aria-label"],
		"aria-describedby": aria["aria-describedby"],
		"data-invalid": invalid || void 0,
		"data-disabled": disabled || void 0,
		className: cn(FIELD_SHELL, "cursor-text data-[invalid]:border-destructive", className),
		...field.groupProps,
		children: [/* @__PURE__ */ jsx("div", {
			dir: "ltr",
			className: "flex min-w-0 flex-1 items-center",
			children: field.parts.map((part) => part.type === "literal" ? /* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: cn("px-px whitespace-pre", LETTER.test(part.text) ? "text-muted-foreground" : "text-muted-foreground/70"),
				children: part.text
			}, part.key) : /* @__PURE__ */ jsx("span", {
				...field.segmentProps(part.segment.index),
				className: cn("rounded-[3px] px-[1px] tabular-nums caret-transparent outline-none focus:bg-primary focus:text-primary-foreground", part.segment.isPlaceholder && "text-muted-foreground focus:text-primary-foreground"),
				children: part.segment.text
			}, part.key))
		}), end]
	});
}
//#endregion
export { DateSegments };
