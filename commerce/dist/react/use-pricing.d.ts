import { Money } from "../core/money.js";
import { BillingInterval, Plan } from "../core/pricing.js";
import "../core/index.js";
//#region src/react/use-pricing.d.ts
/** One plan as shown for the chosen interval: its price, monthly figure and yearly saving. */
export interface PlanView {
  /** The plan itself. */
  readonly plan: Plan;
  /** The price for the chosen interval, or null for a custom plan. */
  readonly price: Money | null;
  /** Per-month figure (equals `price` on monthly billing). */
  readonly perMonth: Money | null;
  /** The percent saved by paying yearly; 0 on monthly billing. */
  readonly savingsPercent: number;
}
/** Options for {@link usePricing}; the `PricingTable` takes the same props. */
export interface UsePricingOptions {
  /** The plans to show, in order. */
  readonly plans: readonly Plan[];
  /** The billing interval, controlled; pair it with `onIntervalChange`. */
  readonly interval?: BillingInterval;
  /**
   * The billing interval to start with, uncontrolled.
   * @default "month"
   */
  readonly defaultInterval?: BillingInterval;
  /** Called when the billing interval changes, with the new interval. */
  readonly onIntervalChange?: (interval: BillingInterval) => void;
}
/** Pricing-page state: the billing interval and, per plan, the price, monthly figure and yearly saving. */
export declare function usePricing(options: UsePricingOptions): {
  readonly interval: "month" | "year";
  readonly setInterval: (next: "month" | "year" | ((prev: "month" | "year") => "month" | "year")) => void;
  readonly plans: readonly PlanView[];
  readonly maxSavings: number;
};
//#endregion