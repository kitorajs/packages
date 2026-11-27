import { RovingOrientation } from "../core/roving/nav.js";
import { NoneChangeEventDetails } from "./eventDetails.js";
import { RovingGroup } from "./rovingGroup.js";
import "react";
//#region src/react/toggleGroupContext.d.ts
/** Inside a `ToggleGroup`: its pressed values, setter, roving group and disabled state, for a toggle of your own. */
export interface ToggleGroupContextValue {
  readonly disabled: boolean;
  readonly orientation: Exclude<RovingOrientation, "both">;
  /** The values of the pressed toggles. */
  readonly value: readonly string[];
  /** Called by a toggle that was pressed on or off; applies the group's rules and reports `onValueChange`. */
  readonly setGroupValue: (item: string, pressed: boolean, details: NoneChangeEventDetails) => void;
  readonly roving: RovingGroup;
}
/** The enclosing toggle group, or `undefined` for a lone toggle. */
export declare function useToggleGroupContext(): ToggleGroupContextValue | undefined;
//#endregion