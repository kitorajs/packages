import { DrawerProviderStore } from "../../core/drawer-provider.js";
import * as React from "react";
//#region src/react/drawer/provider.d.ts
export interface DrawerProviderProps {
  /** A store the host created (`createDrawerProviderStore()`), to drive or read the same state outside React. Default: one the provider makes. */
  store?: DrawerProviderStore | undefined;
  /** The app, including the `Drawer.Indent` parts and drawers that share the state. */
  children?: React.ReactNode;
}
/** Provides a shared context for coordinating global drawer UI: indent and background effects while any drawer is open. Renders no element. */
export declare function DrawerProvider(props: DrawerProviderProps): React.ReactElement;
export declare namespace DrawerProvider {
  var displayName: string;
}
export declare namespace DrawerProvider {
  type Props = DrawerProviderProps;
}
//#endregion