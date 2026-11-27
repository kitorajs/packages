"use client";
import { cn } from "./utils.js";
import { Avatar as Avatar$1 } from "@kitora/primitives/react";
import "react";
import { jsx } from "react/jsx-runtime";
//#region src/avatar.tsx
/**
* The opt-in sizes and shape, added only when asked for: the default class string is pinned with the markup in
* __tests__/primitives-baseline.base-ui.json. `xs` (20px) and `xl` (48px) size the root and scale the fallback's
* text and the badge from here (the parts below keep their pinned classes). `square` sets the avatar slot's radius
* variable on the root, so the image, fallback and edge ring, which all read it, round together.
*/
const AVATAR_SIZE_CLASS = {
	xs: "size-5 *:data-[slot=avatar-fallback]:text-[10px] *:data-[slot=avatar-badge]:size-1.5 *:data-[slot=avatar-badge]:[&>svg]:hidden",
	xl: "size-12 *:data-[slot=avatar-fallback]:text-base *:data-[slot=avatar-badge]:size-3.5 *:data-[slot=avatar-badge]:[&>svg]:size-2.5"
};
const AVATAR_SQUARE_CLASS = "[--dk-avatar-radius:var(--dk-avatar-square-radius,calc(var(--radius)*1.25))]";
/** A user's picture in a round frame, falling back to initials or an icon while the image loads or when it fails; `Avatar.Root` from @kitora/primitives with sizes and an optional square shape. */
function Avatar({ className, size = "default", shape, ...props }) {
	return /* @__PURE__ */ jsx(Avatar$1.Root, {
		"data-slot": "avatar",
		"data-size": size,
		...shape ? { "data-shape": shape } : null,
		className: cn("group/avatar relative flex size-8 shrink-0 rounded-[var(--dk-avatar-radius,calc(infinity*1px))] select-none after:absolute after:inset-0 after:rounded-[var(--dk-avatar-radius,calc(infinity*1px))] after:border after:border-border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten", (size === "xs" || size === "xl") && AVATAR_SIZE_CLASS[size], shape === "square" && AVATAR_SQUARE_CLASS, shape === "circle" && "[--dk-avatar-radius:calc(infinity*1px)]", className),
		...props
	});
}
/** The avatar's picture; shown only once it has loaded. */
function AvatarImage({ className, ...props }) {
	return /* @__PURE__ */ jsx(Avatar$1.Image, {
		"data-slot": "avatar-image",
		className: cn("aspect-square size-full rounded-[var(--dk-avatar-radius,calc(infinity*1px))] object-cover", className),
		...props
	});
}
/** What the avatar shows while the image loads or after it fails (initials, an icon). */
function AvatarFallback({ className, ...props }) {
	return /* @__PURE__ */ jsx(Avatar$1.Fallback, {
		"data-slot": "avatar-fallback",
		className: cn("flex size-full items-center justify-center rounded-[var(--dk-avatar-radius,calc(infinity*1px))] bg-[color:var(--dk-avatar-fallback,var(--muted))] text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs", className),
		...props
	});
}
/** A status dot at the avatar's bottom end corner, sized with the avatar; may hold a small icon. */
function AvatarBadge({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "avatar-badge",
		className: cn("absolute end-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground bg-blend-color ring-2 ring-background select-none", "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden", "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2", "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2", className),
		...props
	});
}
/** A row of overlapping avatars, each ringed in the background colour. */
function AvatarGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "avatar-group",
		className: cn("group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background", className),
		...props
	});
}
/** The "+3" tile at the end of an avatar group, sized like its avatars. */
function AvatarGroupCount({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "avatar-group-count",
		className: cn("relative flex size-8 shrink-0 items-center justify-center rounded-[var(--dk-avatar-radius,calc(infinity*1px))] bg-[color:var(--dk-avatar-fallback,var(--muted))] text-sm text-muted-foreground ring-2 ring-background group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3", className),
		...props
	});
}
//#endregion
export { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage };
