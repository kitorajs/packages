import { ImageLoadingStatus } from "../../core/avatar.js";
import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/avatar/AvatarRoot.d.ts
export interface AvatarRootState {
  /** Where the image load stands: `idle`, `loading`, `loaded` or `error`. */
  imageLoadingStatus: ImageLoadingStatus;
}
/** The avatar's props: a `<span>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface AvatarRootProps extends PartProps<"span", AvatarRootState> {}
/** Displays a user's profile picture, initials, or fallback icon. Renders a `<span>`. */
export declare function AvatarRoot(componentProps: AvatarRootProps): React.ReactElement;
export declare namespace AvatarRoot {
  var displayName: string;
}
export declare namespace AvatarRoot {
  type State = AvatarRootState;
  type Props = AvatarRootProps;
}
//#endregion
export type { ImageLoadingStatus };