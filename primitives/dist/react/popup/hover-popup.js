"use client";
import { isNodeLike } from "../../dom/node-type.js";
import { createFocusIntent } from "../../dom/focus-intent.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useHoverBinding } from "./hover.js";
import { useTransientDismiss } from "./transient-dismiss.js";
import { useMemo, useRef } from "react";
//#region src/react/popup/hover-popup.ts
function useHoverPopupInteractions(root, focusDelay) {
	const hover = useHoverBinding(root);
	const latest = useRef(root);
	const delay = useRef(focusDelay);
	useIsoLayoutEffect(() => {
		latest.current = root;
		delay.current = focusDelay;
	});
	const focus = useRef(null);
	if (focus.current === null) focus.current = createFocusIntent({
		isOpen: () => latest.current.open,
		delay: () => delay.current(),
		open: (event, trigger) => {
			if (latest.current.open && latest.current.triggerElement === trigger) return;
			latest.current.setOpen(true, createChangeEventDetails("trigger-focus", event, trigger));
		},
		close: (event, trigger) => {
			if (!latest.current.open) return;
			if (latest.current.triggerElement !== null && latest.current.triggerElement !== trigger) return;
			latest.current.setOpen(false, createChangeEventDetails("trigger-focus", event, trigger));
		},
		floating: () => latest.current.popupElement,
		isOtherTrigger: (node) => isNodeLike(node) && latest.current.triggers.some((trigger) => trigger.contains(node))
	});
	const intent = focus.current;
	const layer = useTransientDismiss(root, { onDismissed: (reason) => {
		const trigger = latest.current.triggerElement;
		if (reason === "escape-key" && trigger) intent.block(trigger);
	} });
	useIsoLayoutEffect(() => () => intent.dispose(), [intent]);
	return useMemo(() => ({
		hover,
		focus: intent,
		layer
	}), [
		hover,
		intent,
		layer
	]);
}
//#endregion
export { useHoverPopupInteractions };
