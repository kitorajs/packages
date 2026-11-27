import { ProgressStatus } from "../../core/progress.js";
import "react";
//#region src/react/progress/ProgressRootContext.d.ts
export interface ProgressRootState {
  /** The current status. */
  status: ProgressStatus;
}
/** What the progress parts share. */
export interface ProgressRootContextValue {
  formattedValue: string;
  max: number;
  min: number;
  setLabelId: (id: string | undefined) => void;
  state: ProgressRootState;
  status: ProgressStatus;
  value: number | null;
}
/** Inside `Progress.Root`: the value, its status and formatting, for a part of your own. */
export declare function useProgressRootContext(): ProgressRootContextValue;
//#endregion