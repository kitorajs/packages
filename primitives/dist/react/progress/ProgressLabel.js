"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useRegisteredLabelId } from "../field/labelable.js";
import { progressStateAttributesMapping, useProgressRootContext } from "./ProgressRootContext.js";
//#region src/react/progress/ProgressLabel.tsx
/** An accessible label for the progress bar: the root's `aria-labelledby` points at it. Renders a `<span>`. */
function ProgressLabel(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { setLabelId, state } = useProgressRootContext();
	const id = useRegisteredLabelId(idProp, setLabelId);
	return useRenderElement("span", componentProps, {
		state,
		ref,
		props: [{
			id,
			role: "presentation"
		}, elementProps],
		stateAttributesMapping: progressStateAttributesMapping
	});
}
if (process.env.NODE_ENV !== "production") ProgressLabel.displayName = "ProgressLabel";
//#endregion
export { ProgressLabel };
