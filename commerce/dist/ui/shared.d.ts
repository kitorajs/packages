import { Money } from "../core/money.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/ui/shared.d.ts
/** `classNames` prop shape: one optional class string per named part. */
export type PartClassNames<P extends string> = { readonly [K in P]?: string; };
/** Formatted money, tabular. `negative` prefixes a minus (discounts). */
export declare function MoneyText({ value, negative, className }: {
  /** The amount to show. */
  readonly value: Money;
  /** Whether to prefix a minus, for a discount (only when the amount is above zero). */
  readonly negative?: boolean;
  /** Extra classes on the text. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** One choice in a `Segmented` control. */
export interface SegmentOption<V extends string | number> {
  /** The value `onChange` receives when this option is chosen. */
  readonly value: V;
  /** The option's text. */
  readonly label: ReactNode;
  /** A small chip after the label ("−20 %"). */
  readonly hint?: ReactNode;
}
/**
 * A compact segmented radiogroup: `@kitora/ui`'s SegmentedControl with radio semantics (the group is
 * `role="radiogroup"`, each item `role="radio"` with `aria-checked`, never `aria-pressed`). The primitive RadioGroup
 * moves focus with the arrow keys (looping), Home and End, and selection follows focus; a second click on the
 * checked option keeps it.
 */
export declare function Segmented<V extends string | number>({ options, value, onChange, label, className, size }: {
  /** The choices, in order. */
  readonly options: readonly SegmentOption<V>[];
  /** The chosen option's value. */
  readonly value: V;
  /** Called when another option is chosen, with its value. */
  readonly onChange: (value: V) => void;
  /** The group's accessible name. */
  readonly label: string;
  /** Extra classes on the group. */
  readonly className?: string;
  /**
   * The segment height: `"sm"` is 28px, `"xs"` 24px.
   * @default "sm"
   */
  readonly size?: "xs" | "sm";
}): import("react/jsx-runtime").JSX.Element;
/** A label + control row used by every small form in the kit. */
export declare function FieldRow({ label, htmlFor, error, children, className }: {
  /** The label text. */
  readonly label: ReactNode;
  /** The id of the control the label names. */
  readonly htmlFor: string;
  /** An error message under the control; nothing is shown when empty. */
  readonly error?: string | null;
  /** The control. */
  readonly children: ReactNode;
  /** Extra classes on the row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The compact input class every kit form uses (h-7, 13px). */
export declare const INPUT_CLASS = "h-7 rounded-md px-2 text-[13px] md:text-[13px]";
//#endregion