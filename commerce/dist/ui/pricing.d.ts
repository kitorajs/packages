import { BillingInterval, ComparisonRow, ComparisonValue, Plan } from "../core/pricing.js";
import "../core/index.js";
import { PlanView, UsePricingOptions, usePricing } from "../react/use-pricing.js";
import "../react/index.js";
import { PartClassNames } from "./shared.js";
import { ReactNode } from "react";
//#region src/ui/pricing.d.ts
type PricingApi = ReturnType<typeof usePricing>;
/** The pricing state of the nearest `Pricing.Root`. */
export declare function usePricingContext(): PricingApi;
/** The pricing root: owns the billing interval through `usePricing` and shares it with the parts inside. */
declare function Root({ children, className, ...options }: UsePricingOptions & {
  /** The pricing parts. */
  readonly children: ReactNode;
  /** Extra classes on the root element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Interval labels; pass your own for other words or locales. */
export declare const INTERVAL_LABELS: { readonly [I in BillingInterval]: string; };
/** The billing-interval switch of a pricing page, with the best yearly saving as a chip. */
declare function IntervalToggle({ labels, className, showSavings }: {
  /**
   * The text of each interval's option.
   * @default `INTERVAL_LABELS`
   */
  readonly labels?: { readonly [I in BillingInterval]: string; };
  /** Extra classes on the switch. */
  readonly className?: string;
  /**
   * Whether the yearly option shows the best saving as a chip.
   * @default true
   */
  readonly showSavings?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The plan cards of a pricing page, in a responsive grid. */
declare function Plans({ children, className, onSelect }: {
  /** Draws each plan yourself; the default plan card draws them when left out. */
  readonly children?: (view: PlanView) => ReactNode;
  /** Extra classes on the grid. */
  readonly className?: string;
  /** Called when a plan's button is pressed, with the plan and the chosen interval. */
  readonly onSelect?: (plan: Plan, interval: BillingInterval) => void;
}): import("react/jsx-runtime").JSX.Element;
type PlanPart = "root" | "header" | "badge" | "price" | "features" | "cta";
/** The header of a plan card: name, badge and description. */
declare function PlanHeader({ view, className, badgeClassName }: {
  /** The plan as shown for the chosen interval. */
  readonly view: PlanView;
  /** Extra classes on the header. */
  readonly className?: string;
  /** Extra classes on the badge. */
  readonly badgeClassName?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The price of a plan card: the monthly figure and how it is billed, or `customLabel` for a plan with no price. */
declare function PlanPrice({ view, className, customLabel }: {
  /** The plan as shown for the chosen interval. */
  readonly view: PlanView;
  /** Extra classes on the price block. */
  readonly className?: string;
  /**
   * What a plan with no price on the chosen interval shows.
   * @default "Custom"
   */
  readonly customLabel?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Screen-reader words after an excluded feature (the strike-through alone is not announced). */
export declare const PLAN_FEATURE_NOT_INCLUDED = "not included";
/** The feature list of a plan card: a tick for each included feature, a struck-through cross for each excluded one. */
declare function PlanFeatures({ view, className, notIncludedLabel }: {
  /** The plan as shown for the chosen interval. */
  readonly view: PlanView;
  /** Extra classes on the list. */
  readonly className?: string;
  /**
   * Screen-reader words after an excluded feature.
   * @default "not included"
   */
  readonly notIncludedLabel?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The call-to-action button of a plan card; the highlighted plan's is filled. */
declare function PlanCta({ view, onSelect, className, children }: {
  /** The plan as shown for the chosen interval. */
  readonly view: PlanView;
  /** Called when the button is pressed, with the plan and the chosen interval. */
  readonly onSelect?: (plan: Plan, interval: BillingInterval) => void;
  /** Extra classes on the button. */
  readonly className?: string;
  /** The button's text; the plan's `cta`, else "Get started" or "Contact sales", when left out. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The default plan card, built from the four parts above. */
declare function PlanCard({ view, onSelect, classNames, footer }: {
  /** The plan as shown for the chosen interval. */
  readonly view: PlanView;
  /** Called when the card's button is pressed, with the plan and the chosen interval. */
  readonly onSelect?: (plan: Plan, interval: BillingInterval) => void;
  /** Extra classes per part: `root`, `header`, `badge`, `price`, `features` and `cta`. */
  readonly classNames?: PartClassNames<PlanPart>;
  /** Content at the bottom of the card. */
  readonly footer?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
type ComparisonPart = "root" | "table" | "head" | "group" | "row" | "cell";
/** Default cell renderer: tick, dash, or the text / number. */
export declare function ComparisonCell({ value }: {
  /** The cell value: a tick for true, a dash for false or null, else the text or number. */
  readonly value: ComparisonValue;
}): import("react/jsx-runtime").JSX.Element;
/** The plan comparison table of a pricing page: one column per plan, rows grouped under headings. */
declare function Comparison({ rows, className, classNames, renderValue, caption }: {
  /** The comparison rows; rows with the same `group` sit under one heading. */
  readonly rows: readonly ComparisonRow[];
  /** Extra classes on the scrolling wrapper. */
  readonly className?: string;
  /** Extra classes per part: `root`, `table`, `head`, `group`, `row` and `cell`. */
  readonly classNames?: PartClassNames<ComparisonPart>;
  /** Draws one cell yourself, given its value, row and plan. */
  readonly renderValue?: (value: ComparisonValue, row: ComparisonRow, plan: Plan) => ReactNode;
  /**
   * The table's accessible name.
   * @default "Compare plans"
   */
  readonly caption?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The pricing parts, for building your own layout. */
export declare const Pricing: {
  readonly Root: typeof Root;
  readonly IntervalToggle: typeof IntervalToggle;
  readonly Plans: typeof Plans;
  readonly Plan: typeof PlanCard;
  readonly PlanHeader: typeof PlanHeader;
  readonly PlanPrice: typeof PlanPrice;
  readonly PlanFeatures: typeof PlanFeatures;
  readonly PlanCta: typeof PlanCta;
  readonly Comparison: typeof Comparison;
};
/** The preset: toggle, plan cards, and (when rows are given) the comparison matrix. */
export declare function PricingTable({ comparison, onSelect, className, heading, ...options }: UsePricingOptions & {
  /** The comparison rows; the table is shown only when given. */
  readonly comparison?: readonly ComparisonRow[];
  /** Called when a plan's button is pressed, with the plan and the chosen interval. */
  readonly onSelect?: (plan: Plan, interval: BillingInterval) => void;
  /** Extra classes on the root element. */
  readonly className?: string;
  /** Content beside the interval switch, such as a title. */
  readonly heading?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};