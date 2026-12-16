import { AnchoredTooltip } from "./tooltip.js";
import * as React from "react";
//#region src/icon-name-tooltip.ts
/** The label in Kitora's tooltip, against `anchor`. */
function IconNameTooltip({ anchor, label, side, align, className }) {
	return React.createElement(AnchoredTooltip, {
		anchor,
		open: true,
		side,
		align,
		className
	}, label);
}
//#endregion
export { IconNameTooltip as default };
