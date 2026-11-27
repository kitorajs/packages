import { AppliedCoupon, CartState, CartTotals } from "./cart.js";
import { CardBrand, CardSummary } from "./card.js";
import { Address, Order, ShippingOption } from "./order.js";
import { Availability, BookingRequest, ConfirmedBooking, Interval } from "./booking.js";
//#region src/core/adapters.d.ts
/** Every code a `CommerceError` can carry, so the ui maps each to its own words. */
export declare const COMMERCE_ERROR_CODES: readonly ["coupon-invalid", "coupon-expired", "coupon-minimum", "card-declined", "card-invalid", "slot-taken", "network"];
/** One of {@link COMMERCE_ERROR_CODES}: why an adapter call failed. */
export type CommerceErrorCode = (typeof COMMERCE_ERROR_CODES)[number];
/** The one error type adapters throw; `code` is a closed set, `message` is for the user. */
export declare class CommerceError extends Error {
  readonly code: CommerceErrorCode;
  constructor(code: CommerceErrorCode, message: string);
}
/** Whether a thrown value is a `CommerceError`, so a catch block can read its `code`. */
export declare function isCommerceError(error: unknown): error is CommerceError;
/** A message for any thrown value. */
export declare function errorMessage(error: unknown): string;
/** The coupon seam: checks a typed code against the cart and returns its resolved effect. */
export interface CouponAdapter {
  /** Resolve a code against the cart, or throw `CommerceError("coupon-…")`. */
  validate(code: string, cart: CartState): Promise<AppliedCoupon>;
}
/** The shipping seam: quotes the shipping options for an address and cart. */
export interface ShippingAdapter {
  /** Return the shipping options for the address and cart; an empty list when nothing ships. */
  quote(address: Address, cart: CartState): Promise<readonly ShippingOption[]>;
}
/** What the card field hands the payment adapter ONCE. The kit never stores it. */
export interface CardDetails {
  readonly number: string;
  readonly expMonth: number;
  readonly expYear: number;
  readonly cvc: string;
  readonly name: string;
  readonly brand: CardBrand;
}
/** The payment seam: turns card details into an opaque token once, so the kit never keeps the number. */
export interface PaymentAdapter {
  /** Exchange card details for an opaque token (a Stripe PaymentMethod id, a vault token). */
  tokenize(card: CardDetails): Promise<{
    readonly token: string;
    readonly card: CardSummary;
  }>;
}
/** Everything the order adapter needs to place an order: the cart, its totals, address, shipping and the payment token. */
export interface OrderDraft {
  readonly cart: CartState;
  readonly totals: CartTotals;
  readonly address: Address | null;
  readonly shipping: ShippingOption | null;
  readonly paymentToken: string;
  readonly card: CardSummary;
}
/** The order seam: places an order from a draft and returns the placed order. */
export interface OrderAdapter {
  /** Place the order and return it as charged, or throw a `CommerceError`. */
  place(draft: OrderDraft): Promise<Order>;
}
/** The booking seam: loads the host's availability and books a slot. */
export interface BookingAdapter {
  /** The host's hours and busy blocks for a range of instants. */
  availability(range: Interval): Promise<{
    readonly availability: Availability;
    readonly busy: readonly Interval[];
  }>;
  /** Book the requested slot, or throw `CommerceError("slot-taken")` when someone else got it first. */
  book(request: BookingRequest): Promise<ConfirmedBooking>;
}
/** Everything a full storefront needs. Each part is optional where the ui can do without it. */
export interface CommerceAdapters {
  readonly coupons?: CouponAdapter;
  readonly shipping?: ShippingAdapter;
  readonly payments: PaymentAdapter;
  readonly orders: OrderAdapter;
}
//#endregion