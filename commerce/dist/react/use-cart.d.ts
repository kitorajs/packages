import { Money } from "../core/money.js";
import { CartAction, CartLine, CartState, CartTotals, TaxPolicy } from "../core/cart.js";
import { CouponAdapter } from "../core/adapters.js";
import "../core/index.js";
import "../index.js";
//#region src/react/use-cart.d.ts
/** Options for {@link useCart}. */
export interface UseCartOptions {
  /** The cart, controlled; pair it with `onChange`. */
  readonly value?: CartState;
  /** The cart to start with, uncontrolled. */
  readonly defaultValue?: CartState;
  /** Called when the cart changes, with the new cart. */
  readonly onChange?: (cart: CartState) => void;
  /** Default currency for an empty uncontrolled cart. */
  readonly currency?: string;
  /** Validates coupon codes; without it the coupon form is off. */
  readonly coupons?: CouponAdapter;
  /** Computes tax on the totals. */
  readonly tax?: TaxPolicy;
  /** The shipping charge added to the totals. */
  readonly shipping?: Money;
  /** The destination country for the tax policy. */
  readonly country?: string;
}
/** Cart state with its totals, line actions and the async coupon flow. */
export declare function useCart(options?: UseCartOptions): {
  readonly cart: CartState;
  readonly totals: CartTotals;
  readonly dispatch: (action: CartAction) => void;
  readonly add: (line: CartLine) => void;
  readonly remove: (id: string) => void;
  readonly setQuantity: (id: string, quantity: number) => void;
  readonly removeCoupon: () => void;
  readonly clear: () => void;
  readonly applyCoupon: (code: string) => Promise<boolean>;
  readonly couponPending: boolean;
  readonly couponError: string | null;
  readonly clearCouponError: () => void;
  readonly canApplyCoupons: boolean;
};
/** What {@link useCart} returns. */
export type CartApi = ReturnType<typeof useCart>;
//#endregion