import { OverlayFooter } from "../parts.js";
import { PresetOverlay, StandardLayout } from "../preset.js";
import { InlineHeader } from "./inline-surface.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/specials/side-panel.tsx
/** How a side panel shares the screen: `push` narrows the page beside it, `overlay` slides over the page. */
const SIDE_PANEL_MODES = ["push", "overlay"];
/** A panel beside the page content (inspector, details, chat) that pushes the page aside or slides over it, optionally resizable. */
function SidePanel({ mode = "push", side, width, resizable, persistWidthKey, modal, title, description, footer, closeButton, headerActions, bodyClassName, children, ...preset }) {
	const presentation = {
		side,
		width,
		resizable,
		persistWidthKey
	};
	if (mode === "overlay") return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		kind: "panel",
		modal: modal ?? false,
		surface: "sheet",
		presentation,
		content: /* @__PURE__ */ jsx(StandardLayout, {
			title,
			description,
			footer,
			closeButton,
			headerActions,
			bodyClassName,
			children
		})
	});
	return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		kind: "panel",
		modal: false,
		surface: "inline",
		presentation,
		content: /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsx(InlineHeader, {
				title,
				description,
				closeButton,
				actions: headerActions
			}),
			/* @__PURE__ */ jsx(InlineBody, {
				className: bodyClassName,
				children
			}),
			footer ? /* @__PURE__ */ jsx(OverlayFooter, {
				className: "rounded-none",
				children: footer
			}) : null
		] })
	});
}
/** `OverlayBody` is a Base UI Drawer part (it needs the Drawer root); the inline surface has none, so its body is a plain scroller. */
function InlineBody({ className, children }) {
	return /* @__PURE__ */ jsx("div", {
		"data-overlay-body": "",
		className: cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2.5", className),
		children
	});
}
//#endregion
export { SIDE_PANEL_MODES, SidePanel };
