import { TabActivationDirection, TabsOrientation } from "../../core/tabs.js";
import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import * as React from "react";
//#region src/react/tabs/TabsPanel.d.ts
export interface TabsPanelState {
  /** Whether the panel is hidden (kept mounted but not the selected one). */
  hidden: boolean;
  /** The component orientation. */
  orientation: TabsOrientation;
  /** The direction used for tab activation. */
  tabActivationDirection: TabActivationDirection;
  /** The enter and exit frame, for CSS transitions: `data-starting-style` and `data-ending-style`. */
  transitionStatus: TransitionStatus;
}
export interface TabsPanelProps extends PartProps<"div", TabsPanelState> {
  /** The value of the tab this panel belongs to. */
  value: any;
  /** Keep the panel in the DOM, hidden, while its tab is not selected. @default false */
  keepMounted?: boolean | undefined;
}
/** A panel shown when its tab is selected. Renders a `<div role="tabpanel">`. */
export declare function TabsPanel(componentProps: TabsPanelProps): React.ReactElement | null;
export declare namespace TabsPanel {
  var displayName: string;
}
export declare namespace TabsPanel {
  type State = TabsPanelState;
  type Props = TabsPanelProps;
}
//#endregion