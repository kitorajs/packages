import "react";
//#region src/react/meter/MeterRootContext.d.ts
/** What the meter parts share. */
export interface MeterRootContextValue {
  /** The value formatted for the locale (`50%` by default). */
  formattedValue: string;
  max: number;
  min: number;
  setLabelId: (id: string | undefined) => void;
  value: number;
}
/** Inside `Meter.Root`: the value, its bounds and formatting, for a part of your own. */
export declare function useMeterRootContext(): MeterRootContextValue;
//#endregion