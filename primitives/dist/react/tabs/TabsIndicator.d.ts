import { TabActivationDirection, TabsOrientation } from "../../core/tabs.js";
import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/tabs/TabsIndicator.d.ts
/** The active tab's distance from each edge of the list, in pixels. */
export interface TabsIndicatorPosition {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
/** The active tab's size, in pixels. */
export interface TabsIndicatorSize {
  width: number;
  height: number;
}
export interface TabsIndicatorState {
  /** The component orientation. */
  orientation: TabsOrientation;
  /** The active tab's position in the list, `null` while no tab is selected. */
  activeTabPosition: TabsIndicatorPosition | null;
  /** The active tab's size, `null` while no tab is selected. */
  activeTabSize: TabsIndicatorSize | null;
  /** The direction used for tab activation. */
  tabActivationDirection: TabActivationDirection;
}
export interface TabsIndicatorProps extends PartProps<"span", TabsIndicatorState> {
  /** Render a script that places the indicator before React hydrates server-rendered markup, so it does not jump. @default false */
  renderBeforeHydration?: boolean | undefined;
}
/**
 * A visual indicator that follows the selected tab. It writes the tab's position and size as `--active-tab-left`,
 * `-right`, `-top`, `-bottom`, `-width` and `-height` for styles to read, and stays `hidden` until the layout is
 * settled. Renders a `<span>`.
 */
export declare function TabsIndicator(componentProps: TabsIndicatorProps): React.ReactElement | null;
export declare namespace TabsIndicator {
  var displayName: string;
}
export declare namespace TabsIndicator {
  type State = TabsIndicatorState;
  type Props = TabsIndicatorProps;
}
//#endregion