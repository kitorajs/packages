import { TabActivationDirection, TabsOrientation } from "../../core/tabs.js";
import { PartProps } from "../componentProps.js";
import { NativeButtonProps } from "../buttonProps.js";
import * as React from "react";
//#region src/react/tabs/TabsTab.d.ts
/** The value that identifies a tab in the root's `value`; any type. */
export type TabsTabValue = any;
/** Which way the selection moved to reach a tab, relative to the previous one. */
export type TabsTabActivationDirection = TabActivationDirection;
export interface TabsTabState {
  /** Whether the tab is disabled. */
  disabled: boolean;
  /** Whether the tab is the selected one. */
  active: boolean;
  /** The component orientation. */
  orientation: TabsOrientation;
}
export interface TabsTabProps extends NativeButtonProps, PartProps<"button", TabsTabState> {
  /** The value that selects this tab and its panel (the root's `value`). */
  value: TabsTabValue;
  /** Whether the tab ignores the user. It stays focusable (announced as disabled) but cannot be selected. @default false */
  disabled?: boolean | undefined;
}
/** An individual interactive tab button that selects its panel. Renders a `<button role="tab">`. */
export declare function TabsTab(componentProps: TabsTabProps): React.ReactElement;
export declare namespace TabsTab {
  var displayName: string;
}
export declare namespace TabsTab {
  type State = TabsTabState;
  type Props = TabsTabProps;
  type Value = TabsTabValue;
  type ActivationDirection = TabsTabActivationDirection;
}
//#endregion