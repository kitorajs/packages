"use client";
import { useProviderRowMenuClassNames } from "../ui-provider.js";
import { ConfirmDialog } from "./confirm-dialog.js";
import { ROW_CONTEXT_MENU_WIDTH_CLASS, RowActionContent, anyActionIcon, hasActionDescription, mergeRowMenuClassNames, rowActionItemClass } from "./row-action-content.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { usePortalTarget } from "@kitora/primitives/react";
import { Clipboard, Copy } from "lucide-react";
import { createPortal } from "react-dom";
//#region src/actions/use-row-context-menu.tsx
/**
* Right-click row context menu. Self-contained portal — sidesteps base-ui's
* outside-click detection so the menu stays open until the user dismisses.
*
* Returns:
*   - `triggerProps` — spread on the `<tr>` to capture contextmenu
*   - `menu`         — portal'd to document.body
*/
function useRowContextMenu({ row, rowId, actions, showCopyHelpers = true, leadActions = [], classNames: ownClassNames }) {
	const classNames = mergeRowMenuClassNames(useProviderRowMenuClassNames(), ownClassNames);
	const [coords, setCoords] = React.useState(null);
	const [confirming, setConfirming] = React.useState(null);
	const open = coords !== null;
	const close = React.useCallback(() => setCoords(null), []);
	const triggerProps = React.useMemo(() => ({ onContextMenu: (e) => {
		e.preventDefault();
		setCoords({
			x: e.clientX,
			y: e.clientY
		});
	} }), []);
	React.useEffect(() => {
		if (!open) return;
		const handleMouseDown = (e) => {
			if (e.target?.closest("[data-row-context-menu]")) return;
			close();
		};
		const handleKey = (e) => {
			if (e.key === "Escape") close();
		};
		window.addEventListener("mousedown", handleMouseDown);
		window.addEventListener("keydown", handleKey);
		return () => {
			window.removeEventListener("mousedown", handleMouseDown);
			window.removeEventListener("keydown", handleKey);
		};
	}, [open, close]);
	const copy = (text) => {
		if (typeof navigator !== "undefined" && navigator.clipboard) navigator.clipboard.writeText(text);
		close();
	};
	const menuRef = React.useRef(null);
	const [adjusted, setAdjusted] = React.useState(null);
	React.useLayoutEffect(() => {
		if (!coords) {
			setAdjusted(null);
			return;
		}
		const el = menuRef.current;
		if (!el) {
			setAdjusted(coords);
			return;
		}
		const r = el.getBoundingClientRect();
		let x = coords.x;
		let y = coords.y;
		if (x + r.width > window.innerWidth - 8) x = window.innerWidth - r.width - 8;
		if (y + r.height > window.innerHeight - 8) y = window.innerHeight - r.height - 8;
		setAdjusted({
			x,
			y
		});
	}, [coords]);
	const { container: portalContainer, props: scopeProps } = usePortalTarget({ fixed: true });
	const inset = showCopyHelpers || anyActionIcon(leadActions) || anyActionIcon(actions);
	const menuTree = open ? /* @__PURE__ */ jsxs("div", {
		ref: menuRef,
		"data-row-context-menu": true,
		...scopeProps,
		className: cn("fixed z-50 overflow-hidden rounded-md border bg-popover p-0.5 text-popover-foreground shadow-md", ROW_CONTEXT_MENU_WIDTH_CLASS, "animate-in fade-in-0 zoom-in-95 motion-reduce:animate-none", scopeProps.className, classNames?.content),
		style: {
			...scopeProps.style,
			left: (adjusted ?? coords).x,
			top: (adjusted ?? coords).y,
			visibility: adjusted ? "visible" : "hidden"
		},
		children: [
			leadActions.length > 0 && /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col",
				children: [leadActions.map((action, i) => /* @__PURE__ */ jsx(ContextActionRow, {
					action,
					inset,
					classNames,
					onClose: close,
					onConfirm: (a) => {
						close();
						setConfirming(a);
					}
				}, `lead-${action.label}-${i}`)), actions.length > 0 || showCopyHelpers ? /* @__PURE__ */ jsx(Separator, {}) : null]
			}),
			actions.length > 0 && /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col",
				children: [actions.map((action, i) => /* @__PURE__ */ jsx(ContextActionRow, {
					action,
					inset,
					classNames,
					onClose: close,
					onConfirm: (a) => {
						close();
						setConfirming(a);
					}
				}, `${action.label}-${i}`)), showCopyHelpers ? /* @__PURE__ */ jsx(Separator, {}) : null]
			}),
			showCopyHelpers ? /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col",
				children: [rowId ? /* @__PURE__ */ jsxs(ItemButton, {
					className: classNames?.item,
					onClick: () => copy(rowId),
					children: [/* @__PURE__ */ jsx(Copy, { className: cn("size-3 shrink-0", classNames?.icon) }), "Copy ID"]
				}) : null, /* @__PURE__ */ jsxs(ItemButton, {
					className: classNames?.item,
					onClick: () => copy(JSON.stringify(row, null, 2)),
					children: [/* @__PURE__ */ jsx(Clipboard, { className: cn("size-3 shrink-0", classNames?.icon) }), "Copy as JSON"]
				})]
			}) : null
		]
	}) : null;
	return {
		triggerProps,
		menu: /* @__PURE__ */ jsxs(Fragment, { children: [portalContainer && menuTree ? createPortal(menuTree, portalContainer) : null, confirming ? /* @__PURE__ */ jsx(ConfirmDialog, {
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
		}) : null] }),
		open,
		close
	};
}
function Separator() {
	return /* @__PURE__ */ jsx("div", { className: "my-1 h-px bg-border" });
}
function ItemButton({ onClick, className, destructive, disabled, describedBy, children }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		disabled,
		onClick,
		"aria-describedby": describedBy,
		className: cn("flex w-full gap-1.5 rounded-sm px-2 text-xs outline-none hover:bg-accent focus:bg-accent", describedBy ? "min-h-7 items-start py-1 text-start" : "min-h-7 items-center text-start", "disabled:pointer-events-none disabled:opacity-50", destructive && "text-destructive hover:bg-destructive/10 focus:bg-destructive/10", className),
		children
	});
}
function ContextActionRow({ action, inset, classNames, onClose, onConfirm }) {
	const descriptionId = React.useId();
	const described = hasActionDescription(action);
	const describedBy = described ? descriptionId : void 0;
	const content = /* @__PURE__ */ jsx(RowActionContent, {
		action,
		inset,
		classNames,
		description: (text, className) => /* @__PURE__ */ jsx("span", {
			id: descriptionId,
			"data-slot": "row-action-description",
			className: cn("block text-xs text-muted-foreground", className),
			children: text
		})
	});
	if ("url" in action) return /* @__PURE__ */ jsx("a", {
		href: action.url,
		onClick: onClose,
		"aria-describedby": describedBy,
		className: cn("flex w-full rounded-sm outline-none hover:bg-accent focus-visible:bg-accent", rowActionItemClass(described), action.destructive && "text-destructive hover:bg-destructive/10", action.disabled && "pointer-events-none opacity-50", classNames?.item),
		children: content
	});
	if ("confirm" in action) return /* @__PURE__ */ jsx(ItemButton, {
		className: classNames?.item,
		destructive: action.destructive,
		disabled: action.disabled,
		describedBy,
		onClick: () => onConfirm(action),
		children: content
	});
	return /* @__PURE__ */ jsx(ItemButton, {
		className: classNames?.item,
		destructive: action.destructive,
		disabled: action.disabled,
		describedBy,
		onClick: () => {
			Promise.resolve(action.onAction());
			onClose();
		},
		children: content
	});
}
//#endregion
export { useRowContextMenu };
