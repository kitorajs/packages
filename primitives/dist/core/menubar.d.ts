import { NavKey, RovingOrientation, TextDirection } from "./roving/nav.js";
import { OpenChangeReason } from "./open-change.js";
//#region src/core/menubar.d.ts
/** The two orientations of a menubar. */
export type MenubarOrientation = Exclude<RovingOrientation, "both">;
/**
 * Whether any menu of the bar is open after a menu opened or closed. A menu opening makes it true. One closing makes it false,
 * unless it closed because the bar is moving to another menu (`sibling-open`: another menu opened; `list-navigation`: an arrow key
 * walked off it), in which case the bar still has a menu open or is about to.
 */
export declare function menubarHasSubmenuOpen(current: boolean, change: {
  readonly open: boolean;
  readonly reason: OpenChangeReason | null;
}): boolean;
/**
 * The key on a menubar trigger that opens its menu, and which end of the menu focus lands on. In a horizontal bar the arrow
 * that points into the menu opens it on the first item (ArrowDown), and ArrowUp opens it on the last (APG: optional); in a
 * vertical bar the inline-end arrow does (the menu opens beside the bar), mirrored in RTL.
 */
export declare function menubarTriggerKey(event: NavKey, orientation: MenubarOrientation, dir?: TextDirection): "first" | "last" | null;
/**
 * Whether the pointer resting on a trigger opens its menu. Only while another menu of the bar is open (Base UI's rule: the bar walks between its menus as the pointer
 * does, and never opens one from rest); `openOnHover={false}` takes a trigger out of the walk.
 */
export declare function menubarHoverOpens(openOnHover: boolean | undefined, hasSubmenuOpen: boolean): boolean;
//#endregion