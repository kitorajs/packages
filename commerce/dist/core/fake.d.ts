import { AppliedCoupon } from "./cart.js";
import { Availability } from "./booking.js";
import { BookingAdapter, CommerceAdapters, CouponAdapter, OrderAdapter, PaymentAdapter, ShippingAdapter } from "./adapters.js";
//#region src/core/fake.d.ts
/** Default simulated round trip. */
export declare const FAKE_LATENCY_MS = 350;
interface FakeCoupon extends AppliedCoupon {
  readonly minSubtotal?: number;
  readonly expired?: boolean;
}
/** The codes the fake coupon service knows. */
export declare const FAKE_COUPONS: readonly FakeCoupon[];
/** A fake coupon service that knows {@link FAKE_COUPONS} and rejects unknown, expired and below-minimum codes. */
export declare function fakeCoupons(latencyMs?: number): CouponAdapter;
/** Flat-rate carrier table; express is free over $200, international costs more. */
export declare function fakeShipping(latencyMs?: number): ShippingAdapter;
/** Test numbers that decline, as with real payment sandboxes. */
export declare const FAKE_DECLINED_CARDS: readonly string[];
/** A fake payment service that returns a random token and declines {@link FAKE_DECLINED_CARDS}. */
export declare function fakePayments(latencyMs?: number): PaymentAdapter;
/** A fake order service that places orders as paid with rising numbers (from #1042 unless `firstNumber` is given). */
export declare function fakeOrders(latencyMs?: number, options?: {
  readonly firstNumber?: number;
  readonly clock?: () => number;
}): OrderAdapter;
/** Every storefront adapter, faked. */
export declare function createFakeCommerce(options?: {
  readonly latencyMs?: number;
}): Required<CommerceAdapters>;
/** A host in New York with weekday hours, a long lunch on Fridays, and a holiday override. */
export declare const FAKE_AVAILABILITY: Availability;
/**
 * A booking service with a deterministic busy pattern (some slots already
 * taken each day, so the grid looks lived-in) that remembers what was booked
 * and rejects a double booking with `slot-taken`.
 */
export declare function fakeBooking(options?: {
  readonly latencyMs?: number;
  readonly availability?: Availability;
}): BookingAdapter;
//#endregion
export {};