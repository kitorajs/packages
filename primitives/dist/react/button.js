"use client";
import { omitRenderProps, useRenderElement } from "./useRenderElement.js";
import { useButton } from "./useButton.js";
import "react";
//#region src/react/button.tsx
/** A button. Renders a `<button>`. */
function Button(componentProps) {
	const { disabled = false, focusableWhenDisabled = false, nativeButton = true, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		focusableWhenDisabled,
		native: nativeButton
	});
	return useRenderElement("button", componentProps, {
		state: { disabled },
		ref: [ref, buttonRef],
		props: [elementProps, getButtonProps]
	});
}
if (process.env.NODE_ENV !== "production") Button.displayName = "Button";
//#endregion
export { Button };
