import * as React from "react";
//#region src/shimmer.d.ts
/** The elements a Shimmer can render as. */
export type ShimmerElement = "span" | "div" | "p" | "strong" | "em" | "h2" | "h3" | "h4" | "h5" | "h6" | "label";
export interface ShimmerProps extends React.HTMLAttributes<HTMLElement> {
  /** The element to render. @default "span" */
  as?: ShimmerElement;
  /** Sweep while true; plain text (no colour or animation of its own) while false. @default true */
  active?: boolean;
}
/** Text that shimmers while `active` (a running step's title, "Thinking…"); plain text otherwise. */
declare function Shimmer({ as: Tag, active, className, ...props }: ShimmerProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Shimmer };