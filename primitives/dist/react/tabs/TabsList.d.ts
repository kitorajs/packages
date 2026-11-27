import { PartProps } from "../componentProps.js";
import { TabsRootState } from "./TabsRoot.js";
import * as React from "react";
//#region src/react/tabs/TabsList.d.ts
export interface TabsListState extends TabsRootState {}
export interface TabsListProps extends PartProps<"div", TabsListState> {
  /** Select a tab as it receives focus from the arrow keys (automatic activation). Otherwise Enter or Space selects it (manual activation). @default false */
  activateOnFocus?: boolean | undefined;
  /** Wrap keyboard focus from the last tab to the first and back with the arrow keys. @default true */
  loopFocus?: boolean | undefined;
}
/** Groups the individual tab buttons. Renders a `<div role="tablist">`. */
export declare function TabsList(componentProps: TabsListProps): React.ReactElement;
export declare namespace TabsList {
  var displayName: string;
}
export declare namespace TabsList {
  type State = TabsListState;
  type Props = TabsListProps;
}
//#endregion