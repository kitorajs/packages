import * as React from "react";
//#region src/icon-name-tooltip.d.ts
/** The control as the tooltip's trigger, with `label` in the popup. */
export default function IconNameTooltip({ trigger, label, side }: {
  readonly trigger: React.ReactElement;
  readonly label: React.ReactNode;
  readonly side: "top" | "bottom" | "left" | "right";
}): React.ReactElement;
//#endregion