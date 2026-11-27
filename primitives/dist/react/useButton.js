"use client";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { makeEventPreventable, mergeProps } from "./mergeProps.js";
import { useStableCallback } from "./useStableCallback.js";
import * as React from "react";
//#region src/react/useButton.ts
/** The keys a group of composite items moves focus with: a disabled item that stays focusable must not swallow them. */
const NAVIGATION_KEYS = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End"
]);
function isButtonElement(element) {
	return element instanceof HTMLElement && element.tagName === "BUTTON";
}
function isLinkWithHref(element) {
	return element.tagName === "A" && Boolean(element.href);
}
/** See the file comment. */
function useButton(parameters = {}) {
	const { disabled = false, focusableWhenDisabled, tabIndex = 0, native: isNativeButton = true, composite = false } = parameters;
	const elementRef = React.useRef(null);
	const focusableProps = React.useMemo(() => {
		const focusableComposite = composite && focusableWhenDisabled !== false;
		const nonFocusableComposite = composite && focusableWhenDisabled === false;
		const props = { onKeyDown(event) {
			if (disabled && focusableWhenDisabled && event.key !== "Tab" && !(composite && NAVIGATION_KEYS.has(event.key))) event.preventDefault();
		} };
		if (!composite) {
			props.tabIndex = tabIndex;
			if (!isNativeButton && disabled) props.tabIndex = focusableWhenDisabled ? tabIndex : -1;
		}
		if (isNativeButton && (focusableWhenDisabled || focusableComposite) || !isNativeButton && disabled) props["aria-disabled"] = disabled;
		if (isNativeButton && (!focusableWhenDisabled || nonFocusableComposite)) props.disabled = disabled;
		return props;
	}, [
		composite,
		disabled,
		focusableWhenDisabled,
		isNativeButton,
		tabIndex
	]);
	const syncDisabled = React.useCallback(() => {
		const element = elementRef.current;
		if (isButtonElement(element) && composite && disabled && focusableProps.disabled === void 0 && element.disabled) element.disabled = false;
	}, [
		composite,
		disabled,
		focusableProps.disabled
	]);
	useIsoLayoutEffect(syncDisabled, [syncDisabled]);
	return {
		getButtonProps: React.useCallback((externalProps = {}) => {
			const { onClick: externalOnClick, onMouseDown: externalOnMouseDown, onKeyUp: externalOnKeyUp, onKeyDown: externalOnKeyDown, onPointerDown: externalOnPointerDown, ...otherExternalProps } = externalProps;
			return mergeProps({
				type: isNativeButton ? "button" : void 0,
				onClick(event) {
					if (disabled) {
						event.preventDefault();
						return;
					}
					externalOnClick?.(event);
				},
				onMouseDown(event) {
					if (!disabled) externalOnMouseDown?.(event);
				},
				onKeyDown(event) {
					if (disabled) return;
					const preventable = makeEventPreventable(event);
					externalOnKeyDown?.(preventable);
					if (preventable.baseUIHandlerPrevented) return;
					const isCurrentTarget = event.target === event.currentTarget;
					const currentTarget = event.currentTarget;
					const isButton = isButtonElement(currentTarget);
					const isLink = !isNativeButton && isLinkWithHref(currentTarget);
					const shouldClick = isCurrentTarget && (isNativeButton ? isButton : !isLink);
					const isEnter = event.key === "Enter";
					const isSpace = event.key === " ";
					const role = currentTarget.getAttribute("role");
					const textNavigationRole = role?.startsWith("menuitem") || role === "option" || role === "gridcell";
					if (isCurrentTarget && composite && isSpace) {
						if (event.defaultPrevented && textNavigationRole) return;
						event.preventDefault();
						if (isLink || isNativeButton && isButton) {
							currentTarget.click();
							preventable.preventBaseUIHandler();
						} else if (shouldClick) {
							externalOnClick?.(event);
							preventable.preventBaseUIHandler();
						}
						return;
					}
					if (shouldClick) {
						if (!isNativeButton && (isSpace || isEnter)) event.preventDefault();
						if (!isNativeButton && isEnter) externalOnClick?.(event);
					}
				},
				onKeyUp(event) {
					if (disabled) return;
					const preventable = makeEventPreventable(event);
					externalOnKeyUp?.(preventable);
					if (event.target === event.currentTarget && isNativeButton && composite && isButtonElement(event.currentTarget) && event.key === " ") {
						event.preventDefault();
						return;
					}
					if (preventable.baseUIHandlerPrevented) return;
					if (event.target === event.currentTarget && !isNativeButton && !composite && event.key === " ") externalOnClick?.(event);
				},
				onPointerDown(event) {
					if (disabled) {
						event.preventDefault();
						return;
					}
					externalOnPointerDown?.(event);
				}
			}, isNativeButton ? void 0 : { role: "button" }, focusableProps, otherExternalProps);
		}, [
			composite,
			disabled,
			focusableProps,
			isNativeButton
		]),
		buttonRef: useStableCallback((element) => {
			elementRef.current = element;
			syncDisabled();
		})
	};
}
//#endregion
export { useButton };
