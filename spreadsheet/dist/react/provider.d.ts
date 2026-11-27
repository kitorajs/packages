import { SpreadsheetStore } from "../core/store.js";
import { ReactNode } from "react";
//#region src/react/provider.d.ts
/** Shares a store and the grid handle with the parts inside it. */
export declare function SpreadsheetProvider({ store, children }: {
  /** The store the parts inside read and change. */
  readonly store: SpreadsheetStore;
  /** The parts that share the store: the grid, toolbar, formula bar, status bar or your own. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion