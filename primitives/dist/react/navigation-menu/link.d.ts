import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/navigation-menu/link.d.ts
export interface NavigationMenuLinkState {
  /** Whether the link is the current page. */
  active: boolean;
}
export interface NavigationMenuLinkProps extends PartProps<"a", NavigationMenuLinkState> {
  /** Whether the link is the current page. @default false */
  active?: boolean | undefined;
  /** Close the navigation menu when the link is pressed. @default false */
  closeOnClick?: boolean | undefined;
}
/** A link in the navigation menu to a page or a section. Renders an `<a>`. */
export declare function NavigationMenuLink(componentProps: NavigationMenuLinkProps): React.ReactElement;
export declare namespace NavigationMenuLink {
  var displayName: string;
}
export declare namespace NavigationMenuLink {
  type Props = NavigationMenuLinkProps;
  type State = NavigationMenuLinkState;
}
//#endregion