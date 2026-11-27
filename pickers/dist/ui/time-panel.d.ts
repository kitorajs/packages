import { IsoDate } from "../core/date.js";
import { HourCycle, IsoTime, TimePreset, TimeUnit } from "../core/time.js";
import { WallTimeOccurrence } from "../core/zone.js";
import "../core/index.js";
import { TimePanelChangeDetails } from "../react/use-time-panel.js";
import "../react/index.js";
//#region src/ui/time-panel.d.ts
/** Props both views share. */
interface TimePanelViewProps {
  /** Controlled time (null = none); leave undefined for an uncontrolled panel. */
  readonly value?: IsoTime | null;
  /**
   * Initial time when uncontrolled (null = none).
   * @default null
   */
  readonly defaultValue?: IsoTime | null;
  /** Called with each pick and where it came from (and, with a zone, which pass and its instant). */
  readonly onChange?: (value: IsoTime, details: TimePanelChangeDetails) => void;
  /** The smallest unit picked; default `minute`. */
  readonly precision?: TimeUnit;
  /** Earliest time that can be picked; earlier options show disabled. */
  readonly min?: IsoTime;
  /** Latest time that can be picked; later options show disabled. */
  readonly max?: IsoTime;
  /** Times that are taken or closed. */
  readonly isTimeDisabled?: (time: IsoTime) => boolean;
  /** BCP 47 locale for the option text and the clock; default the host's. */
  readonly locale?: string;
  /** Force a 12- or 24-hour clock; default the locale's. */
  readonly hourCycle?: HourCycle;
  /** The older boolean form of `hourCycle`. */
  readonly hour12?: boolean;
  /** With `date`: offer only the wall times this zone has that day (a DST day has 23 or 25 hours of them). */
  readonly timeZone?: string;
  /** The day the times fall on, for `timeZone`'s DST rules (null = none chosen yet). */
  readonly date?: IsoDate | null;
  /** With a zone: which pass of a repeated time `value` is; default `earlier`. */
  readonly occurrence?: Exclude<WallTimeOccurrence, "only">;
  /** Buttons above the options (`DEFAULT_TIME_PRESETS`: Now, Noon, End of day). */
  readonly presets?: readonly TimePreset[];
  /** "Now" for the presets; default the host clock. */
  readonly now?: IsoTime;
  /** Focus the selected (or nearest) option on mount. */
  readonly autoFocus?: boolean;
  /** Extra classes for the panel. */
  readonly className?: string;
  /** Accessible name for the panel; default the catalog's "Times" (the list) or "Time" (the columns). */
  readonly "aria-label"?: string;
}
export interface TimeListProps extends TimePanelViewProps {
  /** Minutes between times; default 30 (an hour at `hour` precision). */
  readonly step?: number;
}
/** A scrolling listbox of times (see file header). */
export declare function TimeList({ step, autoFocus, className, presets, ...props }: TimeListProps): import("react/jsx-runtime").JSX.Element;
export interface TimeColumnsProps extends TimePanelViewProps {
  /** Minutes between minute-column values; default 1. */
  readonly minuteStep?: number;
  /** Seconds between second-column values (at `second` precision); default 1. */
  readonly secondStep?: number;
}
/** A listbox per unit (see file header). */
export declare function TimeColumns({ autoFocus, className, presets, ...props }: TimeColumnsProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};