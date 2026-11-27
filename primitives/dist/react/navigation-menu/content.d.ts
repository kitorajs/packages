import { NavigationActivationDirection } from "../../core/navigation-menu.js";
import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import * as React from "react";
//#region src/react/navigation-menu/content.d.ts
export interface NavigationMenuContentState {
  /** Whether this content is the open one. */
  open: boolean;
  /** The transition status: `starting` on the first frame of an enter, `ending` while leaving. */
  transitionStatus: TransitionStatus;
  /** The direction the menu moved to reach another trigger: `left`, `right`, `up` or `down`; null until the menu moved between triggers. */
  activationDirection: NavigationActivationDirection | null;
}
export interface NavigationMenuContentProps extends PartProps<"div", NavigationMenuContentState> {
  /** Keep the content in the DOM while the popup is closed, for server rendering and crawlers. @default false */
  keepMounted?: boolean | undefined;
}
/** A container for the content of the navigation menu item that is moved into the popup when the item is active. Renders a `<div>`. */
export declare function NavigationMenuContent(componentProps: NavigationMenuContentProps): React.ReactNode;
export declare namespace NavigationMenuContent {
  var displayName: string;
}
export declare namespace NavigationMenuContent {
  type Props = NavigationMenuContentProps;
  type State = NavigationMenuContentState;
}
//#endregion