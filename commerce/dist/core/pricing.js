import { money } from "./money.js";
//#region src/core/pricing.ts
/** The billing intervals the kit understands. Extend by passing your own label map to the ui. */
const BILLING_INTERVALS = ["month", "year"];
/** Months per interval: the divisor for the monthly-equivalent price. */
const MONTHS_PER_INTERVAL = {
	month: 1,
	year: 12
};
/** Every feature of a plan in one shape, `included` resolved (a string, or an object without the flag, is included). */
function planFeatures(plan) {
	return plan.features.map((f) => typeof f === "string" ? {
		label: f,
		included: true
	} : {
		label: f.label,
		included: f.included ?? true
	});
}
/** The price shown for a plan on an interval, or null for a custom plan. */
function priceFor(plan, interval) {
	return plan.prices[interval];
}
/** The per-month figure of a price billed every `interval` (yearly 120 → 10 / mo). */
function monthlyEquivalent(price, interval) {
	return money(price.amount / MONTHS_PER_INTERVAL[interval], price.currency);
}
/** Percent saved by paying yearly instead of 12 monthly payments, rounded down; 0 when unknown. */
function yearlySavingsPercent(plan) {
	const monthly = plan.prices.month;
	const yearly = plan.prices.year;
	if (!monthly || !yearly || monthly.amount <= 0) return 0;
	const full = monthly.amount * MONTHS_PER_INTERVAL.year;
	return Math.max(0, Math.floor((full - yearly.amount) / full * 100));
}
/** The best saving across plans, for the "Yearly · save up to 20 %" toggle label. */
function maxYearlySavings(plans) {
	return plans.reduce((best, p) => Math.max(best, yearlySavingsPercent(p)), 0);
}
/** Rows grouped under their headings, in first-seen order; ungrouped rows form one unlabelled group. */
function groupComparison(rows) {
	const order = [];
	const byGroup = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const key = row.group ?? "";
		let list = byGroup.get(key);
		if (!list) {
			list = [];
			byGroup.set(key, list);
			order.push(key);
		}
		list.push(row);
	}
	return order.map((label) => ({
		label,
		rows: byGroup.get(label) ?? []
	}));
}
//#endregion
export { BILLING_INTERVALS, MONTHS_PER_INTERVAL, groupComparison, maxYearlySavings, monthlyEquivalent, planFeatures, priceFor, yearlySavingsPercent };
