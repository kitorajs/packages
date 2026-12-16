import * as React from "react";
//#region src/truncate-reveal.d.ts
/** The "show all" button and its bubble with the whole text. */
export default function TruncatedTextReveal({ label, side, align, className, children }: {
  /** The button's accessible name (and the bubble's). */
  readonly label: string;
  /** The bubble's side. */
  readonly side: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  /** The bubble's alignment along that side. */
  readonly align: "start" | "center" | "end";
  /** Classes on the bubble. */
  readonly className?: string;
  /** The whole text. */
  readonly children: React.ReactNode;
}): React.ReactElement;
//#endregion