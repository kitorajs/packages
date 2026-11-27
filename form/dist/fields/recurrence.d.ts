import { BaseFieldProps } from "./fields.js";
//#region src/fields/recurrence.d.ts
/** How many upcoming occurrences the preview lists (the pickers editor's default). */
export declare const RECURRENCE_PREVIEW_COUNT = 5;
export interface RecurrenceFieldProps extends BaseFieldProps {
  /** First occurrence as a wall time (`YYYY-MM-DD` or `YYYY-MM-DDTHH:mm`), used for defaults and the preview (today when absent). */
  start?: string;
  /** Zone the wall times are in; shown beside the summary (the rule itself is zone-free). */
  timeZone?: string;
}
/** A repeat rule field storing an RFC 5545 RRULE string, edited with the pickers kit's recurrence editor and previewed from `start`. */
export declare function RecurrenceField({ name, start, timeZone, ...rest }: RecurrenceFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion