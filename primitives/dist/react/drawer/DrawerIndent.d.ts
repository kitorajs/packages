import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/drawer/DrawerIndent.d.ts
export interface DrawerIndentState {
  /** Any drawer under the nearest provider is open. */
  active: boolean;
}
/** The indent's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface DrawerIndentProps extends PartProps<"div", DrawerIndentState> {}
/** A wrapper element intended to contain your app's main UI. Applies `data-active` when any drawer in the nearest provider is open. Renders a `<div>`. */
export declare function DrawerIndent(componentProps: DrawerIndentProps): React.ReactElement | null;
export declare namespace DrawerIndent {
  var displayName: string;
}
export declare namespace DrawerIndent {
  type State = DrawerIndentState;
  type Props = DrawerIndentProps;
}
export interface DrawerIndentBackgroundState {
  /** Whether any drawer under the nearest provider is open. */
  active: boolean;
}
/** The indent background's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface DrawerIndentBackgroundProps extends PartProps<"div", DrawerIndentBackgroundState> {}
/** An element placed before `Drawer.Indent` that draws a layer behind it, styled by whether any drawer is open. Renders a `<div>`. */
export declare function DrawerIndentBackground(componentProps: DrawerIndentBackgroundProps): React.ReactElement | null;
export declare namespace DrawerIndentBackground {
  var displayName: string;
}
export declare namespace DrawerIndentBackground {
  type State = DrawerIndentBackgroundState;
  type Props = DrawerIndentBackgroundProps;
}
//#endregion