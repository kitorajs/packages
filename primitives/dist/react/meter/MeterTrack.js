"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
//#region src/react/meter/MeterTrack.tsx
/** Contains the meter indicator and represents the entire range of the meter. Renders a `<div>`. */
function MeterTrack(componentProps) {
	const { ref, ...rest } = componentProps;
	return useRenderElement("div", componentProps, {
		ref,
		props: omitRenderProps(rest)
	});
}
if (process.env.NODE_ENV !== "production") MeterTrack.displayName = "MeterTrack";
//#endregion
export { MeterTrack };
