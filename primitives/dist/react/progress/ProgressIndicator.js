"use client";
import { progressIndicatorPercent } from "../../core/progress.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { progressStateAttributesMapping, useProgressRootContext } from "./ProgressRootContext.js";
//#region src/react/progress/ProgressIndicator.tsx
/** Visualizes the completion status of the task: its width is the value's percentage. Renders a `<div>`. */
function ProgressIndicator(componentProps) {
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { max, min, value, state } = useProgressRootContext();
	const percentage = progressIndicatorPercent(value, min, max);
	const sizing = percentage == null ? {} : {
		insetInlineStart: 0,
		height: "inherit",
		width: `${percentage}%`
	};
	return useRenderElement("div", componentProps, {
		state,
		ref,
		props: [{ style: sizing }, elementProps],
		stateAttributesMapping: progressStateAttributesMapping
	});
}
if (process.env.NODE_ENV !== "production") ProgressIndicator.displayName = "ProgressIndicator";
//#endregion
export { ProgressIndicator };
