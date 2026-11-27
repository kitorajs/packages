import { IsoDate } from "../core/date.js";
import { IsoTime } from "../core/time.js";
import { FieldShape, LayoutPart, SegmentKind, SegmentValues } from "../core/segments.js";
import { ParseWords } from "../core/parse.js";
import "../core/index.js";
import { ClipboardEvent, HTMLAttributes, PointerEvent, RefCallback } from "react";
//#region src/react/use-date-field.d.ts
/** What a field reads aloud: each segment's name and the word for an empty one (the styled part passes the `pickers` catalog's). */
export interface DateFieldLabels {
  readonly segments: Readonly<Record<SegmentKind, string>>;
  readonly empty: string;
}
/** What `useDateField` takes: the field's shape, its value, and how it reads and speaks. */
export interface DateFieldOptions {
  /** What the field holds: a date, a period, a time or a date-time, and at which precision. */
  readonly shape: FieldShape;
  /** The date part: a day, or the first day of the period a period field holds. */
  readonly date: IsoDate | null;
  /** The time part, or null. */
  readonly time: IsoTime | null;
  /** Called when the value changes, with both parts (nulls once a segment is emptied). */
  readonly onValue: (value: {
    date: IsoDate | null;
    time: IsoTime | null;
  }) => void;
  /** Each segment's spoken name and the word for an empty one. */
  readonly labels: DateFieldLabels;
  /** BCP 47 tag; default the browser's. Drives the segment order, separators and clock. */
  readonly locale?: string;
  /** Whether the field is disabled. */
  readonly disabled?: boolean;
  /** Whether the value is shown but cannot be changed. */
  readonly readOnly?: boolean;
  /** Whether the field is marked invalid (`aria-invalid`). */
  readonly invalid?: boolean;
  /** Default value an empty year starts from when stepped (today's year). */
  readonly referenceYear?: number;
  /** "Today" for the T key and for + / − on an empty field; default the host clock. */
  readonly today?: IsoDate;
  /**
   * The key that sets today (matched without case). An empty string turns it off.
   * @default "t"
   */
  readonly todayKey?: string;
  /** Handles pasted text; return true when it did (the default reads one date in any accepted format). */
  readonly onPasteText?: (text: string) => boolean;
  /** Month and weekday words for the default paste reader; default English (`PARSE_WORDS`). */
  readonly words?: ParseWords;
}
/** One segment as the view draws it. */
export interface DateFieldSegment {
  readonly kind: SegmentKind;
  /** Position among the segments (not the layout parts). */
  readonly index: number;
  readonly value: number | undefined;
  /** The digits (or AM/PM) shown, or the placeholder when empty. */
  readonly text: string;
  readonly isPlaceholder: boolean;
}
/** A layout part with its React key: literal text or a segment. */
export type DateFieldPart = {
  readonly type: "literal";
  readonly key: string;
  readonly text: string;
} | {
  readonly type: "segment";
  readonly key: string;
  readonly segment: DateFieldSegment;
};
/** The spinbutton props of one segment, spread onto the element that draws it. */
export type DateFieldSegmentProps = HTMLAttributes<HTMLSpanElement> & {
  /** Registers the segment's element, for focus moves. */
  readonly ref: RefCallback<HTMLSpanElement>;
  /** The segment's kind (`year`, `month`, `day`, `hour`, …), for styling. */
  readonly "data-segment": SegmentKind;
  /** Present while the segment is empty and shows its placeholder. */
  readonly "data-placeholder": true | undefined;
};
/** What `useDateField` returns: the segments to draw and the props that make them spinbuttons. */
export interface DateFieldState {
  /** The locale's layout: segments and literal separators, in order. */
  readonly layout: readonly LayoutPart[];
  /** The layout parts to draw, each with its React key. */
  readonly parts: readonly DateFieldPart[];
  /** Each segment's current number (undefined while empty). */
  readonly values: SegmentValues;
  /** Whether the field shows a 12-hour clock (with a day period segment). */
  readonly hour12: boolean;
  /** Props for the segment at `index` (role, ARIA value, keys, paste, focus). */
  readonly segmentProps: (index: number) => DateFieldSegmentProps;
  /** Props for the element around the segments: a click on it focuses the first empty segment; paste anywhere is read. */
  readonly groupProps: {
    readonly onPointerDown: (e: PointerEvent<HTMLElement>) => void;
    readonly onPaste: (e: ClipboardEvent<HTMLElement>) => void;
  };
  /** Moves DOM focus to the segment at `index`. */
  readonly focusSegment: (index: number) => void;
}
/** The headless segment field (see file header). */
export declare function useDateField(options: DateFieldOptions): DateFieldState;
//#endregion