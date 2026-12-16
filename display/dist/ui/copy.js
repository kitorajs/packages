"use client";
import { useCopy } from "../react/copy.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Check, Copy } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
//#region src/ui/copy.tsx
/** An icon button that copies a value through the clipboard adapter, shows a check (or a failure) briefly and announces the result. */
function CopyButton({ value, label = "Copy", className, showText = false, renderIcon, clipboard, onCopy, disabled = false, display, onClick, ...rest }) {
	const { state, copy } = useCopy({
		clipboard,
		onCopy
	});
	const text = state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : label;
	const button = /* @__PURE__ */ jsxs(Button, {
		type: "button",
		...rest,
		variant: "ghost",
		size: "xs",
		"aria-label": text,
		"data-copy-state": state,
		disabled,
		onClick: (event) => {
			onClick?.(event);
			if (!event.defaultPrevented) copy(typeof value === "function" ? value() : value);
		},
		className: cn("shrink-0 px-1.5 text-[12px] text-muted-foreground", state === "copied" && "text-emerald-700 dark:text-emerald-400", state === "failed" && "text-destructive", className),
		children: [
			renderIcon ? renderIcon(state) : state === "copied" ? /* @__PURE__ */ jsx(Check, {
				className: "size-3.5",
				"aria-hidden": true
			}) : /* @__PURE__ */ jsx(Copy, {
				className: "size-3.5",
				"aria-hidden": true
			}),
			showText ? /* @__PURE__ */ jsx("span", { children: text }) : null,
			/* @__PURE__ */ jsx("span", {
				className: "sr-only",
				"aria-live": "polite",
				children: state === "idle" ? "" : text
			})
		]
	});
	return showText ? button : /* @__PURE__ */ jsx(IconName, {
		label: text,
		display,
		children: button
	});
}
//#endregion
export { CopyButton };
