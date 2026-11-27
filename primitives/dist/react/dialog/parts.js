"use client";
import { defaultInitialFocus } from "../../core/dialog.js";
import { openMethodOf } from "../../core/open-change.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { useFocusTrap } from "../focus-trap.js";
import { useInertOutside } from "../inert-outside.js";
import { Portal, portalAttributes } from "../portal.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping, transitionStatusOfPresence } from "../transition-status.js";
import { useId as useId$1 } from "../useId.js";
import { useButton } from "../useButton.js";
import { Shield } from "../shield.js";
import { useResolvedTrigger, useTriggerRegistration } from "../popup/handle.js";
import { DialogPortalContext, DialogRootContext, useDialogPortalContext, useDialogRootContext } from "./context.js";
import { resolveFinalFocus, resolveInitialFocus } from "../focus-props.js";
import { popupStateMapping, triggerOpenStateMapping } from "../state-mappings.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/dialog/parts.tsx
function transitionStatusOf(ctx) {
	return transitionStatusOfPresence(ctx.presence.state);
}
/**
* A button that opens the dialog. Renders a `<button>`. Given a `handle` it may sit outside the Root; until that Root has mounted it renders
* the same element with nothing to open, so the element survives the Root mounting and unmounting.
*/
function DialogTrigger(componentProps) {
	const { disabled = false, nativeButton = true, handle, payload, id: idProp, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const contextDialog = React.useContext(DialogRootContext);
	const id = useId$1(idProp);
	const [element, setElement] = React.useState(null);
	const { store, host: ctx } = useResolvedTrigger(handle, contextDialog?.store ?? null, contextDialog, "dialog", "Dialog.Trigger");
	useTriggerRegistration(store, id, element, payload);
	const triggerRef = ctx?.triggerRef ?? null;
	const attached = ctx !== null && ctx.triggerId === id;
	const open = ctx !== null && ctx.open && attached;
	const pointerType = React.useRef(void 0);
	useIsoLayoutEffect(() => {
		if (!element || !triggerRef) return void 0;
		triggerRef.current = element;
		return () => {
			if (triggerRef.current === element) triggerRef.current = null;
		};
	}, [element, triggerRef]);
	const state = {
		disabled,
		open
	};
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton
	});
	return useRenderElement("button", componentProps, {
		state,
		ref: [
			ref,
			setElement,
			buttonRef
		],
		props: [
			{
				id,
				"aria-haspopup": "dialog",
				"aria-expanded": open,
				"aria-controls": open && ctx ? ctx.popupId : void 0,
				...ctx ? {
					onPointerDown(event) {
						pointerType.current = event.pointerType;
					},
					onClick(event) {
						if (disabled) return;
						const type = pointerType.current;
						pointerType.current = void 0;
						const el = event.currentTarget;
						ctx.triggerRef.current = el;
						const next = ctx.open && !attached ? true : !ctx.open;
						if (next && !ctx.open) ctx.openMethod.current = openMethodOf(type, event.detail);
						ctx.setOpen(next, "trigger-press", event.nativeEvent, el);
					}
				} : null
			},
			elementProps,
			((external) => getButtonProps(external))
		],
		stateAttributesMapping: triggerOpenStateMapping
	});
}
if (process.env.NODE_ENV !== "production") DialogTrigger.displayName = "DialogTrigger";
/** Moves the popup to a different part of the DOM (the end of `<body>` by default). A dialog is fixed to the viewport, so a scope's `PortalHost` does not take it: it stays in the body and wears the scope's attributes. */
function DialogPortal(props) {
	const { keepMounted = false, container, children, ...attributes } = props;
	const ctx = useDialogRootContext("Dialog.Portal");
	if (!ctx.mounted && !keepMounted) return null;
	return /* @__PURE__ */ jsx(DialogPortalContext, {
		value: keepMounted,
		children: /* @__PURE__ */ jsxs(Portal, {
			container,
			fixed: true,
			preserveTabOrder: ctx.behavior.preserveTabOrder,
			attributes: portalAttributes(attributes),
			children: [ctx.mounted && ctx.behavior.shield ? /* @__PURE__ */ jsx(Shield, { inert: !ctx.open }) : null, children]
		})
	});
}
if (process.env.NODE_ENV !== "production") DialogPortal.displayName = "DialogPortal";
const backdropStateMapping = {
	...popupStateMapping,
	...transitionStatusMapping
};
/** An overlay displayed beneath the popup. Renders a `<div>`. */
function DialogBackdrop(componentProps) {
	const { forceRender = false, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const ctx = useDialogRootContext("Dialog.Backdrop");
	const state = {
		open: ctx.open,
		transitionStatus: transitionStatusOf(ctx)
	};
	return useRenderElement("div", componentProps, {
		state,
		ref: [ref, ctx.backdropRef],
		stateAttributesMapping: backdropStateMapping,
		props: [{
			role: "presentation",
			hidden: !ctx.mounted,
			style: {
				userSelect: "none",
				WebkitUserSelect: "none"
			}
		}, elementProps],
		enabled: forceRender || !ctx.nested
	});
}
if (process.env.NODE_ENV !== "production") DialogBackdrop.displayName = "DialogBackdrop";
const viewportStateMapping = {
	...popupStateMapping,
	...transitionStatusMapping,
	nested: (value) => value ? { "data-nested": "" } : null,
	nestedDialogOpen: (value) => value ? { "data-nested-dialog-open": "" } : null
};
/** A positioning container for the popup that can be made scrollable. Renders a `<div>`. */
function DialogViewport(componentProps) {
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const keepMounted = useDialogPortalContext("Dialog.Viewport");
	const ctx = useDialogRootContext("Dialog.Viewport");
	const state = {
		open: ctx.open,
		nested: ctx.nested,
		transitionStatus: transitionStatusOf(ctx),
		nestedDialogOpen: ctx.nestedOpenDialogCount > 0
	};
	return useRenderElement("div", componentProps, {
		enabled: keepMounted || ctx.mounted,
		state,
		ref: [ref, ctx.setViewportEl],
		stateAttributesMapping: viewportStateMapping,
		props: [{
			role: "presentation",
			hidden: !ctx.mounted,
			style: { pointerEvents: ctx.open ? void 0 : "none" }
		}, elementProps]
	});
}
if (process.env.NODE_ENV !== "production") DialogViewport.displayName = "DialogViewport";
const popupMapping = {
	...popupStateMapping,
	...transitionStatusMapping,
	nested: (value) => value ? { "data-nested": "" } : null,
	nestedDialogOpen: (value) => value ? { "data-nested-dialog-open": "" } : null
};
const COMPOSITE_KEYS = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End"
]);
/** The popup element of any modal: role, labelling, focus trap, inert page, key handling. */
function usePopupElement(part, componentProps, extras) {
	const { initialFocus, finalFocus, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const ctx = useDialogRootContext(part);
	useDialogPortalContext(part);
	const { open, mounted, popupEl, layer, behavior } = ctx;
	useFocusTrap({
		enabled: open,
		container: popupEl,
		trap: behavior.trapFocus,
		layer,
		accepts: ctx.isInLaterPortal,
		initialFocus: initialFocus === false ? false : () => resolveInitialFocus(initialFocus, ctx.openMethod.current, extras.popupByDefault === true || defaultInitialFocus(ctx.openMethod.current) === "popup" ? ctx.popupEl ?? true : true),
		returnFocus: finalFocus === false ? false : () => resolveFinalFocus(finalFocus, ctx.closeMethod.current),
		returnFocusFallback: () => ctx.triggerRef.current
	});
	useInertOutside(open && behavior.inertOutside, popupEl ? popupEl.closest(`[data-kitora-portal]`) ?? popupEl : null, { keep: ctx.keepInteractive });
	return useRenderElement("div", componentProps, {
		state: extras.state,
		ref: [
			ref,
			ctx.presence.ref,
			ctx.setPopupEl,
			...extras.refs ?? []
		],
		props: [
			{
				id: ctx.popupId,
				"aria-labelledby": ctx.titleId,
				"aria-describedby": ctx.descriptionId,
				role: ctx.role,
				tabIndex: -1,
				hidden: !mounted,
				onKeyDown(event) {
					if (COMPOSITE_KEYS.has(event.key)) event.stopPropagation();
				},
				...layer.reactTreeProps,
				style: { "--nested-dialogs": ctx.nestedOpenDialogCount }
			},
			extras.props ?? {},
			elementProps
		],
		stateAttributesMapping: extras.stateAttributesMapping
	});
}
/** A container for the dialog contents. Renders a `<div>`. */
function DialogPopup(componentProps) {
	const ctx = useDialogRootContext("Dialog.Popup");
	return usePopupElement("Dialog.Popup", componentProps, {
		state: {
			open: ctx.open,
			nested: ctx.nested,
			transitionStatus: transitionStatusOf(ctx),
			nestedDialogOpen: ctx.nestedOpenDialogCount > 0
		},
		stateAttributesMapping: popupMapping
	});
}
if (process.env.NODE_ENV !== "production") DialogPopup.displayName = "DialogPopup";
/** A heading that labels the dialog (its `aria-labelledby`). Renders an `<h2>`. */
function DialogTitle(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { setTitleId } = useDialogRootContext("Dialog.Title");
	const id = useId$1(idProp);
	useIsoLayoutEffect(() => {
		setTitleId(id);
		return () => setTitleId(void 0);
	}, [id, setTitleId]);
	return useRenderElement("h2", componentProps, {
		ref,
		props: [{ id }, elementProps]
	});
}
if (process.env.NODE_ENV !== "production") DialogTitle.displayName = "DialogTitle";
/** A paragraph with more about the dialog (its `aria-describedby`). Renders a `<p>`. */
function DialogDescription(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { setDescriptionId } = useDialogRootContext("Dialog.Description");
	const id = useId$1(idProp);
	useIsoLayoutEffect(() => {
		setDescriptionId(id);
		return () => setDescriptionId(void 0);
	}, [id, setDescriptionId]);
	return useRenderElement("p", componentProps, {
		ref,
		props: [{ id }, elementProps]
	});
}
if (process.env.NODE_ENV !== "production") DialogDescription.displayName = "DialogDescription";
/** A button that closes the dialog. Renders a `<button>`. */
function DialogClose(componentProps) {
	const { disabled = false, nativeButton = true, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const ctx = useDialogRootContext("Dialog.Close");
	const state = { disabled };
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton
	});
	return useRenderElement("button", componentProps, {
		state,
		ref: [ref, buttonRef],
		props: [
			{ onClick(event) {
				if (disabled || !ctx.open) return;
				ctx.setOpen(false, "close-press", event.nativeEvent);
			} },
			elementProps,
			((external) => getButtonProps(external))
		]
	});
}
if (process.env.NODE_ENV !== "production") DialogClose.displayName = "DialogClose";
//#endregion
export { DialogBackdrop, DialogClose, DialogDescription, DialogPopup, DialogPortal, DialogTitle, DialogTrigger, DialogViewport, transitionStatusOf, usePopupElement, viewportStateMapping };
