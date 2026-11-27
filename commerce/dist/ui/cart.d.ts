import { CartLine, CartTotals } from "../core/cart.js";
import "../core/index.js";
import { CartApi, UseCartOptions } from "../react/use-cart.js";
import "../react/index.js";
import { PartClassNames } from "./shared.js";
import { ReactNode } from "react";
//#region src/ui/cart.d.ts
/** The `CartApi` shared by the nearest `Cart.Root`; throws outside one. Use it in your own cart parts. */
export declare function useCartContext(): CartApi;
/**
 * `Cart.Root` props. Controlled: pass `cart` (a `CartApi` from `useCart`) and keep the state
 * yourself. Uncontrolled: pass the `useCart` options (`defaultValue`, `coupons`, `tax`, …) and the
 * root owns the cart. Switching modes on a mounted root remounts its state.
 */
export type CartRootProps = ({
  /** The cart state to share, from `useCart`; leave it out to pass the `useCart` options instead. */
  readonly cart: CartApi;
} | (UseCartOptions & {
  readonly cart?: undefined;
})) & {
  /** The cart parts. */
  readonly children: ReactNode;
  /** Extra classes on the root element. */
  readonly className?: string;
};
/** The cart root: shares a `CartApi` with the parts inside, from the `cart` you pass or from its own `useCart`. */
declare function Root(props: CartRootProps): import("react/jsx-runtime").JSX.Element;
export interface QuantityStepperProps {
  /** Controlled value; leave out and pass `defaultValue` to let the stepper keep it. */
  readonly value?: number;
  /** The value to start with, uncontrolled; `min` when left out. */
  readonly defaultValue?: number;
  /** Called when the value changes, with the new quantity. */
  readonly onChange?: (next: number) => void;
  /**
   * The lowest quantity.
   * @default 1
   */
  readonly min?: number;
  /** The highest quantity; no cap when left out. */
  readonly max?: number;
  /**
   * The accessible name of the group and its input.
   * @default "Quantity"
   */
  readonly label?: string;
  /** Extra classes on the stepper. */
  readonly className?: string;
  /** At `min`, the minus becomes a remove button that calls this. */
  readonly onRemove?: () => void;
}
/** − [n] + with a typed value; clamps to [min, max]. Usable without a cart, controlled or not. */
export declare function QuantityStepper({ value: valueProp, defaultValue, onChange, min, max, label, className, onRemove }: QuantityStepperProps): import("react/jsx-runtime").JSX.Element;
type LinePart = "root" | "image" | "name" | "variant" | "price" | "stepper" | "total" | "remove";
/** A square thumbnail: an image URL, or an emoji / initial on a tinted tile. */
export declare function LineThumb({ line, className }: {
  /** The line whose image (a URL, or an emoji or text) or first letter is shown. */
  readonly line: Pick<CartLine, "image" | "name">;
  /** Extra classes on the tile. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** One row of a cart: thumbnail, name, variant, unit price, quantity stepper, line total and remove. */
declare function Line({ line, classNames, readOnly }: {
  /** The cart line to show. */
  readonly line: CartLine;
  /** Extra classes per part: `root`, `image`, `name`, `variant`, `price`, `stepper`, `total` and `remove`. */
  readonly classNames?: PartClassNames<LinePart>;
  /** Whether to show the quantity as text, without the stepper and remove button. */
  readonly readOnly?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The cart's list of lines, or an empty state when it has none. */
declare function Lines({ children, empty, className, readOnly }: {
  /** Draws each line yourself; `Cart.Line` draws them when left out. */
  readonly children?: (line: CartLine) => ReactNode;
  /** What to show when the cart is empty. */
  readonly empty?: ReactNode;
  /** Extra classes on the list or the empty state. */
  readonly className?: string;
  /** Whether the lines show their quantity as text, without the stepper and remove button. */
  readonly readOnly?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The coupon form of a cart: applies a code through the coupon adapter, then shows the applied code with a remove button. Hidden without a coupon adapter. */
declare function Coupon({ className, placeholder }: {
  /** Extra classes on the form or the applied-code chip. */
  readonly className?: string;
  /**
   * The input's placeholder and hidden label.
   * @default "Discount code"
   */
  readonly placeholder?: string;
}): import("react/jsx-runtime").JSX.Element | null;
type TotalsPart = "root" | "row" | "total";
/** The totals block; works with any `CartTotals` (a cart, a checkout, a placed order). */
export declare function TotalsTable({ totals, className, classNames, shippingLabel, shippingPending, couponCode }: {
  /** The totals to print. */
  readonly totals: CartTotals;
  /** Extra classes on the table. */
  readonly className?: string;
  /** Extra classes per part: `root`, `row` and `total`. */
  readonly classNames?: PartClassNames<TotalsPart>;
  /**
   * The shipping row's label.
   * @default "Shipping"
   */
  readonly shippingLabel?: ReactNode;
  /** Whether shipping is not known yet; the row reads "Calculated next". */
  readonly shippingPending?: boolean;
  /** The coupon code shown beside the discount. */
  readonly couponCode?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The totals block of a cart: `TotalsTable` on the cart's totals and coupon code. */
declare function Totals(props: Omit<Parameters<typeof TotalsTable>[0], "totals" | "couponCode">): import("react/jsx-runtime").JSX.Element;
/** Cart parts, for building your own cart. */
export declare const Cart: {
  readonly Root: typeof Root;
  readonly Lines: typeof Lines;
  readonly Line: typeof Line;
  readonly Coupon: typeof Coupon;
  readonly Totals: typeof Totals;
};
/** The preset: lines, a coupon field, totals and a checkout button. */
export declare function CartView({ cart, onCheckout, className, title, checkoutLabel, shippingPending }: {
  /** The cart to show, from `useCart`. */
  readonly cart: CartApi;
  /** Called when the checkout button is pressed; the button is hidden without it. */
  readonly onCheckout?: () => void;
  /** Extra classes on the cart. */
  readonly className?: string;
  /**
   * The heading over the lines.
   * @default "Cart"
   */
  readonly title?: ReactNode;
  /**
   * The checkout button's text.
   * @default "Checkout"
   */
  readonly checkoutLabel?: ReactNode;
  /**
   * Whether the shipping row reads "Calculated next" instead of a price.
   * @default true
   */
  readonly shippingPending?: boolean;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};