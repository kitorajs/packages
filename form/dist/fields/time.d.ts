import { DateTimeValueKind } from "../core/catalog/time.js";
import "../core/index.js";
import { BaseFieldProps } from "./fields.js";
//#region src/fields/time.d.ts
/** Default picker granularity in minutes. */
export declare const DEFAULT_TIME_STEP = 15;
export interface TimeFieldProps extends BaseFieldProps {
  /** Earliest / latest time (`"HH:mm"`): native `min`/`max` AND a model `timeRange` rule. */
  min?: string;
  /** Latest time (`"HH:mm"`); see `min`. */
  max?: string;
  /**
   * Minutes between picker slots and the native `step` (see {@link DEFAULT_TIME_STEP}).
   * @default 15
   */
  step?: number;
  /** Show times on a 12-hour clock in the picker list (default: the locale's preference). */
  hour12?: boolean;
  /**
   * Whether to show the slot picker button.
   * @default true
   */
  picker?: boolean;
}
/**
 * A time of day: a styled native `<input type="time">` (keyboard entry, the
 * platform's own spin fields) plus an optional slot list for pointer users.
 */
export declare function TimeField({ name, min, max, step, hour12, picker, ...rest }: TimeFieldProps): import("react/jsx-runtime").JSX.Element;
export interface DateTimeFieldProps extends BaseFieldProps {
  /** IANA zone (or fixed offset) the date and time are picked in (default: the browser's zone). */
  timeZone?: string;
  /**
   * Minutes between the time list's slots (see {@link DEFAULT_TIME_STEP}).
   * @default 15
   */
  step?: number;
  /**
   * How the value is stored, the DatePicker's `valueKind`: `zoned` (RFC 9557, the zone's offset and its id,
   * `"2026-07-01T09:30:00-04:00[America/New_York]"`) or `instant` (UTC, `"2026-07-01T13:30:00Z"`). A value saved before
   * value kinds (`"2026-07-01T09:30:00-04:00"`) reads as it is and is written in this shape at the next change;
   * `dateTimeValue` migrates stored ones.
   * @default "zoned"
   */
  valueKind?: DateTimeValueKind;
}
/**
 * A zoned date-time: the pickers kit's DatePicker at minute granularity in the
 * field's zone (a button showing the date and time, a calendar and a time list
 * in one surface), with the zone shown beside it. Until both the day and the
 * time are picked the field holds no value (a half date-time is not an instant).
 */
export declare function DateTimeField({ name, timeZone, step, valueKind, ...rest }: DateTimeFieldProps): import("react/jsx-runtime").JSX.Element;
/**
 * Most zones the old typed list rendered at once.
 * @deprecated The field now shows the pickers kit's `TimeZoneList`, which renders every zone (off-screen rows skip layout); kept only because the package exports it.
 */
export declare const TIMEZONE_LIST_LIMIT = 200;
/**
 * An IANA zone: a trigger showing the zone and its offset that opens the
 * pickers kit's searchable `TimeZoneList` (the primitives' inline combobox over
 * a grouped listbox; ↑/↓ and PageUp/PageDown move, Enter picks, typing filters,
 * the browser's zone listed first), plus a "Detect" button that picks the
 * browser's zone.
 */
export declare function TimezoneField({ name, ...rest }: BaseFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion