import { addDays, parseIsoDate, todayIso, weekdayOf } from "./date.js";
//#region src/core/rules.ts
/** Why a day is blocked: outside `min` / `max`, in the past or future, by a rule, by `isDateDisabled`, or by the day data. */
const DATE_BLOCK_CODES = [
	"before-min",
	"after-max",
	"past",
	"future",
	"rule",
	"custom",
	"data"
];
/** How a day's label is coloured: the default text, or a meaning (a cheap fare is `positive`, a dear one `negative`). */
const DAY_TONES = [
	"default",
	"positive",
	"warning",
	"negative",
	"muted"
];
const withReason = (code, reason) => reason === void 0 ? { code } : {
	code,
	reason
};
/** True when a set can block any day at all (a calendar with none skips its reason line and its period scans). */
function hasDateRules(set) {
	return set.min !== void 0 || set.max !== void 0 || set.disablePast === true || set.disableFuture === true || (set.rules?.length ?? 0) > 0 || set.isDateDisabled !== void 0 || set.dayData !== void 0;
}
/** One rule as a day check (listed days are indexed once, so a holiday list costs one lookup per day). */
function ruleCheck(rule) {
	if ("weekdays" in rule) {
		const days = new Set(rule.weekdays);
		const block = withReason("rule", rule.reason);
		return (iso) => days.has(weekdayOf(iso)) ? block : null;
	}
	if ("dates" in rule) {
		const index = /* @__PURE__ */ new Map();
		for (const d of rule.dates) {
			const date = typeof d === "string" ? d : d.date;
			if (!index.has(date)) index.set(date, withReason("rule", typeof d === "string" ? rule.reason : d.reason ?? rule.reason));
		}
		return (iso) => index.get(iso) ?? null;
	}
	if ("ranges" in rule) {
		const spans = rule.ranges.map((s) => ({
			start: s.start,
			end: s.end,
			block: withReason("rule", s.reason ?? rule.reason)
		}));
		return (iso) => spans.find((s) => iso >= s.start && iso <= s.end)?.block ?? null;
	}
	if ("before" in rule) {
		const block = withReason("rule", rule.reason);
		return (iso) => iso < rule.before ? block : null;
	}
	const block = withReason("rule", rule.reason);
	return (iso) => iso > rule.after ? block : null;
}
/** A host check's answer as a block (`true` and `{}` block without a reason; `false` does not block). */
function customBlock(result) {
	if (result === false) return null;
	if (result === true) return { code: "custom" };
	return withReason("custom", result.reason);
}
/**
* The one evaluator (see the file header): compiles a set once and answers per
* day with the first block that matches. Compile it once per render, not per
* day: the rules' indexes are built here.
*/
function compileDateRules(set) {
	const { min, max, isDateDisabled, dayData } = set;
	const today = set.disablePast || set.disableFuture ? set.today ?? todayIso() : void 0;
	const rules = (set.rules ?? []).map(ruleCheck);
	return (iso) => {
		if (min !== void 0 && iso < min) return { code: "before-min" };
		if (max !== void 0 && iso > max) return { code: "after-max" };
		if (set.disablePast && today !== void 0 && iso < today) return { code: "past" };
		if (set.disableFuture && today !== void 0 && iso > today) return { code: "future" };
		for (const check of rules) {
			const block = check(iso);
			if (block) return block;
		}
		if (isDateDisabled) {
			const block = customBlock(isDateDisabled(iso));
			if (block) return block;
		}
		const datum = dayData?.(iso);
		return datum?.disabled ? withReason("data", datum.reason) : null;
	};
}
/** One day's first block under a set (compiles the set: for many days, compile once with `compileDateRules`). */
function dateBlock(iso, set) {
	return compileDateRules(set)(iso);
}
/** A host's `isDateDisabled` as the boolean the older APIs take (a `{ reason }` answer blocks). */
function isDisabledResult(result) {
	return result !== false;
}
/** The days before `lo` and after `hi` that a set blocks outright, so a period wholly past them needs no day scan. */
function hardBounds(set) {
	const today = set.disablePast || set.disableFuture ? set.today ?? todayIso() : void 0;
	const pastLo = set.disablePast ? today : void 0;
	const futureHi = set.disableFuture ? today : void 0;
	return {
		lo: [set.min, pastLo].filter((d) => d !== void 0).toSorted().at(-1),
		hi: [set.max, futureHi].filter((d) => d !== void 0).toSorted().at(0)
	};
}
/**
* A whole period's block: the block of its first day when EVERY day from
* `start` to `end` is blocked (a month cell in the drill view, a year), else
* null. A period wholly outside the bounds answers at once; otherwise the days
* are scanned and the scan stops at the first open day.
*/
function periodBlocked(start, end, check, set) {
	const first = check(start);
	if (!first) return null;
	if (set) {
		const { lo, hi } = hardBounds(set);
		if (lo !== void 0 && end < lo || hi !== void 0 && start > hi) return first;
	}
	for (let day = addDays(start, 1); day <= end; day = addDays(day, 1)) if (!check(day)) return null;
	return first;
}
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const isDay = (v) => typeof v === "string" && parseIsoDate(v) !== null;
const optionalReason = (v) => typeof v === "string" ? { reason: v } : {};
const isWeekday = (v) => v === 0 || v === 1 || v === 2 || v === 3 || v === 4 || v === 5 || v === 6;
/** One untrusted JSON rule as a `DateRule`, or null when it is none of the shapes (dropped, never guessed). */
function ruleFromJson(v) {
	if (!isRecord(v)) return null;
	const reason = optionalReason(v.reason);
	if (Array.isArray(v.weekdays)) return {
		weekdays: v.weekdays.filter(isWeekday),
		...reason
	};
	if (Array.isArray(v.dates)) return {
		dates: v.dates.flatMap((d) => isDay(d) ? [d] : isRecord(d) && isDay(d.date) ? [{
			date: d.date,
			...optionalReason(d.reason)
		}] : []),
		...reason
	};
	if (Array.isArray(v.ranges)) return {
		ranges: v.ranges.flatMap((s) => isRecord(s) && isDay(s.start) && isDay(s.end) ? [{
			start: s.start,
			end: s.end,
			...optionalReason(s.reason)
		}] : []),
		...reason
	};
	if (isDay(v.before)) return {
		before: v.before,
		...reason
	};
	if (isDay(v.after)) return {
		after: v.after,
		...reason
	};
	return null;
}
/**
* A rule set read from untrusted JSON (a form definition's `dateRules` args on
* a server): the data fields only (`min`, `max`, `disablePast`,
* `disableFuture`, `today`, `rules`); malformed entries are dropped.
*/
function dateRuleSetFromJson(value) {
	if (!isRecord(value)) return {};
	const rules = Array.isArray(value.rules) ? value.rules.map(ruleFromJson).filter((r) => r !== null) : [];
	return {
		...isDay(value.min) ? { min: value.min } : {},
		...isDay(value.max) ? { max: value.max } : {},
		...value.disablePast === true ? { disablePast: true } : {},
		...value.disableFuture === true ? { disableFuture: true } : {},
		...isDay(value.today) ? { today: value.today } : {},
		...rules.length > 0 ? { rules } : {}
	};
}
//#endregion
export { DATE_BLOCK_CODES, DAY_TONES, compileDateRules, dateBlock, dateRuleSetFromJson, hasDateRules, isDisabledResult, periodBlocked };
