import { Invoice } from "../core/order.js";
import "../core/index.js";
import { PartClassNames } from "./shared.js";
import { ReactNode } from "react";
//#region src/ui/invoice.d.ts
type InvoicePart = "root" | "header" | "parties" | "table" | "totals" | "footer";
/** A printable invoice: seller and bill-to blocks, number and dates, the line table and totals, with a paid or due stamp. */
export declare function InvoiceView({ invoice, className, classNames, actions, footer, logo }: {
  /** The invoice to show. */
  readonly invoice: Invoice;
  /** Extra classes on the invoice. */
  readonly className?: string;
  /** Extra classes per part: `root`, `header`, `parties`, `table`, `totals` and `footer`. */
  readonly classNames?: PartClassNames<InvoicePart>;
  /** The host's Download, Print or Pay buttons; hidden when printing. */
  readonly actions?: ReactNode;
  /** Text at the bottom, such as payment terms. */
  readonly footer?: ReactNode;
  /** The seller's logo, before their name. */
  readonly logo?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};