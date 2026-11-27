import { RovingGroup } from "../rovingGroup.js";
import "react";
//#region src/react/toolbar/context.d.ts
export interface ToolbarRootContextValue {
  /** The whole toolbar is disabled: every button and input in it is. */
  readonly disabled: boolean;
  readonly orientation: "horizontal" | "vertical";
  /** The toolbar's roving focus: its items (and the toggles of a `ToggleGroup` inside it) register here. */
  readonly roving: RovingGroup;
}
/** The enclosing toolbar; with `optional` it may be `undefined`, without it a missing toolbar throws. */
export declare function useToolbarRootContext(optional: true): ToolbarRootContextValue | undefined;
export declare function useToolbarRootContext(part: string): ToolbarRootContextValue;
//#endregion