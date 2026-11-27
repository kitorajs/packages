"use client";
import { valueToPercent } from "../../core/progress.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useMeterRootContext } from "./MeterRootContext.js";
//#region src/react/meter/MeterIndicator.tsx
/** Visualizes the position of the value along the range: its width is the value's percentage. Renders a `<div>`. */
function MeterIndicator(componentProps) {
	const { ref, ...rest } = componentProps;
	const { max, min, value } = useMeterRootContext();
	const width = `${valueToPercent(value, min, max)}%`;
	return useRenderElement("div", componentProps, {
		ref,
		props: [{ style: {
			insetInlineStart: 0,
			height: "inherit",
			width
		} }, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") MeterIndicator.displayName = "MeterIndicator";
//#endregion
export { MeterIndicator };
