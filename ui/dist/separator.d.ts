import { Separator as Separator$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/separator.d.ts
type SeparatorVariant = "solid" | "dashed" | "dotted";
type SeparatorProps = Separator$1.Props & {
  /** Line style. @default "solid" */
  variant?: SeparatorVariant;
  /** Text in the rule ("or", a date); children work too. A horizontal rule only. */
  label?: React.ReactNode;
  /** Where the label sits along the rule, in reading order. @default "center" */
  labelPosition?: "start" | "center" | "end";
};
/** A rule between groups: `Separator` from @kitora/primitives as a 1px line, optionally dashed or dotted, or with a `label` in it ("or"). */
declare function Separator({ className, orientation, variant, label, labelPosition, children, ...props }: SeparatorProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Separator, type SeparatorProps };