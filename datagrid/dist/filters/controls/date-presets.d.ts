import { DateRangeValue } from "../../types.js";
//#region src/filters/controls/date-presets.d.ts
/** A named quick range (Today, Last 7 days …) that computes its dates when picked. */
export interface DatePreset {
  id: string;
  label: string;
  range: () => {
    from: Date;
    to: Date;
  };
}
/** The built-in date-range presets, from Today to Year to date. */
export declare const datePresets: DatePreset[];
/** Finds a built-in preset by its id. */
export declare function getPresetById(id: string): DatePreset | undefined;
/** Turns a date range and optional preset id into a stored ISO range value. */
export declare function rangeToValue(range: {
  from: Date;
  to: Date;
}, presetId: string | null): DateRangeValue;
/** Turns a stored ISO range value back into dates; missing ends are undefined. */
export declare function valueToRange(value: DateRangeValue | undefined): {
  from: Date | undefined;
  to: Date | undefined;
};
/** The pill label for a range: the preset's name, or "from – to" dates; empty when either end is missing. */
export declare function formatRangeLabel(value: DateRangeValue | undefined): string;
//#endregion