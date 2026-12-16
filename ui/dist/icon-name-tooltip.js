import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip.js";
import * as React from "react";
//#region src/icon-name-tooltip.ts
/** The control as the tooltip's trigger, with `label` in the popup. */
function IconNameTooltip({ trigger, label, side }) {
	return React.createElement(Tooltip, null, React.createElement(TooltipTrigger, { render: trigger }), React.createElement(TooltipContent, { side }, label));
}
//#endregion
export { IconNameTooltip as default };
