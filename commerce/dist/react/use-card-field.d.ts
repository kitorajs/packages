import { CardError } from "../core/card.js";
import { PaymentMethod } from "../core/checkout.js";
import { PaymentAdapter } from "../core/adapters.js";
import "../core/index.js";
//#region src/react/use-card-field.d.ts
/** The card field's inputs, in form order. */
export declare const CARD_FIELDS: readonly ["number", "expiry", "cvc", "name"];
/** One of {@link CARD_FIELDS}. */
export type CardFieldName = (typeof CARD_FIELDS)[number];
/** Default words for each error code; override through `messages`. */
export declare const CARD_ERROR_MESSAGES: { readonly [E in CardError]: string; };
/** Options for {@link useCardField}. */
export interface UseCardFieldOptions {
  /** Turns the card details into a token on submit. */
  readonly payments: PaymentAdapter;
  /**
   * The clock the expiry check reads, in epoch milliseconds.
   * @default Date.now
   */
  readonly now?: () => number;
  /** Your own words for some error codes, merged over {@link CARD_ERROR_MESSAGES}. */
  readonly messages?: Partial<typeof CARD_ERROR_MESSAGES>;
  /** Called when the card is tokenized, with the token and card summary. */
  readonly onTokenized?: (method: PaymentMethod) => void;
}
/** The card field's state: typed values, brand, per-field errors and `tokenize()`, which sends the digits once and wipes them. */
export declare function useCardField(options: UseCardFieldOptions): {
  readonly values: {
    readonly number: string;
    readonly name: string;
    readonly expiry: string;
    readonly cvc: string;
  };
  readonly brand: "unknown" | "visa" | "mastercard" | "amex" | "discover";
  readonly setField: (field: CardFieldName, raw: string) => void;
  readonly touch: (field: CardFieldName) => void;
  readonly errorFor: (field: CardFieldName) => string | null;
  readonly valid: boolean;
  readonly pending: boolean;
  readonly submitError: string | null;
  readonly tokenize: () => Promise<PaymentMethod | null>;
  readonly reset: () => void;
};
/** What {@link useCardField} returns. */
export type CardFieldApi = ReturnType<typeof useCardField>;
//#endregion