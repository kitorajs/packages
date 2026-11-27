"use client";
import { useControllableState } from "../../react/controllable.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Loader2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
//#region src/ui/settings/confirm.tsx
/** A two-step inline confirm for destructive settings actions: the trigger turns into a question with Confirm and Cancel; Escape cancels. */
function InlineConfirm({ children, question, confirmLabel = "Confirm", onConfirm, pending, disabled, variant = "outline", className, asking: askingProp, defaultAsking = false, onAskingChange }) {
	const [asking, setAsking] = useControllableState({
		value: askingProp,
		defaultValue: defaultAsking,
		onChange: onAskingChange
	});
	if (!asking && !pending) return /* @__PURE__ */ jsx(Button, {
		type: "button",
		size: "sm",
		variant,
		disabled,
		className,
		onClick: () => setAsking(true),
		children
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "inline-confirm",
		role: "group",
		"aria-label": "Confirm",
		className: cn("flex items-center gap-1.5", className),
		onKeyDown: (e) => {
			if (e.key === "Escape") setAsking(false);
		},
		children: [
			question ? /* @__PURE__ */ jsx("span", {
				className: "text-[12px] text-muted-foreground",
				children: question
			}) : null,
			/* @__PURE__ */ jsxs(Button, {
				type: "button",
				size: "sm",
				variant: "destructive",
				autoFocus: true,
				disabled: pending,
				onClick: async () => {
					await onConfirm();
					setAsking(false);
				},
				children: [pending ? /* @__PURE__ */ jsx(Loader2, {
					className: "animate-spin",
					"aria-hidden": true
				}) : null, confirmLabel]
			}),
			/* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				variant: "ghost",
				disabled: pending,
				onClick: () => setAsking(false),
				children: "Cancel"
			})
		]
	});
}
//#endregion
export { InlineConfirm };
