import { IsoDate } from "../core/date.js";
import { HourCycle, IsoTime, TimePreset, TimeUnit } from "../core/time.js";
import { WallTimeOccurrence } from "../core/zone.js";
import "../core/index.js";
//#region src/react/use-time-panel.d.ts
/** The two ways to draw a time panel. */
export declare const TIME_PANEL_VIEWS: readonly ["list", "columns"];
/** How a time panel is drawn: a `list` of times or `columns` per unit. */
export type TimePanelView = (typeof TIME_PANEL_VIEWS)[number];
/** A column of the columns view: a time unit, or AM/PM on a 12-hour clock. */
export type TimeColumnUnit = TimeUnit | "dayPeriod";
/** The list's default minutes between times (the older `TimeList` default). */
export declare const DEFAULT_LIST_MINUTES = 30;
/** The second argument of a panel's `onChange`. */
export interface TimePanelChangeDetails {
  /** A list option, a column option or a preset. */
  readonly source: "list" | "column" | "preset";
  /** The preset's id when `source` is `preset`. */
  readonly preset?: string;
  /** True for a preset that also means today ("Now"); a date-time picker sets the date too. */
  readonly today?: boolean;
  /** With a zone: which pass of the wall time was picked (`earlier` / `later` in a fall-back hour). */
  readonly occurrence?: WallTimeOccurrence;
  /** With a zone: the picked time's instant (epoch milliseconds). */
  readonly epochMs?: number;
}
/** What `useTimePanel` takes: the picked time, the view, the clock and the rules. */
export interface TimePanelOptions {
  /** The time shown as picked (null = none). The panel holds no value of its own: the host commits `onChange`. */
  readonly value: IsoTime | null;
  /** Called when a time is picked from the list, a column or a preset, with the time and where it came from. */
  readonly onChange: (time: IsoTime, details: TimePanelChangeDetails) => void;
  /**
   * Which view the panel draws; only that view's options are computed.
   * @default "list"
   */
  readonly view?: TimePanelView;
  /**
   * The smallest unit picked.
   * @default "minute"
   */
  readonly precision?: TimeUnit;
  /** Force a 12- or 24-hour clock; default the locale's. */
  readonly hourCycle?: HourCycle;
  /** Minutes between list times (default 30) and between minute-column values (default 1). */
  readonly minuteStep?: number;
  /** Seconds between second-column values; default 1. */
  readonly secondStep?: number;
  /** Earliest and latest time that may be picked (for the date the panel is for). */
  readonly min?: IsoTime;
  /** Latest time that may be picked (for the date the panel is for). */
  readonly max?: IsoTime;
  /** Times that are taken or closed: shown, but not pickable. */
  readonly isTimeDisabled?: (time: IsoTime) => boolean;
  /** With `date`: list only the wall times this zone has that day (see the file header). */
  readonly timeZone?: string;
  /** The date the panel is for, so a zone's DST day lists its real wall times; null while no date is picked. */
  readonly date?: IsoDate | null;
  /** With a zone: which pass of a repeated wall time `value` is; default `earlier` (Temporal's `compatible`). */
  readonly occurrence?: Exclude<WallTimeOccurrence, "only">;
  /** BCP 47 tag; default the browser's. Drives the labels and the clock. */
  readonly locale?: string;
  /**
   * Named times offered beside the view (Now, Noon, End of day).
   * @default []
   */
  readonly presets?: readonly TimePreset[];
  /** The current wall time for "Now"; default the host clock. */
  readonly now?: IsoTime;
}
/** One list option. */
export interface TimeSlotState {
  /** Unique within the list: the time, plus `@later` for a repeated wall time's second pass. */
  readonly key: string;
  /** The option's wall time. */
  readonly time: IsoTime;
  /** The time as the locale writes it, with the zone abbreviation on a repeated time ("1:30 AM EDT"). */
  readonly label: string;
  /** Whether the time breaks a rule and cannot be picked. */
  readonly disabled: boolean;
  /** Whether this option is the picked time (and pass). */
  readonly selected: boolean;
  /** Which pass of the wall time this is: `only`, or `earlier` / `later` in a fall-back hour. */
  readonly occurrence: WallTimeOccurrence;
  /** With a zone: the option's instant (epoch milliseconds). */
  readonly epochMs?: number;
}
/** One option of a column. */
export interface TimeColumnOption {
  readonly key: string;
  /** Hour (0–23, or 12 and 1–11 on a 12-hour clock), minute, second, or 0 AM / 1 PM. */
  readonly value: number;
  readonly label: string;
  readonly disabled: boolean;
  readonly selected: boolean;
}
/** One column of the columns view. */
export interface TimeColumnState {
  /** What the column picks: hour, minute, second or AM/PM. */
  readonly unit: TimeColumnUnit;
  /** The column's options, in order. */
  readonly options: readonly TimeColumnOption[];
  /** The selected option's index, or -1. */
  readonly selectedIndex: number;
}
/** One preset button of the panel. */
export interface TimePresetState {
  /** The preset as given (id, label, how it resolves). */
  readonly preset: TimePreset;
  /** What the preset resolves to now, on the panel's grid. */
  readonly time: IsoTime;
  /** Whether that time breaks a rule, so the preset cannot be picked. */
  readonly disabled: boolean;
}
/** What `useTimePanel` returns: the options of its view, the presets and the pick handlers. */
export interface TimePanelState {
  /** The view drawn: `list` or `columns`. */
  readonly view: TimePanelView;
  /** The smallest unit picked. */
  readonly precision: TimeUnit;
  /** The clock in use (the forced one, else the locale's). */
  readonly hourCycle: HourCycle;
  /** The list view's options (empty in the columns view). */
  readonly slots: readonly TimeSlotState[];
  /** The selected slot's index, or -1. */
  readonly selectedSlot: number;
  /** The columns view's columns (empty in the list view). */
  readonly columns: readonly TimeColumnState[];
  /** The preset buttons, each with the time it resolves to now. */
  readonly presets: readonly TimePresetState[];
  /** True when `time` may be picked (bounds, `isTimeDisabled`, and a zone's gap). */
  readonly isAllowed: (time: IsoTime) => boolean;
  /** Picks the list option at `index` (nothing for a disabled one). */
  readonly selectSlot: (index: number) => void;
  /** Picks `value` in a column; an hour or AM/PM whose time breaks a rule moves to the first allowed time in it. */
  readonly selectColumn: (unit: TimeColumnUnit, value: number) => void;
  /** Picks a preset by id (nothing when it resolves to a time that breaks a rule). */
  readonly selectPreset: (id: string) => void;
}
/** The headless time panel (see file header). */
export declare function useTimePanel(options: TimePanelOptions): TimePanelState;
//#endregion