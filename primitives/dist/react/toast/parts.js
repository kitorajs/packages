"use client";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useId as useId$1 } from "../useId.js";
import { useButton } from "../useButton.js";
import { useToastRootContext, useToastRuntime, useToastValue } from "./context.js";
import * as React from "react";
//#region src/react/toast/parts.tsx
/** A container for the contents of a toast. Renders a `<div>`. */
function ToastContent(componentProps) {
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { visibleIndex, expanded, recalculateHeight } = useToastRootContext("Toast.Content");
	const contentRef = React.useRef(null);
	useIsoLayoutEffect(() => {
		const node = contentRef.current;
		if (!node) return void 0;
		recalculateHeight();
		if (typeof ResizeObserver !== "function" || typeof MutationObserver !== "function") return void 0;
		const resizeObserver = new ResizeObserver(() => recalculateHeight(true));
		const mutationObserver = new MutationObserver(() => recalculateHeight(true));
		resizeObserver.observe(node);
		mutationObserver.observe(node, {
			childList: true,
			subtree: true,
			characterData: true
		});
		return () => {
			resizeObserver.disconnect();
			mutationObserver.disconnect();
		};
	}, [recalculateHeight]);
	return useRenderElement("div", componentProps, {
		state: {
			expanded,
			behind: visibleIndex > 0
		},
		ref: [ref, contentRef],
		props: elementProps
	});
}
if (process.env.NODE_ENV !== "production") ToastContent.displayName = "ToastContent";
/** A title that labels the toast. Renders an `<h2>`; nothing when the toast has no title and no children are given. */
function ToastTitle(componentProps) {
	const { id: idProp, children: childrenProp, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { toast, setTitleId } = useToastRootContext("Toast.Title");
	const children = childrenProp ?? toast.title;
	const shouldRender = Boolean(children);
	const id = useId$1(idProp);
	useIsoLayoutEffect(() => {
		if (!shouldRender) return void 0;
		setTitleId(id);
		return () => setTitleId(void 0);
	}, [
		shouldRender,
		id,
		setTitleId
	]);
	const element = useRenderElement("h2", componentProps, {
		state: { type: toast.type },
		ref,
		props: {
			...elementProps,
			id,
			children
		}
	});
	return shouldRender ? element : null;
}
if (process.env.NODE_ENV !== "production") ToastTitle.displayName = "ToastTitle";
/** A description that describes the toast; the message when there is no title. Renders a `<p>`; nothing when the toast has no description and no children are given. */
function ToastDescription(componentProps) {
	const { id: idProp, children: childrenProp, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { toast, setDescriptionId } = useToastRootContext("Toast.Description");
	const children = childrenProp ?? toast.description;
	const shouldRender = Boolean(children);
	const id = useId$1(idProp);
	useIsoLayoutEffect(() => {
		if (!shouldRender) return void 0;
		setDescriptionId(id);
		return () => setDescriptionId(void 0);
	}, [
		shouldRender,
		id,
		setDescriptionId
	]);
	const element = useRenderElement("p", componentProps, {
		state: { type: toast.type },
		ref,
		props: {
			...elementProps,
			id,
			children
		}
	});
	return shouldRender ? element : null;
}
if (process.env.NODE_ENV !== "production") ToastDescription.displayName = "ToastDescription";
/** Performs an action when clicked. Renders a `<button>` with the toast's `actionProps`; nothing when there is no label. */
function ToastAction(componentProps) {
	const { disabled, nativeButton = true, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { toast } = useToastRootContext("Toast.Action");
	const computedChildren = toast.actionProps?.children ?? elementProps.children;
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton
	});
	const element = useRenderElement("button", componentProps, {
		state: { type: toast.type },
		ref: [ref, buttonRef],
		props: [
			elementProps,
			toast.actionProps ?? {},
			getButtonProps,
			{ children: computedChildren }
		]
	});
	return computedChildren ? element : null;
}
if (process.env.NODE_ENV !== "production") ToastAction.displayName = "ToastAction";
/** Closes the toast when clicked. Renders a `<button>`. */
function ToastClose(componentProps) {
	const { disabled, nativeButton = true, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { store } = useToastRuntime("Toast.Close");
	const { toast } = useToastRootContext("Toast.Close");
	const expanded = useToastValue(store, (state) => state.expanded);
	const [hasFocus, setHasFocus] = React.useState(false);
	const hidden = !(toast.positionerProps?.anchor !== void 0) && !expanded && !hasFocus;
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton,
		tabIndex: hidden ? -1 : 0
	});
	return useRenderElement("button", componentProps, {
		state: { type: toast.type },
		ref: [ref, buttonRef],
		props: [
			{
				"aria-hidden": hidden,
				onClick() {
					store.close(toast.id, "user");
				},
				onFocus() {
					setHasFocus(true);
				},
				onBlur() {
					setHasFocus(false);
				}
			},
			elementProps,
			getButtonProps
		]
	});
}
if (process.env.NODE_ENV !== "production") ToastClose.displayName = "ToastClose";
//#endregion
export { ToastAction, ToastClose, ToastContent, ToastDescription, ToastTitle };
