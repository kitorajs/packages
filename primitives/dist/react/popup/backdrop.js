"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping } from "../transition-status.js";
import { popupStateMapping } from "../state-mappings.js";
//#region src/react/popup/backdrop.tsx
const backdropMapping = {
	...popupStateMapping,
	...transitionStatusMapping
};
/** The shared body of the `Backdrop` parts; `extraRef` receives the element too (the context menu's, to answer a right-click on it). */
function usePopupBackdrop(root, componentProps, extraRef) {
	const { ref, ...rest } = componentProps;
	const state = {
		open: root.open,
		transitionStatus: root.transitionStatus
	};
	return useRenderElement("div", componentProps, {
		state,
		ref: [ref, extraRef],
		stateAttributesMapping: backdropMapping,
		props: [{
			role: "presentation",
			hidden: !root.mounted,
			style: {
				pointerEvents: root.openReason === "trigger-hover" ? "none" : void 0,
				userSelect: "none",
				WebkitUserSelect: "none"
			}
		}, omitRenderProps(rest)]
	});
}
//#endregion
export { usePopupBackdrop };
