"use client";
import { ConfirmDialog } from "./confirm-dialog.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { MoreHorizontal, MoreVertical } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuItemDescription, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
//#region src/actions/row-actions-menu.tsx
/**
* Ellipsis dropdown menu for a row. Confirm-style actions automatically
* open `<ConfirmDialog>` before firing.
*/
function RowActionsMenu({ actions, align = "end", iconOrientation = "horizontal", className, ariaLabel = "Row actions" }) {
	const [confirming, setConfirming] = React.useState(null);
	if (actions.length === 0) return null;
	const Icon = iconOrientation === "vertical" ? MoreVertical : MoreHorizontal;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size: "icon-xs",
			className: cn("text-muted-foreground hover:text-foreground", className),
			"aria-label": ariaLabel,
			onClick: (e) => e.stopPropagation(),
			children: /* @__PURE__ */ jsx(Icon, {})
		})
	}), /* @__PURE__ */ jsx(DropdownMenuContent, {
		align,
		className: "min-w-32 p-0.5",
		onClick: (e) => e.stopPropagation(),
		children: actions.map((action, i) => /* @__PURE__ */ jsx(ActionRow, {
			action,
			onConfirm: (a) => setConfirming(a)
		}, `${action.label}-${i}`))
	})] }), confirming ? /* @__PURE__ */ jsx(ConfirmDialog, {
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
function ActionRow({ action, onConfirm }) {
	const Icon = action.icon;
	const described = action.description != null && action.description !== false;
	const itemCls = cn(described ? "min-h-7 items-start gap-1.5 px-2 py-1 text-xs" : "h-7 gap-1.5 px-2 py-0 text-xs", action.destructive && "text-destructive focus:bg-destructive/10 focus:text-destructive");
	const content = /* @__PURE__ */ jsxs(Fragment, { children: [Icon && /* @__PURE__ */ jsx(Icon, { className: cn("size-3", described && "mt-0.5") }), described ? /* @__PURE__ */ jsxs("span", {
		className: "flex min-w-0 flex-col",
		children: [action.label, /* @__PURE__ */ jsx(DropdownMenuItemDescription, {
			className: "max-w-64 whitespace-normal",
			children: action.description
		})]
	}) : action.label] });
	if ("url" in action) return /* @__PURE__ */ jsx(DropdownMenuItem, {
		disabled: action.disabled,
		className: itemCls,
		render: ({ children, ...props }) => /* @__PURE__ */ jsx("a", {
			...props,
			href: action.url,
			children
		}),
		children: content
	});
	if ("confirm" in action) return /* @__PURE__ */ jsx(DropdownMenuItem, {
		disabled: action.disabled,
		className: itemCls,
		onClick: (e) => {
			e.stopPropagation();
			onConfirm(action);
		},
		children: content
	});
	return /* @__PURE__ */ jsx(DropdownMenuItem, {
		disabled: action.disabled,
		className: itemCls,
		onClick: (e) => {
			e.stopPropagation();
			Promise.resolve(action.onAction());
		},
		children: content
	});
}
//#endregion
export { RowActionsMenu };
