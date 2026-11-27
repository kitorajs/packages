"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useRegisteredLabelId } from "../field/labelable.js";
import { useMeterRootContext } from "./MeterRootContext.js";
//#region src/react/meter/MeterLabel.tsx
/** An accessible label for the meter: the root's `aria-labelledby` points at it. Renders a `<span>`. */
function MeterLabel(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const { setLabelId } = useMeterRootContext();
	const id = useRegisteredLabelId(idProp, setLabelId);
	return useRenderElement("span", componentProps, {
		ref,
		props: [{
			id,
			role: "presentation"
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") MeterLabel.displayName = "MeterLabel";
//#endregion
export { MeterLabel };
