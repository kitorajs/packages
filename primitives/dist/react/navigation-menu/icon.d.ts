import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/navigation-menu/icon.d.ts
export interface NavigationMenuIconState {
  /** Whether the item this icon belongs to is open. */
  open: boolean;
}
/** The icon's props: a `<span>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface NavigationMenuIconProps extends PartProps<"span", NavigationMenuIconState> {}
/** An icon that indicates that the trigger button opens a menu. Renders a `<span>`. */
export declare function NavigationMenuIcon(componentProps: NavigationMenuIconProps): React.ReactElement;
export declare namespace NavigationMenuIcon {
  var displayName: string;
}
export declare namespace NavigationMenuIcon {
  type Props = NavigationMenuIconProps;
  type State = NavigationMenuIconState;
}
//#endregion