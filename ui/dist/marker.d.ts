import { useRender } from "@kitora/primitives/react";
import * as React from "react";
//#region src/marker.d.ts
/** The marker looks. */
export declare const MARKER_VARIANTS: readonly ["default", "border", "separator"];
/** One of `MARKER_VARIANTS`. */
export type MarkerVariant = (typeof MARKER_VARIANTS)[number];
type MarkerProps = useRender.ComponentProps<"div"> & {
  /** `default` (an inline row), `border` (a boxed row) or `separator` (a centred label between rules). @default "default" */
  variant?: MarkerVariant;
  /** A separator's accessible name; defaults to its children when they are a plain string. */
  label?: string;
  /** A separator only: pin the label to the top of the scroller while its section is on screen. @default false */
  sticky?: boolean;
};
/** A non-message line: a day separator, "New messages", "Conversation compacted". */
declare function Marker({ variant, label, sticky, className, render, children, ...props }: MarkerProps): import("react/jsx-runtime").JSX.Element;
/** The marker's icon; decorative (`aria-hidden`), so the text must say it all. */
declare function MarkerIcon({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** The marker's text; in a separator, the label pill between the rules. */
declare function MarkerContent({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Marker, MarkerContent, MarkerIcon, type MarkerProps };