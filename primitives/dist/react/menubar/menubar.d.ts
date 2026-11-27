import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/menubar/menubar.d.ts
export interface MenubarState {
  /** The menubar's orientation. */
  orientation: "horizontal" | "vertical";
  /** Whether the menubar is modal. */
  modal: boolean;
  /** Whether any menu of the menubar is open. */
  hasSubmenuOpen: boolean;
}
export interface MenubarProps extends PartProps<"div", MenubarState> {
  /** Whether the page is blocked behind an open menu (the bar itself stays usable). @default true */
  modal?: boolean | undefined;
  /** Disables the whole menubar. @default false */
  disabled?: boolean | undefined;
  /** The direction the arrow keys move along the bar. @default "horizontal" */
  orientation?: "horizontal" | "vertical" | undefined;
  /** Whether the arrow keys wrap from the last trigger to the first and back. @default true */
  loopFocus?: boolean | undefined;
}
/** The container for menus. Renders a `<div role="menubar">`. */
export declare function Menubar(componentProps: MenubarProps): React.ReactElement;
export declare namespace Menubar {
  var displayName: string;
}
export declare namespace Menubar {
  type Props = MenubarProps;
  type State = MenubarState;
}
//#endregion