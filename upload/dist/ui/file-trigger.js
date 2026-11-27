"use client";
import { useFilePicker } from "../react/use-file-picker.js";
import { cloneElement, isValidElement } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
//#region src/ui/file-trigger.tsx
/** A file-picking button: the child opens the OS file dialog, every pick reaches `onSelect` split by the rules. */
function FileTrigger({ children, className, name, ...options }) {
	const picker = useFilePicker({
		...options,
		name,
		keep: name !== void 0
	});
	const child = isValidElement(children) ? children : /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "outline",
		disabled: options.disabled,
		children: "Choose file"
	});
	const own = child.props.onClick;
	const trigger = cloneElement(child, { onClick: (event) => {
		own?.(event);
		if (!event.defaultPrevented) picker.open();
	} });
	return /* @__PURE__ */ jsxs("span", {
		"data-slot": "file-trigger",
		className: cn("contents", className),
		children: [trigger, /* @__PURE__ */ jsx("input", {
			...picker.getInputProps(),
			ref: picker.inputRef
		})]
	});
}
//#endregion
export { FileTrigger };
