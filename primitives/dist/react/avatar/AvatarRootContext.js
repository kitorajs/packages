"use client";
import * as React from "react";
//#region src/react/avatar/AvatarRootContext.ts
const AvatarRootContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") AvatarRootContext.displayName = "AvatarRootContext";
/** Inside `Avatar.Root`: the image's loading status, for a part of your own (an image or a fallback that waits for it). */
function useAvatarRootContext() {
	const context = React.useContext(AvatarRootContext);
	if (context === void 0) throw new Error("kitora: AvatarRootContext is missing. Avatar parts must be placed within <Avatar.Root>.");
	return context;
}
//#endregion
export { AvatarRootContext, useAvatarRootContext };
