import { CardBrand } from "../core/catalog/card.js";
import "../core/index.js";
import { LabelSlotProps } from "./field-help.js";
import { TextInputProps } from "./fields.js";
import { ReactNode } from "react";
//#region src/fields/card.d.ts
/** Brand names as shown beside the number. */
export declare const CARD_BRAND_LABELS: Record<CardBrand, string>;
/** A card number: grouped display, digits canonical, brand shown, `luhn` rule. */
export declare function CardNumberField({ name, ref, inputProps, sensitive, ...rest }: TextInputProps): import("react/jsx-runtime").JSX.Element;
/** A card expiry typed as digits (`0729` → `07/29`); `notExpired` rule; `cc-exp`. */
export declare function CardExpiryField({ name, ref, inputProps, ...rest }: TextInputProps): import("react/jsx-runtime").JSX.Element;
/** A card security code: digits only, `cc-csc`, `sensitive: "pci"` (never shown in read-only views). */
export declare function CardCvcField({ name, ref, inputProps, sensitive, ...rest }: TextInputProps): import("react/jsx-runtime").JSX.Element;
export interface PaymentCardFieldProps extends LabelSlotProps {
  /** Group path; the value is `{ number, expiry, cvc }` under it. */
  name: string;
  /** Title shown above the three inputs; a string also names the group for screen readers. */
  label?: ReactNode;
  /** Whether all three parts are required. */
  required?: boolean;
  /** Extra classes on the group wrapper. */
  className?: string;
}
/**
 * Number + expiry + CVC under one group path (`<FieldScope>`), so each part
 * keeps its own node, rule and error message — a definition writes the same
 * three as `f.group("card", [f.cardNumber("number"), f.cardExpiry("expiry"), f.text("cvc")])`.
 */
export declare function PaymentCardField({ name, label, required, className, ...slots }: PaymentCardFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion