"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { AvatarRootContext } from "./AvatarRootContext.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/avatar/AvatarRoot.tsx
/** The status is state for `className` and `render`, but never an attribute: styles key on the parts instead. */
const avatarStateAttributesMapping = { imageLoadingStatus: () => null };
/** Displays a user's profile picture, initials, or fallback icon. Renders a `<span>`. */
function AvatarRoot(componentProps) {
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const [imageLoadingStatus, setImageLoadingStatus] = React.useState("idle");
	const state = { imageLoadingStatus };
	const contextValue = React.useMemo(() => ({
		imageLoadingStatus,
		setImageLoadingStatus
	}), [imageLoadingStatus]);
	const element = useRenderElement("span", componentProps, {
		state,
		ref,
		props: elementProps,
		stateAttributesMapping: avatarStateAttributesMapping
	});
	return /* @__PURE__ */ jsx(AvatarRootContext.Provider, {
		value: contextValue,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") AvatarRoot.displayName = "AvatarRoot";
//#endregion
export { AvatarRoot, avatarStateAttributesMapping };
