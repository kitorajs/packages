import { DateRangeValue } from "../../types.js";
import { ControlProps } from "./types.js";
//#region src/filters/controls/date-range-control.d.ts
type Props = ControlProps<DateRangeValue | undefined> & {
  /**
   * Whether the quick presets list shows beside the calendar.
   * @default true
   */
  showPresets?: boolean;
};
/**
 * Date-range filter: preset buttons beside the pickers `Calendar` in range
 * mode. The first click starts a range, the second ends it (either order) and
 * commits it; the stored value keeps its shape: `from` is local midnight of
 * the first day and `to` the last millisecond of the last day (inclusive, as
 * the presets store it), both full ISO timestamps, `preset` null.
 */
export declare function DateRangeControl({ value, onChange, onCommit, showPresets }: Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};