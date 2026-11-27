"use client";
import { isAvatarFallbackVisible } from "../../core/avatar.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useAvatarRootContext } from "./AvatarRootContext.js";
import { avatarStateAttributesMapping } from "./AvatarRoot.js";
import * as React from "react";
//#region src/react/avatar/AvatarFallback.tsx
/** Rendered when the image fails to load or when no image is provided. Renders a `<span>`. */
function AvatarFallback(componentProps) {
	const { delay, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { imageLoadingStatus } = useAvatarRootContext();
	const [delayPassed, setDelayPassed] = React.useState(delay === void 0);
	React.useEffect(() => {
		if (delay === void 0) return void 0;
		const timeout = setTimeout(() => setDelayPassed(true), delay);
		return () => clearTimeout(timeout);
	}, [delay]);
	return useRenderElement("span", componentProps, {
		state: { imageLoadingStatus },
		ref,
		props: elementProps,
		stateAttributesMapping: avatarStateAttributesMapping,
		enabled: isAvatarFallbackVisible(imageLoadingStatus, delayPassed)
	});
}
if (process.env.NODE_ENV !== "production") AvatarFallback.displayName = "AvatarFallback";
//#endregion
export { AvatarFallback };
