import { IsoDate } from "../core/date.js";
import { RecurrenceEnd, RecurrenceFrequency, RecurrencePhrases } from "../core/recurrence.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/ui/recurrence-editor.d.ts
/** The frequency select's extra option meaning "no rule" (value ""). */
declare const NO_REPEAT = "none";
type FrequencyChoice = RecurrenceFrequency | typeof NO_REPEAT;
/** How many upcoming dates the preview lists by default. */
export declare const RECURRENCE_PREVIEW_COUNT = 5;
/** Every visible string of the editor; pass a partial to translate or reword. */
export interface RecurrenceEditorLabels {
  readonly repeat: string;
  readonly frequency: Readonly<Record<FrequencyChoice, string>>;
  readonly every: string;
  /** Unit after the interval input, by frequency and plural category of the interval. */
  readonly unit: (freq: RecurrenceFrequency, plural: Intl.LDMLPluralRule) => string;
  readonly onDays: string;
  readonly monthlyOn: string;
  readonly ends: string;
  readonly end: Readonly<Record<RecurrenceEnd, string>>;
  readonly occurrencesSuffix: string;
  readonly endDate: string;
  readonly next: string;
  readonly customRule: string;
}
/** English editor labels (the default). */
export declare const ENGLISH_RECURRENCE_LABELS: RecurrenceEditorLabels;
/** What a custom frequency control receives (see `RecurrenceEditorProps.renderFrequencySelect`). */
export interface RecurrenceFrequencySelectProps {
  /** The id the "Repeat" caption's `<label htmlFor>` points at; put it on the control. */
  readonly id: string;
  /**
   * The id of the "Repeat" caption itself. A control that is not a labelable element (a
   * `role="combobox"` div such as the collections `Select` trigger) is not named by
   * `<label htmlFor>`, so put this on its `aria-labelledby`.
   */
  readonly labelId: string;
  /** The chosen option: `"none"` (does not repeat) or a frequency. */
  readonly value: string;
  /** Every option in display order, already labelled. */
  readonly options: readonly {
    readonly value: string;
    readonly label: string;
  }[];
  /** Call when an option is chosen, with its value; the editor updates the rule. */
  readonly onChange: (value: string) => void;
  /** Whether the editor is disabled, so the control should be too. */
  readonly disabled: boolean;
}
export interface RecurrenceEditorProps {
  /** Controlled RRULE value without the `RRULE:` prefix; `""` means "does not repeat". Leave undefined for uncontrolled. */
  readonly value?: string;
  /**
   * Initial rule when uncontrolled; `""` does not repeat.
   * @default ""
   */
  readonly defaultValue?: string;
  /** Called on every change, with the canonical RRULE value (`""` when it does not repeat). */
  readonly onChange?: (value: string) => void;
  /** The event's first date: drives defaults, the monthly choices and the preview. */
  readonly start: IsoDate;
  /** BCP 47 locale for the weekday and month names and the preview dates; default the host's. */
  readonly locale?: string;
  /** The form's strings to override; the rest stay {@link ENGLISH_RECURRENCE_LABELS}. */
  readonly labels?: Partial<RecurrenceEditorLabels>;
  /**
   * Sentence frame of the summary line (English by default).
   * @default `ENGLISH_RECURRENCE_PHRASES`
   */
  readonly phrases?: RecurrencePhrases;
  /**
   * Upcoming dates in the preview; 0 hides it.
   * @default 5
   */
  readonly previewCount?: number;
  /**
   * Whether the form is disabled.
   * @default false
   */
  readonly disabled?: boolean;
  /** Extra classes for the editor's root. */
  readonly className?: string;
  /** Draws the frequency control instead of the built-in select (e.g. a bottom-sheet picker on phones). */
  readonly renderFrequencySelect?: (props: RecurrenceFrequencySelectProps) => ReactNode;
  /** Extra text after the summary line (e.g. the time zone the dates are in). */
  readonly summaryNote?: ReactNode;
}
/**
 * A compact repeat-rule form (frequency, interval, weekdays, monthly mode,
 * end) with a live summary and the next dates. Emits a canonical RRULE value on
 * every change; an unparseable incoming value is shown verbatim and replaced
 * only when the user picks a frequency.
 */
export declare function RecurrenceEditor({ value: controlled, defaultValue, onChange: onChangeProp, start, locale: localeProp, labels: labelPatch, phrases, previewCount, disabled, className, renderFrequencySelect, summaryNote }: RecurrenceEditorProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};