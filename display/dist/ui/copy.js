"use client";
import { useCopy } from "../react/copy.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Check, Copy } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
//#region src/ui/copy.tsx
/** An icon button that copies a value through the clipboard adapter, shows a check (or a failure) briefly and announces the result. */
function CopyButton({ value, label = "Copy", className, showText = false, renderIcon, clipboard, onCopy, disabled = false, onClick, ...rest }) {
	const { state, copy } = useCopy({
		clipboard,
		onCopy
	});
	const text = state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : label;
	return /* @__PURE__ */ jsxs(Button, {
		type: "button",
		...rest,
		variant: "ghost",
		size: "xs",
		"aria-label": text,
		title: text,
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
}
//#endregion
export { CopyButton };
