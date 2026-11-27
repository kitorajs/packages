"use client";
import { monthNames, todayIso } from "../core/date.js";
import { addPeriods, periodStart } from "../core/period.js";
import { fieldLayout, layoutIs12Hour, segmentBounds, segmentPlaceholder, segmentText, stepSegment, typeDigit, valuesFrom, valuesTo } from "../core/segments.js";
import { fitPhrase, parsePhrase, selectionStart } from "../core/parse.js";
import { useMemo, useRef, useState } from "react";
import { useCurrentTime, useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
//#region src/react/use-date-field.ts
/** Keys that act as "next segment" when typed, the way people type a date out. */
const SEPARATOR_KEYS = /* @__PURE__ */ new Set([
	"/",
	"-",
	".",
	":",
	",",
	" "
]);
/** Keys that step the value back one day or period; `-` only when not right after a digit (see the file header). */
const MINUS_KEYS = /* @__PURE__ */ new Set(["-", "−"]);
const PLUS_KEY = "+";
/** PageUp / PageDown steps per segment. */
const PAGE_STEP = {
	year: 10,
	minute: 15,
	second: 15,
	day: 7,
	week: 4
};
const DEFAULT_PAGE_STEP = 3;
/** An empty hour segment stepped with ↑/↓ starts at a working hour, not midnight. */
const HOUR_FALLBACK = 9;
const valuesKey = (date, time) => `${date ?? ""}T${time ?? ""}`;
/** The headless segment field (see file header). */
function useDateField(options) {
	const { shape, date, time, onValue, labels, locale: localeOption, disabled, readOnly, invalid, referenceYear, todayKey = "t", onPasteText, words } = options;
	const locale = useDefaultLocale(localeOption);
	const nowMs = useCurrentTime();
	const hostZone = useDefaultTimeZone();
	const layout = useMemo(() => fieldLayout(locale, shape), [locale, shape]);
	const hour12 = layoutIs12Hour(layout);
	const unit = shape.unit ?? "day";
	const weekStart = shape.weekStart ?? 1;
	const field = {
		unit,
		weekStart
	};
	const months = useMemo(() => monthNames(locale), [locale]);
	const [values, setValues] = useState(() => valuesFrom(date, time, hour12, field));
	const [seen, setSeen] = useState(() => valuesKey(date, time));
	const external = valuesKey(date, time);
	const [seenHour12, setSeenHour12] = useState(hour12);
	if (seenHour12 !== hour12) {
		setSeenHour12(hour12);
		setSeen(external);
		setValues(valuesFrom(date, time, hour12, field));
	} else if (external !== seen) {
		setSeen(external);
		const current = valuesTo(layout, values, weekStart);
		if (valuesKey(current.date, current.time) !== external) setValues(valuesFrom(date, time, hour12, field));
	}
	const buffer = useRef("");
	/** True right after a digit, so a `-` is read as a separator rather than "one day back". */
	const afterDigit = useRef(false);
	const refs = useRef([]);
	const kinds = layout.flatMap((p) => p.type === "segment" ? [p.kind] : []);
	const today = options.today ?? todayIso(hostZone, new Date(nowMs));
	const commit = (next) => {
		const dayMax = segmentBounds("day", next, hour12).max;
		const fixed = next.day !== void 0 && next.day > dayMax ? {
			...next,
			day: dayMax
		} : next;
		setValues(fixed);
		const before = valuesTo(layout, values, weekStart);
		const after = valuesTo(layout, fixed, weekStart);
		const key = valuesKey(after.date, after.time);
		if (key !== valuesKey(before.date, before.time) || before.complete && !after.complete) {
			setSeen(key);
			onValue({
				date: after.date,
				time: after.time
			});
		}
	};
	/** The values with the date part replaced by `iso` (the time segments stay). */
	const withDate = (iso, t = null) => {
		return {
			...t ? valuesFrom(null, t, hour12) : Object.fromEntries(Object.entries(values).filter(([k]) => k === "hour" || k === "minute" || k === "second" || k === "dayPeriod")),
			...valuesFrom(iso, null, hour12, field)
		};
	};
	const focusAt = (index) => {
		refs.current[Math.max(0, Math.min(kinds.length - 1, index))]?.focus();
	};
	const pasteDefault = (text) => {
		const parsed = parsePhrase(text, {
			today,
			locale,
			weekStart,
			words,
			naturalLanguage: false
		});
		if (!parsed.ok) return false;
		const fit = fitPhrase(parsed.phrase, {
			selection: "single",
			unit
		}, weekStart);
		if (!fit.ok) return false;
		const day = selectionStart(fit.value);
		if (!shape.date && fit.time) {
			commit(valuesFrom(null, fit.time, hour12));
			return true;
		}
		if (!day || !shape.date) return false;
		commit(withDate(day, fit.time ?? null));
		return true;
	};
	const paste = (e) => {
		if (disabled || readOnly) return;
		const text = e.clipboardData.getData("text");
		if (text && (onPasteText ?? pasteDefault)(text)) e.preventDefault();
	};
	const onKey = (index, kind) => (e) => {
		if (disabled || readOnly) return;
		const bounds = segmentBounds(kind, values, hour12);
		const fallback = kind === "year" ? referenceYear ?? Number(today.slice(0, 4)) : kind === "hour" ? HOUR_FALLBACK : bounds.min;
		const typedDigit = afterDigit.current;
		afterDigit.current = false;
		if (shape.date && !e.altKey && !e.ctrlKey && !e.metaKey) {
			const stepBy = e.key === PLUS_KEY ? 1 : MINUS_KEYS.has(e.key) && !typedDigit ? -1 : 0;
			if (todayKey !== "" && e.key.toLowerCase() === todayKey.toLowerCase()) {
				e.preventDefault();
				buffer.current = "";
				commit(withDate(periodStart(today, unit, weekStart)));
				return;
			}
			if (stepBy !== 0) {
				e.preventDefault();
				buffer.current = "";
				const current = valuesTo(layout, values, weekStart).date;
				commit(withDate(current ? periodStart(addPeriods(current, unit, stepBy), unit, weekStart) : periodStart(today, unit, weekStart)));
				return;
			}
		}
		if (e.key === "ArrowUp" || e.key === "ArrowDown") {
			e.preventDefault();
			buffer.current = "";
			commit({
				...values,
				[kind]: stepSegment(values[kind], e.key === "ArrowUp" ? 1 : -1, bounds, fallback)
			});
		} else if (e.key === "PageUp" || e.key === "PageDown") {
			e.preventDefault();
			const big = PAGE_STEP[kind] ?? DEFAULT_PAGE_STEP;
			commit({
				...values,
				[kind]: stepSegment(values[kind], e.key === "PageUp" ? big : -big, bounds, fallback)
			});
		} else if (e.key === "Home" || e.key === "End") {
			e.preventDefault();
			commit({
				...values,
				[kind]: e.key === "Home" ? bounds.min : bounds.max
			});
		} else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
			e.preventDefault();
			buffer.current = "";
			focusAt(index + (e.key === "ArrowRight" ? 1 : -1));
		} else if (e.key === "Backspace" || e.key === "Delete") {
			e.preventDefault();
			if (buffer.current.length > 1) {
				buffer.current = buffer.current.slice(0, -1);
				commit({
					...values,
					[kind]: Number(buffer.current)
				});
				return;
			}
			buffer.current = "";
			if (values[kind] === void 0 && e.key === "Backspace") focusAt(index - 1);
			const next = { ...values };
			delete next[kind];
			commit(next);
		} else if (kind === "dayPeriod" && /^[ap]$/i.test(e.key)) {
			e.preventDefault();
			commit({
				...values,
				dayPeriod: e.key.toLowerCase() === "p" ? 1 : 0
			});
			focusAt(index + 1);
		} else if (/^\d$/.test(e.key) && kind !== "dayPeriod") {
			e.preventDefault();
			const r = typeDigit(kind, buffer.current, e.key, bounds);
			buffer.current = r.buffer;
			afterDigit.current = true;
			commit({
				...values,
				[kind]: r.value
			});
			if (r.advance) focusAt(index + 1);
		} else if (SEPARATOR_KEYS.has(e.key)) {
			e.preventDefault();
			buffer.current = "";
			focusAt(index + 1);
		}
	};
	const segments = kinds.map((kind, index) => {
		const value = values[kind];
		return {
			kind,
			index,
			value,
			text: value === void 0 ? segmentPlaceholder(kind) : segmentText(kind, value, locale),
			isPlaceholder: value === void 0
		};
	});
	let at = -1;
	const parts = layout.map((part, i) => {
		if (part.type === "literal") return {
			type: "literal",
			key: `l${i}`,
			text: part.text
		};
		at += 1;
		const segment = segments[at] ?? {
			kind: part.kind,
			index: at,
			value: void 0,
			text: segmentPlaceholder(part.kind),
			isPlaceholder: true
		};
		return {
			type: "segment",
			key: part.kind,
			segment
		};
	});
	const segmentProps = (index) => {
		const segment = segments[index];
		const kind = segment?.kind ?? kinds[0] ?? "day";
		const value = segment?.value;
		const bounds = segmentBounds(kind, values, hour12);
		return {
			ref: (el) => {
				refs.current[index] = el;
			},
			role: "spinbutton",
			tabIndex: disabled ? -1 : 0,
			"aria-label": labels.segments[kind],
			"aria-valuemin": bounds.min,
			"aria-valuemax": bounds.max,
			"aria-valuenow": value,
			"aria-valuetext": value === void 0 ? labels.empty : kind === "month" ? months[value - 1] : segment?.text,
			"aria-readonly": readOnly || void 0,
			"aria-disabled": disabled || void 0,
			"aria-invalid": invalid || void 0,
			"data-segment": kind,
			"data-placeholder": value === void 0 || void 0,
			inputMode: "numeric",
			onKeyDown: onKey(index, kind),
			onFocus: () => {
				buffer.current = "";
			}
		};
	};
	return {
		layout,
		parts,
		values,
		hour12,
		segmentProps,
		groupProps: {
			onPointerDown: (e) => {
				if (e.target !== e.currentTarget || disabled) return;
				e.preventDefault();
				const empty = kinds.findIndex((k) => values[k] === void 0);
				focusAt(empty === -1 ? 0 : empty);
			},
			onPaste: paste
		},
		focusSegment: focusAt
	};
}
//#endregion
export { useDateField };
