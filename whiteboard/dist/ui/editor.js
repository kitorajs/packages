"use client";
import { WhiteboardRoot } from "../react/context.js";
import { WhiteboardCanvas, WhiteboardGrid, WhiteboardMarquee, WhiteboardSelection, WhiteboardShapes, WhiteboardTextEditor } from "../react/canvas.js";
import { WhiteboardMenu, WhiteboardStylePanel, WhiteboardToolbar, WhiteboardZoomControls } from "./board-controls.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/editor.tsx
/**
* Dark mode for a board drawn in light colours: invert lightness and turn hues back, the way
* Excalidraw does, so saved files and exports stay light while the screen follows the theme.
*/
const DARK_CANVAS_CLASS = "dark:[filter:invert(0.92)_hue-rotate(180deg)]";
/** The ready-made whiteboard: root, grid, canvas, tool bar, style panel, zoom controls and file menu, each part optional. */
function WhiteboardEditor({ toolbar = true, stylePanel = true, menu = true, zoomControls = true, grid = true, classNames = {}, overlay, onFileError, toolMeta, className, children, keymap, fitOnMount, ...root }) {
	const fit = fitOnMount ?? (!root.options?.camera && !root.store);
	return /* @__PURE__ */ jsxs(WhiteboardRoot, {
		keymap,
		fitOnMount: fit,
		className: cn("relative h-full w-full overflow-hidden bg-background text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset", className),
		...root,
		children: [
			grid ? /* @__PURE__ */ jsx(WhiteboardGrid, { className: classNames.grid }) : null,
			/* @__PURE__ */ jsxs(WhiteboardCanvas, {
				className: cn(DARK_CANVAS_CLASS, classNames.canvas),
				children: [
					/* @__PURE__ */ jsx(WhiteboardShapes, { className: classNames.shapes }),
					/* @__PURE__ */ jsx(WhiteboardSelection, { className: classNames.selection }),
					/* @__PURE__ */ jsx(WhiteboardMarquee, { className: classNames.marquee }),
					children
				]
			}),
			/* @__PURE__ */ jsx(WhiteboardTextEditor, { className: cn(DARK_CANVAS_CLASS, classNames.textEditor) }),
			toolbar ? /* @__PURE__ */ jsx("div", {
				className: "pointer-events-none absolute inset-x-0 top-2 flex justify-center px-14",
				children: /* @__PURE__ */ jsx(WhiteboardToolbar, {
					keymap,
					toolMeta,
					className: cn("pointer-events-auto max-w-full overflow-x-auto", classNames.toolbar)
				})
			}) : null,
			menu ? /* @__PURE__ */ jsx(WhiteboardMenu, {
				onError: onFileError,
				className: cn("absolute top-2 left-2", classNames.menu)
			}) : null,
			stylePanel ? /* @__PURE__ */ jsx(WhiteboardStylePanel, {
				keymap,
				className: cn("absolute top-14 left-2 max-h-[calc(100%-7rem)] overflow-y-auto", classNames.stylePanel)
			}) : null,
			zoomControls ? /* @__PURE__ */ jsx(WhiteboardZoomControls, {
				keymap,
				className: cn("absolute bottom-2 left-2", classNames.zoom)
			}) : null,
			overlay
		]
	});
}
//#endregion
export { DARK_CANVAS_CLASS, WhiteboardEditor };
