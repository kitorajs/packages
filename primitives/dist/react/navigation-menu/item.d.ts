import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/navigation-menu/item.d.ts
/** The item's state; it has none of its own. */
export interface NavigationMenuItemState {}
export interface NavigationMenuItemProps extends PartProps<"li", NavigationMenuItemState> {
  /** Identifies the item in the menu's `value`. Generated when omitted. */
  value?: any;
}
/** An individual navigation menu item. Renders a `<li>`. */
export declare function NavigationMenuItem(componentProps: NavigationMenuItemProps): React.ReactElement;
export declare namespace NavigationMenuItem {
  var displayName: string;
}
export declare namespace NavigationMenuItem {
  type Props = NavigationMenuItemProps;
  type State = NavigationMenuItemState;
}
//#endregion