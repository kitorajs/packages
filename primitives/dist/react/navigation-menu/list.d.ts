import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/navigation-menu/list.d.ts
export interface NavigationMenuListState {
  /** Whether an item is open. */
  open: boolean;
}
/** The list's props: a `<ul>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface NavigationMenuListProps extends PartProps<"ul", NavigationMenuListState> {}
/** Contains a list of navigation menu items. Renders a `<ul>`. */
export declare function NavigationMenuList(componentProps: NavigationMenuListProps): React.ReactElement;
export declare namespace NavigationMenuList {
  var displayName: string;
}
export declare namespace NavigationMenuList {
  type Props = NavigationMenuListProps;
  type State = NavigationMenuListState;
}
//#endregion