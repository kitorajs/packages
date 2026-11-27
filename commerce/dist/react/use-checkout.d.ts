import { CartState, CartTotals, TaxPolicy } from "../core/cart.js";
import { Address, AddressErrors, Order, ShippingOption } from "../core/order.js";
import { CheckoutState, CheckoutStep, PaymentMethod } from "../core/checkout.js";
import { CommerceAdapters, PaymentAdapter } from "../core/adapters.js";
import "../core/index.js";
import "../index.js";
//#region src/react/use-checkout.d.ts
/** Options for {@link useCheckout}. */
export interface UseCheckoutOptions {
  /** The cart being bought. */
  readonly cart: CartState;
  /** The shipping, payment and order adapters the flow calls. */
  readonly adapters: CommerceAdapters;
  /** Computes tax on the totals. */
  readonly tax?: TaxPolicy;
  /** The address to prefill. */
  readonly defaultAddress?: Address;
  /** Swap the address rules (another country's postcodes, a required phone). */
  readonly validateAddress?: (address: Address) => AddressErrors;
  /** Called when the order is placed, with the order. */
  readonly onPlaced?: (order: Order) => void;
  /** Fires after every step change (for analytics, a URL, a scroll). The step machine itself stays in the hook, because its gating is the decision. */
  readonly onStepChange?: (step: CheckoutStep) => void;
}
/** The checkout flow: the step machine, shipping quotes, totals and `placeOrder()` through the order adapter. */
export declare function useCheckout(options: UseCheckoutOptions): {
  readonly state: CheckoutState;
  readonly cart: CartState;
  readonly step: "address" | "shipping" | "payment" | "review" | "confirmation";
  readonly steps: readonly ("address" | "shipping" | "payment" | "review" | "confirmation")[];
  readonly canEnter: (step: CheckoutStep) => boolean;
  readonly isComplete: (step: CheckoutStep) => boolean;
  readonly go: (step: CheckoutStep) => void;
  readonly next: () => void;
  readonly back: () => void;
  readonly reset: () => void;
  readonly setAddress: (address: Address) => void;
  readonly addressErrors: AddressErrors;
  readonly submitAddress: () => Promise<boolean>;
  readonly chooseShipping: (id: string) => void;
  readonly shipping: ShippingOption | null;
  readonly setPayment: (payment: PaymentMethod | null) => void;
  readonly placeOrder: () => Promise<Order | null>;
  readonly totals: CartTotals;
  readonly busy: "quoting" | "placing" | null;
  readonly error: string | null;
  readonly order: Order | null;
  readonly payments: PaymentAdapter;
};
/** What {@link useCheckout} returns. */
export type CheckoutApi = ReturnType<typeof useCheckout>;
//#endregion