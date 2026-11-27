"use client";
import { createHoverTargets } from "../../dom/hover-intent.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useEffect, useRef } from "react";
//#region src/react/popup/hover.ts
const DEFAULT_HOVER_CONFIG = {
	restMs: 0,
	openDelay: 0,
	closeDelay: 0,
	safePolygon: true
};
/**
* `hasOpenChild`: a popup nested in this one is open (the safe polygon never closes this one under it). `committed`: the user committed to the
* popup after a hover opened it (pressed inside it, opened a submenu), so leaving it no longer closes it, as a click-opened popup stays.
*/
function useHoverBinding(root, hasOpenChild, committed) {
	const latest = useRef(root);
	const config = useRef({ ...DEFAULT_HOVER_CONFIG });
	const binding = useRef(null);
	useIsoLayoutEffect(() => {
		latest.current = root;
	});
	if (binding.current === null) binding.current = {
		targets: createHoverTargets({
			restMs: () => config.current.restMs,
			openDelay: () => config.current.openDelay,
			closeDelay: () => config.current.closeDelay,
			isOpen: () => latest.current.open,
			isClosing: () => latest.current.transitionStatus === "ending",
			floating: () => latest.current.popupElement,
			side: () => latest.current.sideRef.current,
			safePolygon: () => config.current.safePolygon,
			openedByPress: () => latest.current.open && (latest.current.openReason === "trigger-press" || latest.current.openReason === "list-navigation" || (committed?.() ?? false)),
			hasOpenChild,
			isOtherTrigger: (trigger) => latest.current.triggerElement !== null && latest.current.triggerElement !== trigger,
			open: (event, trigger) => {
				if (latest.current.open && (trigger === void 0 || latest.current.triggerElement === trigger)) return;
				latest.current.setOpen(true, createChangeEventDetails("trigger-hover", event, trigger));
			},
			close: (event, trigger) => {
				if (!latest.current.open) return;
				if (trigger !== void 0 && latest.current.triggerElement !== null && latest.current.triggerElement !== trigger) return;
				latest.current.setOpen(false, createChangeEventDetails("trigger-hover", event, trigger));
			}
		}),
		config
	};
	const { targets } = binding.current;
	useIsoLayoutEffect(() => {
		targets.openChanged(root.open, root.openReason === "trigger-hover");
	}, [
		targets,
		root.open,
		root.openReason
	]);
	useEffect(() => () => targets.dispose(), [targets]);
	return binding.current;
}
/** Attach the trigger half to `element` while `enabled` (and while there is a binding: a detached trigger has none before its Root mounts). */
function useTriggerHover(binding, element, enabled) {
	useIsoLayoutEffect(() => {
		if (!binding || !enabled || !element) return void 0;
		return binding.targets.attachTrigger(element);
	}, [
		binding,
		element,
		enabled
	]);
}
/** Attach the popup half to `element` while `enabled`. */
function usePopupHover(binding, element, enabled) {
	useIsoLayoutEffect(() => {
		if (!enabled || !element) return void 0;
		return binding.targets.attachPopup(element);
	}, [
		binding,
		element,
		enabled
	]);
}
//#endregion
export { DEFAULT_HOVER_CONFIG, useHoverBinding, usePopupHover, useTriggerHover };
