import { ImageLoadingStatus } from "../../core/avatar.js";
import "react";
//#region src/react/avatar/AvatarRootContext.d.ts
/** What the avatar's parts share: the image's status, set by the image and read by the fallback. */
export interface AvatarRootContextValue {
  imageLoadingStatus: ImageLoadingStatus;
  setImageLoadingStatus: (status: ImageLoadingStatus) => void;
}
/** Inside `Avatar.Root`: the image's loading status, for a part of your own (an image or a fallback that waits for it). */
export declare function useAvatarRootContext(): AvatarRootContextValue;
//#endregion