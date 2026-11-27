import { NavigationMenuChangeReason } from "../../core/open-change.js";
import { NavigationMenuOrientation } from "../../core/navigation-menu.js";
import { PartProps } from "../componentProps.js";
import { NavigationMenuChangeEventDetails } from "./context.js";
import * as React from "react";
//#region src/react/navigation-menu/root.d.ts
/** Why the open item changed (a trigger press or hover, a link press, Escape, an outside press, code). */
export type NavigationMenuChangeEventReason = NavigationMenuChangeReason;
/** `actionsRef` of a navigation menu: `unmount()` takes a closed menu away once an exit animation you ran yourself is over. */
export interface NavigationMenuRootActions {
  unmount: () => void;
}
export interface NavigationMenuRootState {
  /** Whether an item is open. */
  open: boolean;
  /** Whether the menu sits inside another navigation menu. */
  nested: boolean;
}
export interface NavigationMenuRootProps<Value = any> extends Omit<PartProps<"nav", NavigationMenuRootState>, "onChange"> {
  /** The controlled value of the item that is open; nullish closes the menu. Use `defaultValue` for an uncontrolled menu. @default null */
  value?: Value | null | undefined;
  /** The value of the item that starts open (uncontrolled). @default null */
  defaultValue?: Value | null | undefined;
  /** Called when the open item changes (or the menu closes: `null`); `details.cancel()` refuses the change. */
  onValueChange?: ((value: Value | null, details: NavigationMenuChangeEventDetails) => void) | undefined;
  /** A ref to imperative actions. Given one, a closed menu stays mounted at its exit style until `actions.unmount()` is called. */
  actionsRef?: React.RefObject<NavigationMenuRootActions | null> | undefined;
  /** Called after the exit animation, once the menu is closed and gone. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** How long the pointer must rest on a trigger before the menu opens, in ms. @default 50 */
  delay?: number | undefined;
  /** How long after the pointer leaves before the menu closes, in ms. @default 50 */
  closeDelay?: number | undefined;
  /** The direction the list lies in: it decides the arrow keys, which arrow opens a trigger and the direction content slides from. @default "horizontal" */
  orientation?: NavigationMenuOrientation | undefined;
}
/** Groups all parts of the navigation menu. Renders a `<nav>`, or a `<div>` when nested. */
export declare function NavigationMenuRoot<Value = any>(componentProps: NavigationMenuRootProps<Value>): React.ReactElement;
export declare namespace NavigationMenuRoot {
  var displayName: string;
}
export declare namespace NavigationMenuRoot {
  type Props<Value = any> = NavigationMenuRootProps<Value>;
  type State = NavigationMenuRootState;
  type Actions = NavigationMenuRootActions;
  type ChangeEventReason = NavigationMenuChangeEventReason;
  type ChangeEventDetails = NavigationMenuChangeEventDetails;
  type Value<TValue = any> = TValue | null;
}
//#endregion
export type { NavigationMenuChangeEventDetails };