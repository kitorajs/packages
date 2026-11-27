import { IsoDate } from "../core/date.js";
import "../core/index.js";
//#region src/react/use-today.d.ts
/** Today in `timeZone` (default the zone in effect), from the clock in effect. Key state on it to start it from the visitor's today after hydration. */
export declare function useToday(timeZone?: string): IsoDate;
//#endregion