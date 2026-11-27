import { Money } from "./money.js";
//#region src/core/cart.d.ts
/** One line in the cart: a product (in one variant), its unit price and quantity. */
export interface CartLine {
  /** Unique per line (the same product in two variants is two lines). */
  readonly id: string;
  readonly productId: string;
  readonly name: string;
  /** Variant text under the name ("Size M · Navy"). */
  readonly variant?: string;
  readonly unitPrice: Money;
  readonly quantity: number;
  /** Stock or purchase limit; the stepper stops here. */
  readonly maxQuantity?: number;
  readonly image?: string;
  /** Shippable goods count toward shipping; digital goods and services do not. */
  readonly shippable?: boolean;
}
/** The kinds of discount a coupon can resolve to. */
export declare const COUPON_KINDS: readonly ["percent", "fixed", "free-shipping"];
/** One of {@link COUPON_KINDS}. */
export type CouponKind = (typeof COUPON_KINDS)[number];
/** A coupon after validation: what it does, never how it was looked up. */
export interface AppliedCoupon {
  readonly code: string;
  readonly kind: CouponKind;
  /** Percent (0–100) for `percent`; minor units for `fixed`; ignored for `free-shipping`. */
  readonly value: number;
  readonly label: string;
}
export interface CartState {
  /** ISO 4217 code every amount in the cart is in. */
  readonly currency: string;
  /** The lines, in the order they were added. */
  readonly lines: readonly CartLine[];
  /** The applied coupon, or null when none is applied. */
  readonly coupon: AppliedCoupon | null;
}
/** An action for {@link cartReducer}: add or remove a line, set a quantity, apply or remove a coupon, or clear the cart. */
export type CartAction = {
  readonly type: "add";
  readonly line: CartLine;
} | {
  readonly type: "remove";
  readonly id: string;
} | {
  readonly type: "set-quantity";
  readonly id: string;
  readonly quantity: number;
} | {
  readonly type: "apply-coupon";
  readonly coupon: AppliedCoupon;
} | {
  readonly type: "remove-coupon";
} | {
  readonly type: "clear";
};
/** The smallest quantity a line keeps; setting below it removes the line. */
export declare const MIN_QUANTITY = 1;
/** An empty cart in a currency, with no coupon. */
export declare function emptyCart(currency: string): CartState;
/** Clamp a requested quantity into [1, maxQuantity]; non-integers round down. */
export declare function clampQuantity(line: Pick<CartLine, "maxQuantity">, quantity: number): number;
/** The pure cart reducer. Adding a line whose id is already in the cart adds to its quantity. */
export declare function cartReducer(state: CartState, action: CartAction): CartState;
/** A line's unit price times its quantity. */
export declare function lineTotal(line: CartLine): Money;
/** The number of items in the cart: the sum of every line's quantity. */
export declare function itemCount(state: CartState): number;
/** The sum of every line total, before discount, shipping and tax. */
export declare function subtotal(state: CartState): Money;
/** Does anything in the cart ship? Digital-only carts skip the shipping step. */
export declare function needsShipping(state: CartState): boolean;
/** Where the tax policy is asked: the taxable goods amount, the shipping charge, and the destination. */
export interface TaxInput {
  readonly goods: Money;
  readonly shipping: Money;
  /** ISO country code and region, when the address is known. */
  readonly country?: string;
  readonly region?: string;
}
/** What a tax policy returns: the tax amount, its receipt label, and whether prices already include it. */
export interface TaxResult {
  readonly amount: Money;
  /** The line label on the receipt ("Sales tax (8.25 %)", "VAT 20 %"). */
  readonly label: string;
  /** Prices already include this tax (VAT-inclusive pricing): shown, not added. */
  readonly inclusive?: boolean;
}
/** The tax seam. Default: `flatTaxPolicy`. A host can call its tax provider and feed the result in. */
export interface TaxPolicy {
  tax(input: TaxInput): TaxResult;
}
/** One rate everywhere, optionally per-country overrides, optionally taxing shipping. */
export declare function flatTaxPolicy(ratePercent: number, options?: {
  readonly label?: string;
  readonly taxShipping?: boolean;
  readonly byCountry?: {
    readonly [country: string]: number;
  };
  readonly inclusive?: boolean;
}): TaxPolicy;
/** No tax at all (B2B reverse charge, tax shown later). */
export declare const NO_TAX: TaxPolicy;
/** The cart's money summary: subtotal, discount, shipping, tax, total and item count. */
export interface CartTotals {
  readonly subtotal: Money;
  /** Coupon discount on goods, a positive amount (shown with a minus). */
  readonly discount: Money;
  readonly shipping: Money;
  /** True when a free-shipping coupon zeroed a non-zero shipping charge. */
  readonly shippingWaived: boolean;
  readonly tax: TaxResult;
  readonly total: Money;
  readonly itemCount: number;
}
/** The discount a coupon gives on a subtotal, never more than the subtotal. */
export declare function couponDiscount(coupon: AppliedCoupon | null, goods: Money): Money;
/**
 * Every figure of the order summary. Order of operations (the one most shops
 * use): subtotal → coupon discount on goods → shipping (zeroed by a
 * free-shipping coupon) → tax on the discounted goods (and shipping if the
 * policy says so) → total. Inclusive tax is reported but not added.
 */
export declare function computeTotals(state: CartState, options?: {
  readonly shipping?: Money;
  readonly tax?: TaxPolicy;
  readonly country?: string;
  readonly region?: string;
}): CartTotals;
//#endregion