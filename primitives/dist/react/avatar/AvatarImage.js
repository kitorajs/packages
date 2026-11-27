"use client";
import { isAvatarImageVisible } from "../../core/avatar.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { usePresence } from "../presence.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useAvatarRootContext } from "./AvatarRootContext.js";
import { avatarStateAttributesMapping } from "./AvatarRoot.js";
import { transitionStatusMapping, transitionStatusOfPresence } from "../transition-status.js";
import { useStableCallback } from "../useStableCallback.js";
import { useImageLoadingStatus } from "./useImageLoadingStatus.js";
import "react";
//#region src/react/avatar/AvatarImage.tsx
const stateAttributesMapping = {
	...avatarStateAttributesMapping,
	...transitionStatusMapping
};
/**
* The image to be displayed in the avatar: rendered only once it has loaded (and for the length of an exit
* animation after it stops being loaded). `crossOrigin` and `referrerPolicy` go to the loader, not to the
* element. Renders an `<img>`.
*/
function AvatarImage(componentProps) {
	const { onLoadingStatusChange: onLoadingStatusChangeProp, referrerPolicy, crossOrigin, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const context = useAvatarRootContext();
	const imageLoadingStatus = useImageLoadingStatus(componentProps.src, {
		referrerPolicy,
		crossOrigin
	});
	const isVisible = isAvatarImageVisible(imageLoadingStatus);
	const presence = usePresence(isVisible);
	const mounted = presence.mounted;
	const transitionStatus = transitionStatusOfPresence(presence.state);
	const handleLoadingStatusChange = useStableCallback((status) => {
		onLoadingStatusChangeProp?.(status);
		context.setImageLoadingStatus(status);
	});
	useIsoLayoutEffect(() => {
		if (imageLoadingStatus !== "idle") handleLoadingStatusChange(imageLoadingStatus);
	}, [imageLoadingStatus, handleLoadingStatusChange]);
	const element = useRenderElement("img", componentProps, {
		state: {
			imageLoadingStatus,
			transitionStatus
		},
		ref: [ref, presence.ref],
		props: elementProps,
		stateAttributesMapping,
		enabled: mounted
	});
	if (!mounted) return null;
	return element;
}
if (process.env.NODE_ENV !== "production") AvatarImage.displayName = "AvatarImage";
//#endregion
export { AvatarImage };
