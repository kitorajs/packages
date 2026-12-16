"use client";
import { useProviderRowMenuClassNames } from "../ui-provider.js";
import { ConfirmDialog } from "./confirm-dialog.js";
import { ROW_MENU_MAX_WIDTH_CLASS, RowActionContent, anyActionIcon, hasActionDescription, mergeRowMenuClassNames, rowActionItemClass } from "./row-action-content.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { MoreHorizontal, MoreVertical } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuItemDescription, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
//#region src/actions/row-actions-menu.tsx
/**
* Ellipsis dropdown menu for a row. Confirm-style actions automatically
* open `<ConfirmDialog>` before firing. Each label stays on one line: the menu grows to the longest one up to its width
* limit (24rem, never wider than the screen), and a label past it is cut with an ellipsis, its whole text in a tooltip on hover
* and on the item's keyboard highlight. When some items have an icon, the ones without keep its space so every label
* starts at the same inset.
*/
function RowActionsMenu({ actions, align = "end", iconOrientation = "horizontal", className, ariaLabel = "Row actions", classNames: ownClassNames }) {
	const classNames = mergeRowMenuClassNames(useProviderRowMenuClassNames(), ownClassNames);
	const [confirming, setConfirming] = React.useState(null);
	if (actions.length === 0) return null;
	const inset = anyActionIcon(actions);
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
		"data-row-actions-menu": "",
		className: cn("min-w-32 p-0.5", ROW_MENU_MAX_WIDTH_CLASS, classNames?.content),
		onClick: (e) => e.stopPropagation(),
		children: actions.map((action, i) => /* @__PURE__ */ jsx(ActionRow, {
			action,
			inset,
			classNames,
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
function ActionRow({ action, inset, classNames, onConfirm }) {
	const itemCls = cn(rowActionItemClass(hasActionDescription(action)), action.destructive && "text-destructive focus:bg-destructive/10 focus:text-destructive", classNames?.item);
	const content = /* @__PURE__ */ jsx(RowActionContent, {
		action,
		inset,
		classNames,
		description: (text, className) => /* @__PURE__ */ jsx(DropdownMenuItemDescription, {
			className,
			children: text
		})
	});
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
