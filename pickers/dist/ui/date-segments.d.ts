import { IsoDate } from "../core/date.js";
import { IsoTime } from "../core/time.js";
import { FieldShape } from "../core/segments.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/ui/date-segments.d.ts
export interface DateSegmentsProps {
  /** Which segments the field has: date and/or time, seconds, the clock, and the period unit. */
  readonly shape: FieldShape;
  /** The date part: a day, or the first day of the period a period field (`shape.unit`) holds. */
  readonly date: IsoDate | null;
  /** The time part (null = empty). */
  readonly time: IsoTime | null;
  /** Called when a typed or stepped segment changes the value, with the new date and time parts. */
  readonly onValue: (value: {
    date: IsoDate | null;
    time: IsoTime | null;
  }) => void;
  /** BCP 47 locale for the segment order and separators; default the host's. */
  readonly locale?: string;
  /** Whether the field is disabled. */
  readonly disabled?: boolean;
  /** Whether the field shows its value but cannot be edited. */
  readonly readOnly?: boolean;
  /** Marks the field invalid (out of range, disabled day…). */
  readonly invalid?: boolean;
  /** Accessible name for the segment group. */
  readonly "aria-label"?: string;
  /** Id of the element that describes the field (a hint or an error). */
  readonly "aria-describedby"?: string;
  /** Id for the segment group. */
  readonly id?: string;
  /** Extra classes for the field shell. */
  readonly className?: string;
  /** Trailing controls (calendar or clock button, clear). */
  readonly end?: ReactNode;
  /** Default value an empty year starts from when stepped (today's year). */
  readonly referenceYear?: number;
  /** "Today" for the T key and for + / − on an empty field; default the host clock. */
  readonly today?: IsoDate;
  /** Handles pasted text (a picker parses it and may fill both ends of a range); return true when it did. */
  readonly onPasteText?: (text: string) => boolean;
}
/** A locale-ordered row of spinbutton segments, the view of `useDateField` (see its header). Public for a field of your own; the named fields (`DateInput`, `DatePicker.Field`) are built on it. */
export declare function DateSegments({ shape, date, time, onValue, locale, disabled, readOnly, invalid, id, className, end, referenceYear, today, onPasteText, ...aria }: DateSegmentsProps): import("react/jsx-runtime").JSX.Element;
//#endregion