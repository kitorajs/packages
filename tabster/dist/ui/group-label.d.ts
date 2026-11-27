import { TabsterGroupHeaderProps } from "../types.js";
import { TabsterGroupNamesStore } from "../group-names.js";
import { FunctionComponent } from "react";
//#region src/ui/group-label.d.ts
/** Options for {@link createTabsterGroupLabel}: the chip's class and what to show for an unnamed group. */
export interface TabsterGroupLabelOptions {
  /**
   * Extra className merged into the chip wrapper. Use to bump font
   * size, tweak padding, swap colors.
   */
  className?: string;
  /**
   * What to display when no name is registered for the group id.
   *   - `'id'`     Show the dock-assigned group id (default).
   *   - `'empty'`  Render nothing (no chip).
   */
  fallback?: 'id' | 'empty';
}
/**
 * Returns a component bound to the given names store. Wire as
 * Tabster's `groupHeaderPrefix`.
 */
export declare function createTabsterGroupLabel(store: TabsterGroupNamesStore, options?: TabsterGroupLabelOptions): FunctionComponent<TabsterGroupHeaderProps>;
//#endregion