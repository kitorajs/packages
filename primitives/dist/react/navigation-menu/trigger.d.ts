import { PartProps } from "../componentProps.js";
import { NativeButtonProps } from "../buttonProps.js";
import * as React from "react";
//#region src/react/navigation-menu/trigger.d.ts
export interface NavigationMenuTriggerState {
  /** Whether the menu is open on this item. */
  open: boolean;
}
export interface NavigationMenuTriggerProps extends NativeButtonProps, PartProps<"button", NavigationMenuTriggerState> {}
/** Opens the navigation menu popup when hovered or pressed, revealing the associated content. Renders a `<button>`. */
export declare function NavigationMenuTrigger(componentProps: NavigationMenuTriggerProps): React.ReactNode;
export declare namespace NavigationMenuTrigger {
  var displayName: string;
}
export declare namespace NavigationMenuTrigger {
  type Props = NavigationMenuTriggerProps;
  type State = NavigationMenuTriggerState;
}
//#endregion