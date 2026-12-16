import { FieldHelp } from "../core/model/types.js";
import "../core/index.js";
import { BaseFieldProps } from "./fields.js";
import { ReactNode } from "react";
import { ChoiceCardDescriptionLines } from "@kitora/ui/choice-card";
//#region src/fields/choice.d.ts
/** An option of a choice field. `description`/`meta`/`icon` are shown by radio cards (and as hints elsewhere). */
export interface ChoiceOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  /** Right-aligned detail on a card (a price, a badge). */
  meta?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** The heading the option sits under in the cards fields; consecutive options of one group share a heading (as in the sheet select and the collections listbox). */
  group?: string;
  /**
   * The option's longer help, as data (like a field's `help`): the cards fields draw it as a "?" at the card's top end,
   * outside the radio or checkbox (not part of its name; pressing it does not pick the card). Named "About {label}".
   */
  help?: FieldHelp;
}
/** From this many options the multi-select shows a filter box and a "Select all" row. */
export declare const MULTI_SELECT_LONG_LIST = 8;
export interface MultiSelectFieldProps extends BaseFieldProps {
  /** The options to choose from. */
  options: ChoiceOption[];
  /** Most values that may be chosen (a `maxItems` model rule; further options are disabled at the limit). */
  max?: number;
  /** Show the filter box and "Select all" (default: from {@link MULTI_SELECT_LONG_LIST} options). */
  searchable?: boolean;
}
/**
 * Many values from a static list. Chips in the trigger (each removable with
 * its × button); the popup (a bottom sheet below `md`) is the collections
 * kit's multiple-selection `Listbox`. Keys: ArrowDown/Enter/Space on the
 * trigger opens; in the list ↑/↓/Home/End and typeahead move, Space/Enter
 * toggle, Shift+↑/↓ extend, Ctrl/Cmd+A toggles all, Escape closes and returns
 * focus to the trigger.
 */
export declare function MultiSelectField({ name, options, max, searchable, ...rest }: MultiSelectFieldProps): import("react/jsx-runtime").JSX.Element;
export interface CheckboxGroupFieldProps extends BaseFieldProps {
  /** The options, one checkbox each. */
  options: ChoiceOption[];
  /** Fewest / most values (model `minItems` / `maxItems` rules). */
  min?: number;
  /** Most values that may be checked (a model `maxItems` rule). */
  max?: number;
  /** Error shown below `min`, in place of the default count message. */
  minMessage?: string;
  /** Error shown above `max`, in place of the default count message. */
  maxMessage?: string;
  /**
   * An "Other" choice with free text: checking it adds `value` (default
   * `"other"`) and shows a text field bound to `name` (a sibling path, e.g.
   * `"interestsOther"`), required while "Other" is checked.
   */
  other?: {
    name: string;
    label?: string;
    value?: string;
    placeholder?: string;
  };
  /** Lay the boxes out in a row (short lists) instead of a column. */
  inline?: boolean;
}
/** Default value an "Other" checkbox adds to the list. */
export declare const OTHER_VALUE = "other";
/**
 * Many values as checkboxes inside a `<fieldset>`/`<legend>`. Each box is a
 * native-labelled checkbox; Tab moves between them, Space toggles.
 */
export declare function CheckboxGroupField({ name, options, min, max, minMessage, maxMessage, other, inline, ...rest }: CheckboxGroupFieldProps): import("react/jsx-runtime").JSX.Element;
export interface RadioCardsFieldProps extends BaseFieldProps {
  /** The options, one card each; an option's `group` puts it under that heading. */
  options: ChoiceOption[];
  /**
   * Cards per row from `sm` up (1–4); one column on phones. With groups, each group's cards.
   * @default 3
   */
  columns?: 1 | 2 | 3 | 4;
  /** Show the filter box above the cards (default: from {@link MULTI_SELECT_LONG_LIST} options, like the multi-select's). */
  searchable?: boolean;
  /** Clamp every card's description to this many lines (whole text kept for screen readers and in a tooltip). Unset, descriptions wrap in full. */
  descriptionLines?: ChoiceCardDescriptionLines;
}
/**
 * One value from rich option cards (title, description, meta such as a price, icon), drawn by `@kitora/ui`'s
 * `ChoiceCardGroup type="radio"`: the primitives' radio group gives the keys (one tab stop, arrows move and select,
 * disabled cards skipped, RTL flips ← →) and posts the value itself, so the shell does not post it again.
 */
export declare function RadioCardsField({ name, options, columns, searchable, descriptionLines, ...rest }: RadioCardsFieldProps): import("react/jsx-runtime").JSX.Element;
export interface CheckboxCardsFieldProps extends BaseFieldProps {
  /** The options, one card each; an option's `group` puts it under that heading. */
  options: ChoiceOption[];
  /**
   * Cards per row from `sm` up (1–4); one column on phones. With groups, each group's cards.
   * @default 3
   */
  columns?: 1 | 2 | 3 | 4;
  /** Show the filter box above the cards (default: from {@link MULTI_SELECT_LONG_LIST} options, like the multi-select's). */
  searchable?: boolean;
  /** Clamp every card's description to this many lines (whole text kept for screen readers and in a tooltip). Unset, descriptions wrap in full. */
  descriptionLines?: ChoiceCardDescriptionLines;
}
/**
 * Several values from rich option cards: `@kitora/ui`'s `ChoiceCardGroup type="checkbox"` (every card a tab stop,
 * Space toggles). The value is `string[]` in option order; the shell posts it as `name.0`, `name.1`, like
 * `CheckboxGroupField`, so the cards carry no `name` of their own.
 */
export declare function CheckboxCardsField({ name, options, columns, searchable, descriptionLines, ...rest }: CheckboxCardsFieldProps): import("react/jsx-runtime").JSX.Element;
/** Segmented controls are for 2–5 options; more belong in a select or radio cards. */
export declare const SEGMENTED_MAX_OPTIONS = 5;
/**
 * One value from 2–5 options as a segmented control: @kitora/ui's SegmentedControl with radio semantics (the
 * primitive RadioGroup: one tab stop, arrows and Home/End move AND select, Space selects the focused option).
 */
export declare function SegmentedField({ name, options, ...rest }: BaseFieldProps & {
  /** The options, one segment each; keep to 2–5 (`SEGMENTED_MAX_OPTIONS`). */
  options: ChoiceOption[];
}): import("react/jsx-runtime").JSX.Element;
//#endregion