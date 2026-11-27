import { TabActivationDirection, TabsOrientation } from "../../core/tabs.js";
import { PartProps } from "../componentProps.js";
import { TabsChangeEventDetails } from "./TabsRootContext.js";
import * as React from "react";
//#region src/react/tabs/TabsRoot.d.ts
export type TabsRootOrientation = TabsOrientation;
export interface TabsRootState {
  /** The component orientation. */
  orientation: TabsOrientation;
  /** The direction used for tab activation: where the selected tab lies relative to the previously selected one. */
  tabActivationDirection: TabActivationDirection;
}
export interface TabsRootProps extends PartProps<"div", TabsRootState> {
  /** The value of the selected tab (controlled). `null` selects none. */
  value?: any;
  /** The value to start with (uncontrolled). `null` selects none. @default 0 */
  defaultValue?: any;
  /** The layout flow of the tabs, which sets the arrow keys. @default "horizontal" */
  orientation?: TabsOrientation | undefined;
  /** Called when a new value is being set. `eventDetails.activationDirection` says which way the selection moved; `cancel()` vetoes it. */
  onValueChange?: ((value: any, eventDetails: TabsRootChangeEventDetails) => void) | undefined;
}
/** Why the selected tab changed; always `none`. */
export type TabsRootChangeEventReason = "none";
/** What `onValueChange` hears: the event, the direction the selection moved, and `cancel()`. */
export type TabsRootChangeEventDetails = TabsChangeEventDetails;
/** Groups the tabs and the corresponding panels. Renders a `<div>`. */
export declare function TabsRoot(componentProps: TabsRootProps): React.ReactElement;
export declare namespace TabsRoot {
  var displayName: string;
}
export declare namespace TabsRoot {
  type State = TabsRootState;
  type Props = TabsRootProps;
  type Orientation = TabsRootOrientation;
  type ChangeEventReason = TabsRootChangeEventReason;
  type ChangeEventDetails = TabsRootChangeEventDetails;
}
//#endregion