import { ImageLoadingStatus } from "../../core/avatar.js";
import { PartProps } from "../componentProps.js";
import { AvatarRootState } from "./AvatarRoot.js";
import { TransitionStatus } from "../transition-status.js";
import * as React from "react";
//#region src/react/avatar/AvatarImage.d.ts
export interface AvatarImageState extends AvatarRootState {
  /** `starting` on the first frame of the fade in, `ending` while the image fades out, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface AvatarImageProps extends PartProps<"img", AvatarImageState> {
  /** Callback fired when the loading status changes. */
  onLoadingStatusChange?: ((status: ImageLoadingStatus) => void) | undefined;
}
/**
 * The image to be displayed in the avatar: rendered only once it has loaded (and for the length of an exit
 * animation after it stops being loaded). `crossOrigin` and `referrerPolicy` go to the loader, not to the
 * element. Renders an `<img>`.
 */
export declare function AvatarImage(componentProps: AvatarImageProps): React.ReactElement | null;
export declare namespace AvatarImage {
  var displayName: string;
}
export declare namespace AvatarImage {
  type State = AvatarImageState;
  type Props = AvatarImageProps;
}
//#endregion