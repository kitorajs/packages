"use client";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Tooltip, TooltipContent, TooltipTrigger } from "@kitora/ui/tooltip";
import { useUIDefaults } from "@kitora/ui/defaults";
//#region src/ui/hint.tsx
/** Kitora's tooltip naming an icon-only grid control on hover and keyboard focus, in place of a browser `title`. */
function DataGridHint({ label, children, side = "top", className, announce = false }) {
	const name = useUIDefaults("iconButton").name;
	if (!announce && (name === "label" || name === "none")) return children;
	if (!announce && name === "title") return typeof label === "string" ? React.cloneElement(children, { title: label }) : children;
	return /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TooltipTrigger, { render: children }), /* @__PURE__ */ jsx(TooltipContent, {
		side,
		"aria-hidden": announce ? void 0 : "true",
		"data-slot": "datagrid-hint",
		className: cn(className),
		children: label
	})] });
}
//#endregion
export { DataGridHint };
