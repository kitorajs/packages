import { TimeZoneSource } from "../core/adapters.js";
import "../core/index.js";
import { PopoverAlign, PopoverSide } from "@kitora/overlay";
//#region src/ui/timezone-picker.d.ts
/** Every visible string of the picker; pass a partial to translate. */
export interface TimeZonePickerLabels {
  readonly trigger: string;
  readonly search: string;
  readonly detected: string;
  readonly empty: string;
}
/** English picker labels (the default). */
export declare const ENGLISH_TIME_ZONE_LABELS: TimeZonePickerLabels;
export interface TimeZonePickerProps {
  /** Controlled IANA zone id (`Europe/Berlin`); leave undefined for uncontrolled. */
  readonly value?: string;
  /** Initial zone when uncontrolled; default the host's detected zone. */
  readonly defaultValue?: string;
  /** Called when a zone is picked, with its IANA id. */
  readonly onChange?: (zone: string) => void;
  /** BCP 47 locale for the zone names and times; default the host's. */
  readonly locale?: string;
  /**
   * Where the zones (and the "Detected" row) come from: {@link intlTimeZoneSource} unless given.
   * @default `intlTimeZoneSource`
   */
  readonly zoneSource?: TimeZoneSource;
  /** Shorthand for a fixed list; wins over `zoneSource`'s list. */
  readonly zones?: readonly string[];
  /** The picker's strings to override; the rest stay {@link ENGLISH_TIME_ZONE_LABELS}. */
  readonly labels?: Partial<TimeZonePickerLabels>;
  /**
   * Which side of the trigger the popover opens on.
   * @default "bottom"
   */
  readonly side?: PopoverSide;
  /**
   * How the popover lines up with the trigger along `side`.
   * @default "start"
   */
  readonly align?: PopoverAlign;
  /**
   * Whether the trigger is disabled.
   * @default false
   */
  readonly disabled?: boolean;
  /** Extra classes for the trigger button. */
  readonly className?: string;
  /** The trigger's name before the zone it shows; default `labels.trigger` ("Time zone"). */
  readonly "aria-label"?: string;
}
/**
 * A searchable IANA time-zone picker (see file header). The trigger reads
 * "Berlin · UTC+02:00"; the list puts the host's detected zone first, then
 * every zone grouped by region with its long name, offset and local time now.
 */
export declare function TimeZonePicker({ value: controlled, defaultValue, onChange, locale, zones, zoneSource, labels: labelPatch, side, align, disabled, className, "aria-label": ariaLabel }: TimeZonePickerProps): import("react/jsx-runtime").JSX.Element;
export interface TimeZoneListProps {
  /** The current zone id (marked `aria-current`, active when the list opens); `""` for none. */
  readonly value: string;
  /** Receives the picked zone id (click, or Enter on the active row). */
  readonly onSelect: (zone: string) => void;
  /** BCP 47 locale for the zone names and times; default the host's. */
  readonly locale?: string;
  /** Shorthand for a fixed list; wins over `source`'s list. */
  readonly zones?: readonly string[];
  /**
   * Where the zones (and the "Detected" row) come from: {@link intlTimeZoneSource} unless given.
   * @default `intlTimeZoneSource`
   */
  readonly source?: TimeZoneSource;
  /** The list's strings to override; the rest stay {@link ENGLISH_TIME_ZONE_LABELS}. */
  readonly labels?: Partial<TimeZonePickerLabels>;
  /** Extra classes on the scrolling listbox (e.g. a taller list in a bottom sheet). */
  readonly listClassName?: string;
}
/**
 * The search box over the grouped zone listbox, without a trigger or overlay:
 * the body of {@link TimeZonePicker}, exported so a host with its own surface
 * (a form field's popover or bottom sheet) can show the same list. It is the
 * primitives' `Combobox` in its `inline` form (a search box in a popover or
 * dialog: the input is the search field, the list renders where it is put), so
 * the keys (↑ ↓ PageUp PageDown through the rows, Enter chooses, typing filters
 * and highlights the first match), the highlight and `aria-activedescendant`
 * are the one combobox's; this file keeps the zone index, the grouping, the
 * search and the rows' look.
 */
export declare function TimeZoneList({ value, onSelect, locale: localeProp, zones, source, labels: labelPatch, listClassName }: TimeZoneListProps): import("react/jsx-runtime").JSX.Element;
//#endregion