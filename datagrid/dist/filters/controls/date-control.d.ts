import { ControlProps } from "./types.js";
//#region src/filters/controls/date-control.d.ts
/**
 * Single-date filter — picks a calendar day. The value stays what it has
 * always been (the pill label, saved views and every `toWhere` read it):
 * local midnight of the picked day as a full ISO timestamp
 * (`new Date(y, m, d).toISOString()`), not the calendar's `YYYY-MM-DD`.
 */
export declare function DateControl({ value, onChange, onCommit }: ControlProps<string | undefined>): import("react/jsx-runtime").JSX.Element;
//#endregion