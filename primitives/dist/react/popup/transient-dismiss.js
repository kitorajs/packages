"use client";
import { attachTransientPopup } from "../../dom/transient-popups.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { useDismissLayer } from "../dismiss-layer.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useRef } from "react";
//#region src/react/popup/transient-dismiss.ts
function useTransientDismiss(root, options = {}) {
	const latest = useRef({
		root,
		options
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			root,
			options
		};
	});
	const doc = root.popupElement?.ownerDocument;
	const layer = useDismissLayer({
		open: root.open,
		passive: true,
		document: doc,
		elements: () => latest.current.root.regions()
	});
	const active = root.open && options.enabled !== false;
	useIsoLayoutEffect(() => {
		if (!active) return void 0;
		return attachTransientPopup({
			document: doc,
			regions: () => latest.current.root.regions(),
			onEscape: (event) => {
				const details = createChangeEventDetails("escape-key", event);
				latest.current.root.setOpen(false, details);
				if (details.isCanceled) return false;
				latest.current.options.onDismissed?.("escape-key");
				return !details.isPropagationAllowed;
			},
			onOutsidePress: (event) => {
				const details = createChangeEventDetails("outside-press", event);
				latest.current.root.setOpen(false, details);
				if (!details.isCanceled) latest.current.options.onDismissed?.("outside-press");
			}
		});
	}, [active, doc]);
	return layer;
}
//#endregion
export { useTransientDismiss };
