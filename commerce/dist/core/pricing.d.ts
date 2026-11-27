import { Money } from "./money.js";
//#region src/core/pricing.d.ts
/** The billing intervals the kit understands. Extend by passing your own label map to the ui. */
export declare const BILLING_INTERVALS: readonly ["month", "year"];
/** One of {@link BILLING_INTERVALS}. */
export type BillingInterval = (typeof BILLING_INTERVALS)[number];
/** Months per interval: the divisor for the monthly-equivalent price. */
export declare const MONTHS_PER_INTERVAL: { readonly [I in BillingInterval]: number; };
/**
 * One bullet on a plan card. `included: false` marks a feature the plan does NOT have (drawn muted
 * and struck through, announced as "not included"), so tiers can list the same features side by side.
 */
export interface PlanFeature {
  readonly label: string;
  /** Default true. */
  readonly included?: boolean;
}
/** A feature as written in `Plan.features`: a plain string is an included feature. */
export type PlanFeatureInput = string | PlanFeature;
/** A pricing plan: its name, one price per billing interval, features and card options. */
export interface Plan {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  /** One price per interval; `null` = not offered on that interval (show a custom CTA). */
  readonly prices: { readonly [I in BillingInterval]: Money | null; };
  /** Short bullet list on the card: strings (included) or `{ label, included: false }` for an excluded one. */
  readonly features: readonly PlanFeatureInput[];
  /** The recommended plan gets a ring and a badge. */
  readonly highlighted?: boolean;
  /** Badge text on a highlighted plan ("Most popular"). */
  readonly badge?: string;
  readonly cta?: string;
  /** Per-seat pricing shows "/ seat". */
  readonly perSeat?: boolean;
}
/** A comparison cell: a tick, a cross, a short text ("10 GB") or a number. `null` = not applicable. */
export type ComparisonValue = boolean | string | number | null;
/** One row of the plan comparison table: a label and one cell per plan id. */
export interface ComparisonRow {
  readonly id: string;
  readonly label: string;
  /** Rows with the same group sit under one heading, in first-seen order. */
  readonly group?: string;
  readonly hint?: string;
  readonly values: {
    readonly [planId: string]: ComparisonValue;
  };
}
/** Comparison rows under one heading. */
export interface ComparisonGroup {
  readonly label: string;
  readonly rows: readonly ComparisonRow[];
}
/** Every feature of a plan in one shape, `included` resolved (a string, or an object without the flag, is included). */
export declare function planFeatures(plan: Plan): readonly Required<PlanFeature>[];
/** The price shown for a plan on an interval, or null for a custom plan. */
export declare function priceFor(plan: Plan, interval: BillingInterval): Money | null;
/** The per-month figure of a price billed every `interval` (yearly 120 → 10 / mo). */
export declare function monthlyEquivalent(price: Money, interval: BillingInterval): Money;
/** Percent saved by paying yearly instead of 12 monthly payments, rounded down; 0 when unknown. */
export declare function yearlySavingsPercent(plan: Plan): number;
/** The best saving across plans, for the "Yearly · save up to 20 %" toggle label. */
export declare function maxYearlySavings(plans: readonly Plan[]): number;
/** Rows grouped under their headings, in first-seen order; ungrouped rows form one unlabelled group. */
export declare function groupComparison(rows: readonly ComparisonRow[]): readonly ComparisonGroup[];
//#endregion