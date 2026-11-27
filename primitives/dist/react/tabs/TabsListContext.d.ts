import { RovingGroup } from "../rovingGroup.js";
import { TabsChangeEventDetails } from "./TabsRootContext.js";
import "react";
//#region src/react/tabs/TabsListContext.d.ts
/** What the tab parts take from their list. */
export interface TabsListContextValue {
  readonly activateOnFocus: boolean;
  readonly onTabActivation: (value: any, details: TabsChangeEventDetails) => void;
  /** Call `listener` whenever the list or a tab changes size (the indicator re-measures); returns the remover. */
  readonly registerIndicatorUpdateListener: (listener: () => void) => () => void;
  /** Watch a tab's size for the indicator; returns the remover. */
  readonly registerTabResizeObserverElement: (element: HTMLElement) => () => void;
  /** The list's roving focus: one tab stop, arrows, Home and End. */
  readonly roving: RovingGroup;
  readonly tabsListElement: HTMLElement | null;
}
/** Inside `Tabs.List`: the list's element and activation settings, for a tab of your own. */
export declare function useTabsListContext(): TabsListContextValue;
//#endregion