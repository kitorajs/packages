//#region src/core/scale.ts
/** The default tick count an axis asks for when it is not told; about one tick per 60–80px at chart sizes. */
const DEFAULT_TICK_COUNT = 5;
/**
* The tick step for `count` ticks across `[start, stop]`: 1, 2 or 5 times a power of ten, the same
* "nice" steps d3 uses, so axis labels read 0, 20, 40 rather than 0, 17.3, 34.6.
*/
function tickStep(start, stop, count) {
	const span = Math.abs(stop - start);
	if (span === 0 || count <= 0 || !Number.isFinite(span)) return 0;
	const raw = span / count;
	const power = Math.pow(10, Math.floor(Math.log10(raw)));
	const error = raw / power;
	return (error >= Math.sqrt(50) ? 10 : error >= Math.sqrt(10) ? 5 : error >= Math.SQRT2 ? 2 : 1) * power;
}
/** Evenly spaced nice ticks inside `[start, stop]` (inclusive), ascending. */
function niceTicks(start, stop, count = 5) {
	const lo = Math.min(start, stop);
	const hi = Math.max(start, stop);
	if (lo === hi) return [lo];
	const step = tickStep(lo, hi, count);
	if (step === 0) return [lo];
	const first = Math.ceil(roundFloat(lo / step));
	const last = Math.floor(roundFloat(hi / step));
	const ticks = [];
	for (let i = first; i <= last; i++) ticks.push(roundFloat(i * step));
	return ticks;
}
/** Widens a domain outward to whole tick steps, so the axis starts and ends on a labelled tick. */
function niceDomain(start, stop, count = 5) {
	if (start === stop) return start === 0 ? [0, 1] : start > 0 ? [0, start * 2] : [start * 2, 0];
	let lo = Math.min(start, stop);
	let hi = Math.max(start, stop);
	for (let pass = 0; pass < 2; pass++) {
		const step = tickStep(lo, hi, count);
		if (step === 0) break;
		lo = roundFloat(Math.floor(roundFloat(lo / step)) * step);
		hi = roundFloat(Math.ceil(roundFloat(hi / step)) * step);
	}
	return [lo, hi];
}
/** A linear scale from `domain` to `range`; a zero-width domain maps everything to the range midpoint. */
function linearScale(domain, range) {
	const [d0, d1] = domain;
	const [r0, r1] = range;
	const span = d1 - d0;
	const map = (value) => span === 0 ? (r0 + r1) / 2 : r0 + (value - d0) / span * (r1 - r0);
	return Object.assign(map, {
		kind: "linear",
		domain,
		range,
		invert: (pixel) => r1 === r0 ? d0 : d0 + (pixel - r0) / (r1 - r0) * span,
		ticks: (count = 5) => niceTicks(d0, d1, count)
	});
}
/**
* A band scale over `domain` keys. `paddingInner` is the gap between bands as a fraction of the step;
* `paddingOuter` the space before the first and after the last band, in steps.
*/
function bandScale(domain, range, paddingInner = .2, paddingOuter = .1) {
	const [r0, r1] = range;
	const n = domain.length;
	const step = n === 0 ? 0 : (r1 - r0) / Math.max(1, n - paddingInner + paddingOuter * 2);
	const bandwidth = step * (1 - paddingInner);
	const start = r0 + step * paddingOuter;
	const index = new Map(domain.map((key, i) => [key, i]));
	const map = (key) => {
		const i = index.get(key);
		return i === void 0 ? NaN : start + i * step;
	};
	return Object.assign(map, {
		kind: "band",
		domain,
		range,
		bandwidth,
		step,
		indexAt: (pixel) => n === 0 || step === 0 ? -1 : clamp(Math.floor((pixel - start + (step - bandwidth) / 2) / step), 0, n - 1)
	});
}
/** The time intervals a time axis may tick on, smallest first, in milliseconds (months and years are approximate and snapped by calendar). */
const TIME_INTERVALS = [
	{
		unit: "minute",
		ms: 6e4,
		every: [
			1,
			5,
			15,
			30
		]
	},
	{
		unit: "hour",
		ms: 36e5,
		every: [
			1,
			3,
			6,
			12
		]
	},
	{
		unit: "day",
		ms: 864e5,
		every: [
			1,
			2,
			7
		]
	},
	{
		unit: "month",
		ms: 2629746e3,
		every: [
			1,
			3,
			6
		]
	},
	{
		unit: "year",
		ms: 31556952e3,
		every: [
			1,
			2,
			5,
			10,
			25,
			50,
			100
		]
	}
];
/** Time ticks: calendar-aligned instants (midnight, the 1st of a month, Jan 1) inside `[start, stop]`, local time (UTC with `utc`). */
function timeTicks(start, stop, count = 5, options = {}) {
	const clock = options.utc ? UTC_CLOCK : LOCAL_CLOCK;
	const lo = Math.min(start, stop);
	const hi = Math.max(start, stop);
	const target = (hi - lo) / Math.max(1, count);
	let best = {
		unit: "minute",
		ms: 6e4,
		every: 1
	};
	let bestError = Number.POSITIVE_INFINITY;
	for (const interval of TIME_INTERVALS) for (const every of interval.every) {
		const error = Math.abs(Math.log(interval.ms * every) - Math.log(Math.max(1, target)));
		if (error < bestError) {
			bestError = error;
			best = {
				unit: interval.unit,
				ms: interval.ms,
				every
			};
		}
	}
	const ticks = [];
	const cursor = floorTime(new Date(lo), best.unit, best.every, clock);
	for (let guard = 0; guard < 500 && cursor.getTime() <= hi; guard++) {
		if (cursor.getTime() >= lo) ticks.push(cursor.getTime());
		stepTime(cursor, best.unit, best.every, clock);
	}
	return {
		ticks,
		unit: best.unit
	};
}
const LOCAL_CLOCK = {
	get: (d, f) => f === "seconds" ? d.getSeconds() : f === "minutes" ? d.getMinutes() : f === "hours" ? d.getHours() : f === "date" ? d.getDate() : f === "day" ? d.getDay() : f === "month" ? d.getMonth() : d.getFullYear(),
	set: (d, f, v) => void (f === "seconds" ? d.setSeconds(v, 0) : f === "minutes" ? d.setMinutes(v) : f === "hours" ? d.setHours(v) : f === "date" ? d.setDate(v) : f === "month" ? d.setMonth(v) : f === "year" ? d.setFullYear(v) : void 0)
};
const UTC_CLOCK = {
	get: (d, f) => f === "seconds" ? d.getUTCSeconds() : f === "minutes" ? d.getUTCMinutes() : f === "hours" ? d.getUTCHours() : f === "date" ? d.getUTCDate() : f === "day" ? d.getUTCDay() : f === "month" ? d.getUTCMonth() : d.getUTCFullYear(),
	set: (d, f, v) => void (f === "seconds" ? d.setUTCSeconds(v, 0) : f === "minutes" ? d.setUTCMinutes(v) : f === "hours" ? d.setUTCHours(v) : f === "date" ? d.setUTCDate(v) : f === "month" ? d.setUTCMonth(v) : f === "year" ? d.setUTCFullYear(v) : void 0)
};
function floorTime(date, unit, every, clock) {
	const d = new Date(date);
	clock.set(d, "seconds", 0);
	switch (unit) {
		case "minute":
			clock.set(d, "minutes", Math.floor(clock.get(d, "minutes") / every) * every);
			break;
		case "hour":
			clock.set(d, "minutes", 0);
			clock.set(d, "hours", Math.floor(clock.get(d, "hours") / every) * every);
			break;
		case "day":
			clock.set(d, "hours", 0);
			clock.set(d, "minutes", 0);
			if (every === 7) clock.set(d, "date", clock.get(d, "date") - (clock.get(d, "day") + 6) % 7);
			break;
		case "month":
			clock.set(d, "hours", 0);
			clock.set(d, "minutes", 0);
			clock.set(d, "date", 1);
			clock.set(d, "month", Math.floor(clock.get(d, "month") / every) * every);
			break;
		case "year":
			clock.set(d, "hours", 0);
			clock.set(d, "minutes", 0);
			clock.set(d, "month", 0);
			clock.set(d, "date", 1);
			clock.set(d, "year", Math.floor(clock.get(d, "year") / every) * every);
	}
	return d;
}
function stepTime(d, unit, every, clock) {
	const field = unit === "minute" ? "minutes" : unit === "hour" ? "hours" : unit === "day" ? "date" : unit;
	clock.set(d, field, clock.get(d, field) + every);
}
/** Limits `value` to the range `[lo, hi]`. */
function clamp(value, lo, hi) {
	return Math.min(hi, Math.max(lo, value));
}
/** Rounds away binary float noise (0.30000000000000004 → 0.3) without touching real precision. */
function roundFloat(value) {
	return Number.parseFloat(value.toPrecision(12));
}
//#endregion
export { DEFAULT_TICK_COUNT, bandScale, clamp, linearScale, niceDomain, niceTicks, tickStep, timeTicks };
