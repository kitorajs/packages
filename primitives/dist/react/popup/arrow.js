"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { anchoredStateMapping } from "./mappings.js";
import { usePositionerContext } from "./positioner.js";
import "react";
//#region src/react/popup/arrow.tsx
function useArrow(part, root, props) {
	const { ref, ...rest } = props;
	const positioner = usePositionerContext(part);
	const state = {
		open: root.open,
		side: positioner.side,
		align: positioner.align,
		uncentered: positioner.arrowUncentered
	};
	return useRenderElement("div", props, {
		state,
		ref: [ref, positioner.setArrow],
		props: [{
			style: positioner.arrowStyle,
			"aria-hidden": true
		}, omitRenderProps(rest)],
		stateAttributesMapping: anchoredStateMapping
	});
}
//#endregion
export { useArrow };
