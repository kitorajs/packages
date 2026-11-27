import { Money } from "./money.js";
import { CartLine, CartTotals } from "./cart.js";
import { CardSummary } from "./card.js";
//#region src/core/order.d.ts
/** A shipping or billing address, as the checkout form collects it. */
export interface Address {
  readonly name: string;
  readonly email: string;
  readonly line1: string;
  readonly line2?: string;
  readonly city: string;
  readonly region: string;
  readonly postalCode: string;
  /** ISO 3166-1 alpha-2. */
  readonly country: string;
  readonly phone?: string;
}
/** A blank address with the country set to `"US"`, the checkout's starting value. */
export declare const EMPTY_ADDRESS: Address;
/** Required address fields, in form order. */
export declare const REQUIRED_ADDRESS_FIELDS: readonly ["name", "email", "line1", "city", "region", "postalCode", "country"];
/** The name of one address field. */
export type AddressField = keyof Address;
/** Field-level error messages for an address, keyed by field; empty when valid. */
export type AddressErrors = { readonly [F in AddressField]?: string; };
/** Field-level errors for an address; empty object when valid. Swap through `useCheckout validateAddress`. */
export declare function validateAddress(address: Address): AddressErrors;
/** Whether an address error object has any error. */
export declare function hasErrors(errors: AddressErrors): boolean;
/** One-line address for review rows ("1 Main St, Austin TX 78701, US"). */
export declare function formatAddressLine(a: Address): string;
/** One shipping choice a shipping adapter quotes: its label, delivery estimate and price. */
export interface ShippingOption {
  readonly id: string;
  readonly label: string;
  /** "2–3 business days". */
  readonly eta: string;
  readonly price: Money;
  readonly carrier?: string;
}
/** The states an order moves through. */
export declare const ORDER_STATUSES: readonly ["placed", "paid", "fulfilled", "refunded", "cancelled"];
/** One of {@link ORDER_STATUSES}. */
export type OrderStatus = (typeof ORDER_STATUSES)[number];
/** A placed order: the lines and totals as charged, the address, shipping and card summary. */
export interface Order {
  readonly id: string;
  /** Human order number ("#1042"). */
  readonly number: string;
  /** Epoch ms. */
  readonly placedAt: number;
  readonly status: OrderStatus;
  readonly lines: readonly CartLine[];
  readonly totals: CartTotals;
  readonly address: Address | null;
  readonly shipping: ShippingOption | null;
  readonly payment: CardSummary;
  readonly couponCode?: string;
}
/** The business that issues an invoice: name, address lines, email and tax id. */
export interface Seller {
  readonly name: string;
  readonly address: readonly string[];
  readonly email?: string;
  readonly taxId?: string;
}
/** One row of an invoice: description, quantity, unit price and amount. */
export interface InvoiceLine {
  readonly description: string;
  readonly quantity: number;
  readonly unitPrice: Money;
  readonly amount: Money;
}
/** An invoice derived from an order and the seller's details. */
export interface Invoice {
  readonly number: string;
  readonly issuedAt: number;
  readonly dueAt: number;
  readonly seller: Seller;
  readonly billTo: Address | null;
  readonly lines: readonly InvoiceLine[];
  readonly totals: CartTotals;
  readonly status: "paid" | "due";
  readonly orderNumber: string;
  readonly couponCode?: string;
}
/** Days until an unpaid invoice is due. */
export declare const DEFAULT_DUE_DAYS = 14;
/** An invoice from an order. Paid orders produce a paid invoice due on issue. */
export declare function buildInvoice(order: Order, seller: Seller, options?: {
  readonly number?: string;
  readonly dueDays?: number;
}): Invoice;
//#endregion