import * as React from "react";
//#region src/icon-name-tooltip.d.ts
/** The label in Kitora's tooltip, against `anchor`. */
export default function IconNameTooltip({ anchor, label, side, align, className }: {
  readonly anchor: HTMLElement;
  readonly label: React.ReactNode;
  readonly side: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  readonly align?: "start" | "center" | "end";
  readonly className?: string;
}): React.ReactElement;
//#endregion