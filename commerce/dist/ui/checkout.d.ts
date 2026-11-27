import { CartState, TaxPolicy } from "../core/cart.js";
import { CardBrand } from "../core/card.js";
import { Address, AddressErrors, Order, ShippingOption } from "../core/order.js";
import { CheckoutStep } from "../core/checkout.js";
import { CommerceAdapters } from "../core/adapters.js";
import "../core/index.js";
import { CardFieldApi, UseCardFieldOptions } from "../react/use-card-field.js";
import { CheckoutApi, UseCheckoutOptions } from "../react/use-checkout.js";
import "../react/index.js";
import { PartClassNames } from "./shared.js";
import { ReactNode } from "react";
//#region src/ui/checkout.d.ts
/** The `CheckoutApi` shared by the nearest `Checkout.Root`; throws outside one. Use it in your own checkout parts. */
export declare function useCheckoutContext(): CheckoutApi;
/** Step labels; pass your own for other words or locales. */
export declare const STEP_LABELS: { readonly [S in CheckoutStep]: string; };
/**
 * `Checkout.Root` props. Controlled: pass `checkout` (a `CheckoutApi` from `useCheckout`) to read
 * or drive the flow from outside. Uncontrolled: pass the `useCheckout` options (`cart`, `adapters`,
 * `tax`, …) and the root owns the flow.
 */
