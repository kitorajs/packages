import "../core/index.js";
import { Responsive, Span } from "./layout-model.js";
import { LabelSlotProps } from "./field-help.js";
import { AddressSection } from "./autocomplete.js";
import { BaseFieldProps, SelectOption } from "./fields.js";
import { Mask } from "@kitora/primitives/core";
import { ReactNode } from "react";
//#region src/fields/composites.d.ts
/** The label-row slots and help (see `LabelSlotProps`) go beside the first sub-input's label, or in the group title. */
export interface CompositeProps extends Pick<BaseFieldProps, "visibleIf" | "disabledIf" | "readOnlyIf" | "whenHidden" | "rules" | "warn" | "description" | "local">, LabelSlotProps {
  /** Path of the composite's object value; its sub-inputs bind the keys under it. */
  name: string;
  /** Label of the composite (the first sub-input's label, or the group title). */
  label?: ReactNode;
  /** Whether the composite's required keys must be filled. */
  required?: boolean;
}
/** The empty money value: no amount (never NaN), a currency. */
declare function emptyMoney(currency?: string): {
  amount: number | undefined;
  currency: string;
};
/**
 * Money: `{ amount: number, currency: string }`. amount + currency side by side;
 * in RTL the currency moves to the inline end (left) and the amount stays LTR digits (H22).
 */
declare function MoneyFieldBase(props: MoneyFieldProps): import("react/jsx-runtime").JSX.Element | null;
/** Props of `MoneyField`: an amount + currency composite, with a compact single-control variant for table rows. */
export interface MoneyFieldProps extends CompositeProps {
  /** Currencies offered in the currency select; the first is the empty value's currency. Without it: USD, EUR, GBP and INR. */
  currencies?: SelectOption[];
  /**
   * One tight control for table and array rows: the amount input with the
   * currency picker as its trailing addon, h-7, tabular digits, one label (the
   * column header in a table cell). Same value shape (`{ amount, currency }`),
   * same model node and the same per-key `required` as the two-field layout.
   */
  compact?: boolean;
  /** Grid span of the compact control (the two-field layout spans its own grid). */
  span?: Responsive<Span>;
}
/** The empty measure value: no amount (never NaN), a unit (`""` when none is given). */
declare function emptyMeasure(unit?: string): {
  value: number | undefined;
  unit: string;
};
/** Measure: `{ value: number, unit: string }` — weight, dimension, dosage. amount + unit side by side (the money shape, unit-aware). */
declare function MeasureFieldBase(props: CompositeProps & {
  /** Units offered in the unit select; the first is the empty value's unit. */
  units: SelectOption[];
  /**
   * Placeholder of the amount input.
   * @default "0"
   */
  placeholder?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The empty phone value. */
declare function emptyPhone(country?: string): {
  country: string;
  number: string;
};
/** A phone number mask: one for every dial code, or one per dial code (a code without one types unformatted). */
export type PhoneMask = Mask | Readonly<Record<string, Mask>>;
/**
 * Phone: `{ country: string, number: string }`. Country dial-code + number.
 * RTL (H22): the selector sits at the inline START (right in Arabic/Hebrew),
 * the number input is left-to-right (`type="tel"` is bidi-isolated).
 *
 * `mask` (opt-in) formats the number as it is typed, through the
 * primitives' `useMask`: one mask (`"(999) 999-9999"`) or one per dial code
 * (`{ "+1": "(999) 999-9999", "+44": "9999 999999" }`). The stored number is
 * then the raw digits, and the placeholder shows the pattern. Without `mask`
 * the number is typed and stored as it is (the default).
 */
declare function PhoneFieldBase(props: CompositeProps & {
  /** Dial codes offered in the country select; the first is the empty value's code. Without it: +1, +44, +91 and +49. */
  dialCodes?: SelectOption[];
  /** Formats the number as it is typed: one mask, or one per dial code; the stored number is then the raw digits. */
  mask?: PhoneMask;
}): import("react/jsx-runtime").JSX.Element | null;
type AddrKey = "line1" | "line2" | "city" | "state" | "postalCode";
/**
 * Address composite: `{ line1, line2, city, state, postalCode, country }`.
 * Field order/labels/widths follow the `locale` (I4) — US default, plus GB/DE/JP.
 * The canonical value shape is identical across locales.
 */
declare function AddressFieldBase(props: CompositeProps & {
  /** Address layout to use (`"US"`, `"GB"`, `"DE"`, `"JP"`); without it the layout follows the chosen country, else US. */
  locale?: string;
  /** Countries offered in the country select; without it a short list named in the form's locale. */
  countries?: SelectOption[];
  /** Autofill section that prefixes every token (`"shipping"` or `"billing"`). */
  section?: AddressSection;
}): import("react/jsx-runtime").JSX.Element | null;
/** The empty address: every canonical key present (whatever the locale shows), `country` from the locale. */
declare function emptyAddress(locale?: string): Record<AddrKey | "country", string>;
/** An amount + currency composite (`{ amount, currency }`); `MoneyField.empty(currency)` builds its empty value. */
export declare const MoneyField: typeof MoneyFieldBase & {
  empty: typeof emptyMoney;
};
/** A value + unit composite (`{ value, unit }`) for weights, sizes or doses; `MeasureField.empty(unit)` builds its empty value. */
export declare const MeasureField: typeof MeasureFieldBase & {
  empty: typeof emptyMeasure;
};
/** A dial code + number composite (`{ country, number }`) with an optional input mask; `PhoneField.empty(code)` builds its empty value. */
export declare const PhoneField: typeof PhoneFieldBase & {
  empty: typeof emptyPhone;
};
/** A postal address composite whose layout follows the locale or chosen country; `AddressField.empty(locale)` builds its empty value. */
export declare const AddressField: typeof AddressFieldBase & {
  empty: typeof emptyAddress;
};
//#endregion
export {};