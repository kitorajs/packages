"use client";
import { ConfirmDialog } from "./confirm-dialog.js";
import { DataGridHint } from "../ui/hint.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
//#region src/actions/row-action-buttons.tsx
/**
* Inline icon-button strip for a row (left or right slot). Renders one
* compact icon per action; falls back to first letter when no icon set.
*
* Confirm-style actions open `<ConfirmDialog>` before firing.
*/
function RowActionButtons({ actions, className }) {
	const [confirming, setConfirming] = React.useState(null);
	if (actions.length === 0) return null;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
		role: "presentation",
		className: cn("inline-flex items-center gap-0.5", className),
		onClick: (e) => e.stopPropagation(),
		children: actions.map((action, i) => /* @__PURE__ */ jsx(RowActionIconButton, {
			action,
			onConfirm: (a) => setConfirming(a)
		}, `${action.label}-${i}`))
	}), confirming ? /* @__PURE__ */ jsx(ConfirmDialog, {
		open: true,
		onOpenChange: (o) => !o && setConfirming(null),
		title: confirming.confirm.title,
		message: confirming.confirm.message,
		confirmLabel: confirming.confirm.confirmLabel,
		destructive: confirming.confirm.destructive ?? confirming.destructive,
		onConfirm: async () => {
			await Promise.resolve(confirming.confirm.onConfirm());
			setConfirming(null);
		}
	}) : null] });
}
function RowActionIconButton({ action, onConfirm }) {
	const Icon = action.icon;
	const className = cn("text-muted-foreground hover:text-foreground", action.destructive && "hover:text-destructive");
	const child = Icon ? /* @__PURE__ */ jsx(Icon, {}) : /* @__PURE__ */ jsx("span", {
		className: "text-[10px] font-mono",
		children: action.label.charAt(0)
	});
	if ("url" in action) return /* @__PURE__ */ jsx(DataGridHint, {
		label: actionHint(action),
		children: /* @__PURE__ */ jsx(Button, {
			size: "icon-xs",
			variant: "ghost",
			className,
			"aria-label": actionHint(action),
			disabled: action.disabled,
			asChild: true,
			children: /* @__PURE__ */ jsx("a", {
				href: action.url,
				children: child
			})
		})
	});
	if ("confirm" in action) return /* @__PURE__ */ jsx(DataGridHint, {
		label: actionHint(action),
		children: /* @__PURE__ */ jsx(Button, {
			size: "icon-xs",
			variant: "ghost",
			className,
			"aria-label": actionHint(action),
			disabled: action.disabled,
			focusableWhenDisabled: true,
			onClick: (e) => {
				e.stopPropagation();
				onConfirm(action);
			},
			children: child
		})
	});
	return /* @__PURE__ */ jsx(DataGridHint, {
		label: actionHint(action),
		children: /* @__PURE__ */ jsx(Button, {
			size: "icon-xs",
			variant: "ghost",
			className,
			"aria-label": actionHint(action),
			disabled: action.disabled,
			focusableWhenDisabled: true,
			onClick: (e) => {
				e.stopPropagation();
				Promise.resolve(action.onAction());
			},
			children: child
		})
	});
}
/** An inline button's name and tooltip: its tooltip, else its description when that is text, else its label. */
function actionHint(action) {
	if (action.tooltip) return action.tooltip;
	if (typeof action.description === "string" && action.description) return action.description;
	return action.label;
}
//#endregion
export { RowActionButtons };
