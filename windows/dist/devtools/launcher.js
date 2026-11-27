"use client";
import { Suspense, lazy, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/devtools/launcher.tsx
const Panel = /* @__PURE__ */ lazy(() => import("./panel.js"));
const TOGGLE = {
	font: "500 11px/1 ui-monospace, SFMono-Regular, Menlo, monospace",
	height: 24,
	padding: "0 8px",
	borderRadius: 6,
	border: "1px solid rgb(127 127 127 / 0.4)",
	background: "transparent",
	color: "inherit",
	cursor: "pointer"
};
/** Renders inside a `WindowsProvider`; shows that provider's desktop. */
function WindowsDevtools({ defaultOpen = false, className }) {
	const [open, setOpen] = useState(defaultOpen);
	return /* @__PURE__ */ jsxs("div", {
		className,
		"data-windows-devtools": "",
		children: [/* @__PURE__ */ jsx("button", {
			type: "button",
			style: TOGGLE,
			"aria-expanded": open,
			onClick: () => setOpen((o) => !o),
			children: open ? "Hide window devtools" : "Window devtools"
		}), open ? /* @__PURE__ */ jsx(Suspense, {
			fallback: null,
			children: /* @__PURE__ */ jsx(Panel, {})
		}) : null]
	});
}
//#endregion
export { WindowsDevtools };
