import { PartProps } from "../componentProps.js";
import { AvatarRootState } from "./AvatarRoot.js";
import * as React from "react";
//#region src/react/avatar/AvatarFallback.d.ts
export interface AvatarFallbackState extends AvatarRootState {}
export interface AvatarFallbackProps extends PartProps<"span", AvatarFallbackState> {
  /** How long to wait before showing the fallback, in milliseconds: a fast image then never flashes it. Shown at once without it. */
  delay?: number | undefined;
}
/** Rendered when the image fails to load or when no image is provided. Renders a `<span>`. */
export declare function AvatarFallback(componentProps: AvatarFallbackProps): React.ReactElement | null;
export declare namespace AvatarFallback {
  var displayName: string;
}
export declare namespace AvatarFallback {
  type State = AvatarFallbackState;
  type Props = AvatarFallbackProps;
}
//#endregion