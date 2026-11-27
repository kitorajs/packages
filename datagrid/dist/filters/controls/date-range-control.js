"use client";
import { calendarDayEnd, calendarDayStart, toCalendarDay } from "./calendar-day.js";
import { datePresets, rangeToValue } from "./date-presets.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowRight, Calendar } from "lucide-react";
import { Calendar as Calendar$1 } from "@kitora/pickers/ui";
//#region src/filters/controls/date-range-control.tsx
/** Months the range calendar shows side by side; one below `md`, where two do not fit a phone. */
const RANGE_MONTHS = 2;
/** Below Tailwind's `md` the control stacks: presets wrap above a single month. */
const NARROW_QUERY = "(max-width: 767px)";
/** The narrow-viewport query, null where the environment has no `matchMedia` (jsdom, some embeds). */
const narrowQuery = () => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(NARROW_QUERY) : null;
const subscribeNarrow = (onChange) => {
	const mql = narrowQuery();
	mql?.addEventListener("change", onChange);
	return () => mql?.removeEventListener("change", onChange);
};
/** Whether the viewport is below `md`; false on the server and without `matchMedia` (two months, as before). */
function useNarrow() {
	return React.useSyncExternalStore(subscribeNarrow, () => narrowQuery()?.matches ?? false, () => false);
}
/** A calendar day as the header shows it ("Nov 15, 2026"). */
const fmtDay = (day) => day ? calendarDayStart(day).toLocaleDateString(void 0, {
	month: "short",
	day: "numeric",
	year: "numeric"
}) : "";
/**
* Date-range filter: preset buttons beside the pickers `Calendar` in range
* mode. The first click starts a range, the second ends it (either order) and
* commits it; the stored value keeps its shape: `from` is local midnight of
* the first day and `to` the last millisecond of the last day (inclusive, as
* the presets store it), both full ISO timestamps, `preset` null.
*/
function DateRangeControl({ value, onChange, onCommit, showPresets = true }) {
	const narrow = useNarrow();
	const [pending, setPending] = React.useState(() => ({
		start: toCalendarDay(value?.from),
		end: toCalendarDay(value?.to)
	}));
	const handlePreset = (presetId) => {
		const preset = datePresets.find((p) => p.id === presetId);
		if (!preset) return;
		const r = preset.range();
		const next = rangeToValue(r, presetId);
		setPending({
			start: toCalendarDay(next.from),
			end: toCalendarDay(next.to)
		});
		onChange(next);
		onCommit?.(next);
	};
	const handleRange = (range) => {
		setPending(range);
		if (!range.start || !range.end) return;
		const next = rangeToValue({
			from: calendarDayStart(range.start),
			to: calendarDayEnd(range.end)
		}, null);
		onChange(next);
		onCommit?.(next);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col md:flex-row",
		children: [showPresets && /* @__PURE__ */ jsx("div", {
			className: "shrink-0 border-b p-1.5 md:w-32 md:border-e md:border-b-0",
			children: /* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap gap-0.5 md:flex-col",
				children: datePresets.map((p) => /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => handlePreset(p.id),
					className: cn("rounded-sm px-2 py-1 text-start text-xs hover:bg-accent", value?.preset === p.id && "bg-accent font-medium"),
					children: p.label
				}, p.id))
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2 border-b px-3 py-2 text-xs text-muted-foreground",
				children: [
					/* @__PURE__ */ jsx(Calendar, { className: "size-3.5" }),
					/* @__PURE__ */ jsx("span", {
						className: cn(pending.start && "font-medium text-foreground"),
						children: fmtDay(pending.start) || "Start date"
					}),
					/* @__PURE__ */ jsx(ArrowRight, { className: "size-3 rtl:rotate-180" }),
					/* @__PURE__ */ jsx("span", {
						className: cn(pending.end && "font-medium text-foreground"),
						children: fmtDay(pending.end) || "End date"
					})
				]
			}), /* @__PURE__ */ jsx(Calendar$1, {
				mode: "range",
				value: pending,
				onChange: handleRange,
				numberOfMonths: narrow ? 1 : RANGE_MONTHS,
				autoFocus: true
			})]
		})]
	});
}
//#endregion
export { DateRangeControl };
