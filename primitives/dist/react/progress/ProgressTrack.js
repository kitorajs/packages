"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { progressStateAttributesMapping, useProgressRootContext } from "./ProgressRootContext.js";
//#region src/react/progress/ProgressTrack.tsx
/** Contains the progress bar indicator. Renders a `<div>`. */
function ProgressTrack(componentProps) {
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { state } = useProgressRootContext();
	return useRenderElement("div", componentProps, {
		state,
		ref,
		props: elementProps,
		stateAttributesMapping: progressStateAttributesMapping
	});
}
if (process.env.NODE_ENV !== "production") ProgressTrack.displayName = "ProgressTrack";
//#endregion
export { ProgressTrack };
