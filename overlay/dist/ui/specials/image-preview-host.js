"use client";
import { morphOpen } from "./morph.js";
import { useCallback, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ImagePreviewProvider } from "@kitora/ui/image";
//#region src/ui/specials/image-preview-host.tsx
/** Fills ui's `ImagePreviewProvider` with `lightbox`; must sit under an overlay runtime (`OverlayProvider`). */
function ImagePreviewHost({ lightbox: Lightbox, onPreview, children }) {
	const [state, setState] = useState(null);
	const open = useCallback((items, index, trigger) => {
		onPreview?.();
		morphOpen(trigger.querySelector("img") ?? trigger, () => setState({
			items,
			index,
			open: true
		}));
	}, [onPreview]);
	const group = (state?.items.length ?? 0) > 1;
	return /* @__PURE__ */ jsxs(ImagePreviewProvider, {
		open,
		children: [children, state && Lightbox ? /* @__PURE__ */ jsx(Lightbox, {
			items: state.items,
			index: state.index,
			onIndexChange: (index) => setState((current) => current && {
				...current,
				index
			}),
			open: state.open,
			onOpenChange: (next) => setState((current) => current && {
				...current,
				open: next
			}),
			loop: group,
			thumbnails: group,
			title: state.items[state.index]?.alt
		}) : null]
	});
}
//#endregion
export { ImagePreviewHost };
