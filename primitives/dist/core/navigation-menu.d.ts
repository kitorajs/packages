import { Direction } from "./direction.js";
import { NavigationMenuChangeReason } from "./open-change.js";
import { SafePolygonSide } from "./safe-polygon.js";
//#region src/core/navigation-menu.d.ts
/** Which way the navigation menu's triggers are laid out, and so which arrow keys move between them. */
export type NavigationMenuOrientation = "horizontal" | "vertical";
/** The direction the menu moved when its active trigger changed: toward the right, left, down or up (Base UI's `data-activation-direction`). */
export type NavigationActivationDirection = "left" | "right" | "up" | "down";
/** The part of a rectangle the decisions read. */
export interface NavigationBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
/**
 * The direction the menu moved when the active trigger changed from `from` to `to`: in a horizontal menu `right` when the new trigger is
 * further right and `left` when further left, in a vertical one `down` and `up`. `null` when the triggers sit at the same place along the
 * menu's axis (a menu whose triggers wrap onto a second row keeps the direction it had).
 */
export declare function navigationActivationDirection(from: NavigationBox, to: NavigationBox, orientation: NavigationMenuOrientation): NavigationActivationDirection | null;
/**
 * The key that opens a trigger's content and moves into it: ArrowDown in a horizontal menu, the arrow that points toward the inline end in a
 * vertical one (ArrowRight, mirrored in right to left text; Base UI's is always ArrowRight).
 */
export declare function navigationOpenKey(orientation: NavigationMenuOrientation, dir: Direction): "ArrowDown" | "ArrowLeft" | "ArrowRight";
/** The physical side of its trigger that content sits on, from the two boxes' centres (the longer axis of the difference wins; a tie is horizontal). */
export declare function navigationContentSide(trigger: NavigationBox, content: NavigationBox): SafePolygonSide;
/**
 * Whether a close gives focus back to the trigger (when focus is inside the content or lost to the body): Escape, a pressed link and a
 * pressed trigger do. A hover, an outside press and focus moving away on its own do not (focus is somewhere the user put it).
 */
export declare function navigationReturnsFocus(reason: NavigationMenuChangeReason): boolean;
/** The pointer rests this long over a trigger before it opens a closed menu, and leaving closes after this long (Base UI's defaults, ms). */
export declare const NAVIGATION_MENU_DELAY = 50;
/** How long (ms) after the pointer leaves the menu closes (Base UI's default). */
export declare const NAVIGATION_MENU_CLOSE_DELAY = 50;
//#endregion