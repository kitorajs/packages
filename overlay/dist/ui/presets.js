"use client";
import { PresetOverlay, standardContent } from "./preset.js";
import { useResolvedSurface } from "./responsive.js";
import { jsx } from "react/jsx-runtime";
//#region src/ui/presets.tsx
/** A centred dialog. Results flow through `onResult` / `useOverlay<R>().resolve` from the body. */
function Modal({ size, scroll, fullscreenBelow, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }) {
	const surface = useResolvedSurface(fullscreenBelow ? {
		base: "fullscreen",
		[fullscreenBelow]: "center"
	} : "center");
	return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		kind: "dialog",
		surface,
		presentation: {
			size,
			scroll
		},
		content: standardContent({
			title,
			description,
			footer,
			closeButton,
			headerActions,
			bodyClassName,
			children
		}, preset.handle)
	});
}
/** An edge sheet that swipes toward its edge to dismiss. */
function Sheet({ side, width, resizable, persistWidthKey, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }) {
	return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		kind: "dialog",
		surface: "sheet",
		presentation: {
			side,
			width,
			resizable,
			persistWidthKey
		},
		content: standardContent({
			title,
			description,
			footer,
			closeButton,
			headerActions,
			bodyClassName,
			children
		}, preset.handle)
	});
}
/** A bottom sheet with swipe-down dismiss, optional snap points and background indent. */
function BottomSheet({ snapPoints, defaultSnapPoint, snapPoint, onSnapPointChange, indent, dragHandle, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }) {
	return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		kind: "dialog",
		surface: "bottom-sheet",
		presentation: {
			snapPoints,
			defaultSnapPoint,
			snapPoint,
			onSnapPointChange,
			indent,
			handle: dragHandle
		},
		content: standardContent({
			title,
			description,
			footer,
			closeButton,
			headerActions,
			bodyClassName,
			children
		}, preset.handle)
	});
}
/**
* One declaration, a surface per breakpoint. The resolved surface is a PROP of
* the one Drawer root, so crossing a breakpoint while open keeps the body
* mounted (its state, focus and typed input survive). Every surface's options
* may be given at once; each applies only while its surface is active.
*/
function ResponsiveOverlay({ surface: spec, ssrSurface, size, scroll, side, width, resizable, persistWidthKey, snapPoints, defaultSnapPoint, snapPoint, onSnapPointChange, indent, dragHandle, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }) {
	const surface = useResolvedSurface(spec, ssrSurface);
	return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		kind: "dialog",
		surface,
		presentation: {
			size,
			scroll,
			side,
			width,
			resizable,
			persistWidthKey,
			snapPoints,
			defaultSnapPoint,
			snapPoint,
			onSnapPointChange,
			indent,
			handle: dragHandle
		},
		content: standardContent({
			title,
			description,
			footer,
			closeButton,
			headerActions,
			bodyClassName,
			children
		}, preset.handle)
	});
}
//#endregion
export { BottomSheet, Modal, ResponsiveOverlay, Sheet };