export type CheckoutRootProps = ({
  /** The checkout state to share, from `useCheckout`; leave it out to pass the `useCheckout` options instead. */
  readonly checkout: CheckoutApi;
} | (UseCheckoutOptions & {
  readonly checkout?: undefined;
})) & {
  /** The checkout parts. */
  readonly children: ReactNode;
  /** Extra classes on the root element. */
  readonly className?: string;
};
/** The checkout root: shares a `CheckoutApi` with the parts inside, from the `checkout` you pass or from its own `useCheckout`. */
declare function Root(props: CheckoutRootProps): import("react/jsx-runtime").JSX.Element;
/** The step nav of a checkout: one button per step, disabled until every step before it is complete. */
declare function Steps({ labels, className }: {
  /**
   * The text of each step's button.
   * @default `STEP_LABELS`
   */
  readonly labels?: { readonly [S in CheckoutStep]: string; };
  /** Extra classes on the nav. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A short country list for the address form; pass your own through `countries`. */
export declare const DEFAULT_COUNTRIES: readonly {
  readonly code: string;
  readonly name: string;
}[];
export interface AddressFieldsProps {
  /** Controlled value; leave out and pass `defaultValue` (or nothing) to let the fields keep it. */
  readonly value?: Address;
  /** The address to start with, uncontrolled; a blank US address when left out. */
  readonly defaultValue?: Address;
  /** Called when any field changes, with the whole address. */
  readonly onChange?: (next: Address) => void;
  /**
   * Error messages to show under the fields, keyed by field.
   * @default {}
   */
  readonly errors?: AddressErrors;
  /**
   * The countries offered, as ISO code and name.
   * @default [{ code: "US", name: "United States" }, { code: "CA", name: "Canada" }, { code: "GB", name: "United Kingdom" }, { code: "DE", name: "Germany" }, { code: "FR", name: "France" }, { code: "IN", name: "India" }, { code: "JP", name: "Japan" }, { code: "AU", name: "Australia" }]
   */
  readonly countries?: readonly {
    readonly code: string;
    readonly name: string;
  }[];
  /** Extra classes on the fields grid. */
  readonly className?: string;
}
/** The address form fields, controlled or not. Use alone or through `Checkout.Address`. */
export declare function AddressFields({ value: valueProp, defaultValue, onChange, errors, countries, className }: AddressFieldsProps): import("react/jsx-runtime").JSX.Element;
type OptionPart = "root" | "option" | "price";
export interface ShippingOptionsProps {
  /** The shipping choices to list. */
  readonly options: readonly ShippingOption[];
  /** Controlled choice (an option id, or null for none); leave out and pass `defaultValue` to let the group keep it. */
  readonly value?: string | null;
  /** The option id to start with, uncontrolled; none chosen when left out. */
  readonly defaultValue?: string | null;
  /** Called when another option is chosen, with its id. */
  readonly onChange?: (id: string) => void;
  /** Extra classes on the group. */
  readonly className?: string;
  /** Extra classes per part: `root`, `option` and `price`. */
  readonly classNames?: PartClassNames<OptionPart>;
  /** Draw one option your own way; the radio input stays the kit's, so keyboard and grouping still work. */
  readonly renderOption?: (option: ShippingOption, checked: boolean) => ReactNode;
}
/** Shipping choices as a radiogroup of cards, controlled or not. */
export declare function ShippingOptions({ options, value: valueProp, defaultValue, onChange, className, classNames, renderOption }: ShippingOptionsProps): import("react/jsx-runtime").JSX.Element;
/** A tiny brand chip next to the number. */
export declare function CardBrandMark({ brand, className }: {
  /** The card brand to mark; an unknown brand shows a card icon. */
  readonly brand: CardBrand;
  /** Extra classes on the chip. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The card inputs (number, expiry, CVC, name) bound to a `useCardField` api.
 * The inputs have no `name` and `cc-*` autocomplete, so no form post or
 * restore carries the number; the digits live only in the hook's state.
 * Number, expiry and CVC type through the primitives' `useMask` with the
 * brand's grouping, so editing in the middle keeps the caret where it was.
 */
export declare function CardField({ field, className }: {
  /** The card field state from `useCardField`. */
  readonly field: CardFieldApi;
  /** Extra classes on the inputs grid. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The checkout's last error (a failed quote or order), as an alert; nothing when there is none. */
declare function StepError(): import("react/jsx-runtime").JSX.Element | null;
/** The address step of a checkout: the address fields and Continue, which fetches shipping quotes. */
declare function AddressStep({ countries }: {
  /** The countries the address form offers. */
  readonly countries?: readonly {
    readonly code: string;
    readonly name: string;
  }[];
}): import("react/jsx-runtime").JSX.Element;
/** The shipping step of a checkout: the quoted options and Continue to payment. */
declare function ShippingStep(): import("react/jsx-runtime").JSX.Element;
/** The payment step of a checkout: the card field, which tokenizes the card and moves on to review. */
declare function PaymentStep(props: Omit<UseCardFieldOptions, "payments" | "onTokenized">): import("react/jsx-runtime").JSX.Element;
/** The review step of a checkout: contact, address, shipping and card rows with edit links, and the place-order button. */
declare function ReviewStep({ placeLabel }: {
  /** The place-order button's text; "Pay" and the total when left out. */
  readonly placeLabel?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The confirmation step of a checkout: shown once the order is placed, with the order summary and Start over. */
declare function Confirmation({ children, onDone }: {
  /** Draws the placed order yourself; `OrderSummary` draws it when left out. */
  readonly children?: (order: Order) => ReactNode;
  /** Called when Start over is pressed; it resets the checkout when left out. */
  readonly onDone?: () => void;
}): import("react/jsx-runtime").JSX.Element | null;
/** The order sidebar: read-only lines and the live totals (the placed order's once confirmed). `cart` defaults to the checkout's. */
declare function Summary({ cart: cartProp, className }: {
  /** The cart to list; the checkout's cart when left out. */
  readonly cart?: CartState;
  /** Extra classes on the sidebar. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The current step's part, for layouts that just want "whatever step we are on". */
declare function CurrentStep({ countries, now }: {
  /** The countries the address step offers. */
  readonly countries?: readonly {
    readonly code: string;
    readonly name: string;
  }[];
  /** The clock the payment step's expiry check reads, in epoch milliseconds. */
  readonly now?: () => number;
}): import("react/jsx-runtime").JSX.Element;
/** Checkout parts, for building your own flow. */
export declare const Checkout: {
  readonly Root: typeof Root;
  readonly Steps: typeof Steps;
  readonly Address: typeof AddressStep;
  readonly Shipping: typeof ShippingStep;
  readonly Payment: typeof PaymentStep;
  readonly Review: typeof ReviewStep;
  readonly Confirmation: typeof Confirmation;
  readonly Summary: typeof Summary;
  readonly CurrentStep: typeof CurrentStep;
  readonly Error: typeof StepError;
};
export interface CheckoutFlowProps {
  /** The cart being bought. */
  readonly cart: CartState;
  /** The shipping, payment and order adapters the flow calls. */
  readonly adapters: CommerceAdapters;
  /** Computes tax on the totals. */
  readonly tax?: TaxPolicy;
  /** The address to prefill. */
  readonly defaultAddress?: Address;
  /** Called when the order is placed, with the order. */
  readonly onPlaced?: (order: Order) => void;
  /** Extra classes on the checkout. */
  readonly className?: string;
  /** The clock the card expiry check reads, in epoch milliseconds. */
  readonly now?: () => number;
}
/** The preset: step nav, the current step and the summary sidebar, from the parts above. */
export declare function CheckoutFlow({ cart, adapters, tax, defaultAddress, onPlaced, className, now }: CheckoutFlowProps): import("react/jsx-runtime").JSX.Element;
type SummaryPart = "root" | "header" | "lines" | "meta" | "totals";
/** A placed order: header, lines, ship-to and payment, totals. */
export declare function OrderSummary({ order, className, classNames, locale }: {
  /** The placed order to show. */
  readonly order: Order;
  /** Extra classes on the summary. */
  readonly className?: string;
  /** Extra classes per part: `root`, `header`, `lines`, `meta` and `totals`. */
  readonly classNames?: PartClassNames<SummaryPart>;
  /** The locale for the placed date and time. */
  readonly locale?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};