import { CardSummary } from "./card.js";
import { Address, Order, ShippingOption } from "./order.js";
//#region src/core/checkout.d.ts
/** The checkout steps, in order. */
export declare const CHECKOUT_STEPS: readonly ["address", "shipping", "payment", "review", "confirmation"];
/** One of {@link CHECKOUT_STEPS}. */
export type CheckoutStep = (typeof CHECKOUT_STEPS)[number];
/** The payment the checkout holds: the adapter's token and the card summary, never the number. */
export interface PaymentMethod {
  /** Opaque token from `PaymentAdapter.tokenize`; the only thing sent to place the order. */
  readonly token: string;
  readonly card: CardSummary;
}
export interface CheckoutState {
  /** The step shown now. */
  readonly step: CheckoutStep;
  /** Steps the flow skips (no shipping step for a digital-only cart). */
  readonly skipped: readonly CheckoutStep[];
  /** The shipping or billing address as typed so far. */
  readonly address: Address;
  /** The id of the chosen shipping option, or null before one is chosen. */
  readonly shippingOptionId: string | null;
  /** The options the shipping adapter quoted for the address. */
  readonly shippingOptions: readonly ShippingOption[];
  /** The tokenized payment, or null until the payment step is done. */
  readonly payment: PaymentMethod | null;
  /** The placed order, or null until the order is placed. */
  readonly order: Order | null;
}
/** An action for {@link checkoutReducer}: set data, move between steps, record the placed order or reset. */
export type CheckoutAction = {
  readonly type: "set-address";
  readonly address: Address;
} | {
  readonly type: "set-shipping-options";
  readonly options: readonly ShippingOption[];
} | {
  readonly type: "choose-shipping";
  readonly id: string;
} | {
  readonly type: "set-payment";
  readonly payment: PaymentMethod | null;
} | {
  readonly type: "placed";
  readonly order: Order;
} | {
  readonly type: "go";
  readonly step: CheckoutStep;
} | {
  readonly type: "next";
} | {
  readonly type: "back";
} | {
  readonly type: "reset";
};
/** A fresh checkout on the address step, optionally with a prefilled address and the shipping step skipped. */
export declare function initialCheckout(options?: {
  readonly address?: Address;
  readonly skipShipping?: boolean;
}): CheckoutState;
/** The steps this checkout walks, in order. */
export declare function activeSteps(state: Pick<CheckoutState, "skipped">): readonly CheckoutStep[];
/** Is a step's own data complete? */
export declare function isStepComplete(state: CheckoutState, step: CheckoutStep): boolean;
/** A step is enterable when every active step before it is complete; nothing but confirmation once placed. */
export declare function canEnter(state: CheckoutState, step: CheckoutStep): boolean;
/** The pure checkout reducer. Step moves that would skip an incomplete step are ignored. */
export declare function checkoutReducer(state: CheckoutState, action: CheckoutAction): CheckoutState;
/** The chosen shipping option, or null when none is chosen. */
export declare function selectedShipping(state: CheckoutState): ShippingOption | null;
//#endregion