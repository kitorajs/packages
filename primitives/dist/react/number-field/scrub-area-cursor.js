"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useNumberFieldRootContext } from "./context.js";
import { numberFieldStateAttributes } from "./use-number-field.js";
import { isWebKit } from "./browser.js";
import { useNumberFieldScrubAreaContext } from "./scrub-context.js";
import * as React from "react";
import * as ReactDOM from "react-dom";
//#region src/react/number-field/scrub-area-cursor.tsx
/**
* A custom element to show instead of the native cursor while the scrub area is dragged. Renders a `<span>` in a portal on
* the document body, only while scrubbing with a mouse that holds the pointer lock. The lock may show the browser's own
* notice; it is not used in Safari, where that notice shifts the layout (the native cursor stays, and this part renders nothing).
*/
function NumberFieldScrubAreaCursor(componentProps) {
	const { ref, ...rest } = componentProps;
	const { state } = useNumberFieldRootContext();
	const { isScrubbing, isTouchInput, isPointerLockDenied, scrubAreaCursorRef } = useNumberFieldScrubAreaContext();
	const [domElement, setDomElement] = React.useState(null);
	const shouldRender = isScrubbing && !isWebKit() && !isTouchInput && !isPointerLockDenied;
	const element = useRenderElement("span", componentProps, {
		enabled: shouldRender,
		ref: [
			ref,
			scrubAreaCursorRef,
			setDomElement
		],
		state,
		props: [{
			role: "presentation",
			style: {
				position: "fixed",
				top: 0,
				left: 0,
				pointerEvents: "none"
			}
		}, omitRenderProps(rest)],
		stateAttributesMapping: numberFieldStateAttributes
	});
	return element && ReactDOM.createPortal(element, (domElement?.ownerDocument ?? document).body);
}
if (process.env.NODE_ENV !== "production") NumberFieldScrubAreaCursor.displayName = "NumberFieldScrubAreaCursor";
//#endregion
export { NumberFieldScrubAreaCursor };
