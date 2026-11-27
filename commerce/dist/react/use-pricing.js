"use client";
import { maxYearlySavings, monthlyEquivalent, priceFor, yearlySavingsPercent } from "../core/pricing.js";
import { useControllableState } from "./controllable.js";
import { useMemo } from "react";
//#region src/react/use-pricing.ts
/** Pricing-page state: the billing interval and, per plan, the price, monthly figure and yearly saving. */
function usePricing(options) {
	const [interval, setInterval] = useControllableState({
		value: options.interval,
		defaultValue: options.defaultInterval ?? "month",
		onChange: options.onIntervalChange
	});
	return {
		interval,
		setInterval,
		plans: useMemo(() => options.plans.map((plan) => {
			const price = priceFor(plan, interval);
			return {
				plan,
				price,
				perMonth: price ? monthlyEquivalent(price, interval) : null,
				savingsPercent: interval === "year" ? yearlySavingsPercent(plan) : 0
			};
		}), [options.plans, interval]),
		maxSavings: useMemo(() => maxYearlySavings(options.plans), [options.plans])
	};
}
//#endregion
export { usePricing };
