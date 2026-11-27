import { Avatar as Avatar$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/avatar.d.ts
/** A user's picture in a round frame, falling back to initials or an icon while the image loads or when it fails; `Avatar.Root` from @kitora/primitives with sizes and an optional square shape. */
declare function Avatar({ className, size, shape, ...props }: Avatar$1.Root.Props & {
  /** The avatar's size: 20, 24, 32, 40 or 48 px. @default "default" */
  size?: "xs" | "sm" | "default" | "lg" | "xl";
  /** `square` rounds the corners slightly instead of a circle. @default the language's shape (a circle in Kitora) */
  shape?: "circle" | "square";
}): import("react/jsx-runtime").JSX.Element;
/** The avatar's picture; shown only once it has loaded. */
declare function AvatarImage({ className, ...props }: Avatar$1.Image.Props): import("react/jsx-runtime").JSX.Element;
/** What the avatar shows while the image loads or after it fails (initials, an icon). */
declare function AvatarFallback({ className, ...props }: Avatar$1.Fallback.Props): import("react/jsx-runtime").JSX.Element;
/** A status dot at the avatar's bottom end corner, sized with the avatar; may hold a small icon. */
declare function AvatarBadge({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** A row of overlapping avatars, each ringed in the background colour. */
declare function AvatarGroup({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The "+3" tile at the end of an avatar group, sized like its avatars. */
declare function AvatarGroupCount({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage };