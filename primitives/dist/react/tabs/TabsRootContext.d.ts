import { TabActivationDirection, TabsOrientation } from "../../core/tabs.js";
import { ChangeEventDetails } from "../eventDetails.js";
import { ItemRegistry } from "../useItemRegistry.js";
import "react";
//#region src/react/tabs/TabsRootContext.d.ts
/** What a tab tells the root about itself. */
export interface TabMeta {
  readonly id: string;
  readonly value: any;
  readonly disabled: boolean;
}
/** The details of a selection change: Base UI's, with the direction the selection moved. */
export type TabsChangeEventDetails = ChangeEventDetails<"none"> & {
  activationDirection: TabActivationDirection;
};
/** What the tab parts share. */
export interface TabsRootContextValue {
  /** The tab element whose value is `selectedValue`, if one is registered. */
  getTabElementBySelectedValue: (selectedValue: any) => HTMLElement | null;
  /** The id of the tab that `tabPanelValue`'s panel is labelled by. */
  getTabIdByPanelValue: (tabPanelValue: any) => string | undefined;
  /** The id of the mounted panel that `tabValue`'s tab controls. */
  getTabPanelIdByValue: (tabValue: any) => string | undefined;
  onValueChange: (value: any, details: TabsChangeEventDetails) => void;
  orientation: TabsOrientation;
  /** The panels, in document order: a panel's index is its `data-index`. */
  panelRegistry: ItemRegistry<HTMLElement>;
  registerMountedTabPanel: (panelValue: any, panelId: string) => void;
  /** Add a tab; returns the function that removes it. */
  registerTab: (element: HTMLElement, meta: TabMeta) => () => void;
  tabActivationDirection: TabActivationDirection;
  unregisterMountedTabPanel: (panelValue: any, panelId: string) => void;
  /** The selected tab's value, `null` for none. */
  value: any;
}
/** Inside `Tabs.Root`: the value, its setter, the orientation and the registered tabs, for a tab or a panel of your own. */
export declare function useTabsRootContext(): TabsRootContextValue;
//#endregion