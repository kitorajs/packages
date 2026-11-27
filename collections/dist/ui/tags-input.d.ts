import { TagRules } from "../core/tags.js";
import "../core/index.js";
import { FocusEventHandler } from "react";
//#region src/ui/tags-input.d.ts
export interface TagsInputProps extends TagRules {
  /** Controlled tags; leave undefined to let the input keep its own, seeded by `defaultValue`. */
  readonly value?: readonly string[];
  /** Tags at the start when uncontrolled. @default [] */
  readonly defaultValue?: readonly string[];
  /** Called when the tags change, with the new list. */
  readonly onChange?: (tags: string[]) => void;
  /** Called with text that was not added (a duplicate, over `max`, or failed `validate`). */
  readonly onReject?: (rejected: string[]) => void;
  /** Known tags offered while typing. */
  readonly suggestions?: readonly string[];
  /** Text shown in the empty input; default a localised "Add a tag" prompt. */
  readonly placeholder?: string;
  /** Accessible name of the input when there is no visible label. */
  readonly "aria-label"?: string;
  /** Id of the element that names the input. */
  readonly "aria-labelledby"?: string;
  /** Help or error text ids for the input (a form field's description and message). */
  readonly "aria-describedby"?: string;
  /** The input's id (for a `<label htmlFor>`). */
  readonly id?: string;
  /** Whether the input and its chips are disabled. @default false */
  readonly disabled?: boolean;
  /** Whether to draw the field as invalid (`aria-invalid`). @default false */
  readonly invalid?: boolean;
  /** Called when focus enters the input. */
  readonly onFocus?: FocusEventHandler<HTMLInputElement>;
  /** Called when focus leaves the input, after a typed draft was committed (a form marks the field touched here). */
  readonly onBlur?: FocusEventHandler<HTMLInputElement>;
  /** Accessible name of a chip's remove button (default "Remove <tag>"); pass it to localise. */
  readonly removeLabel?: (tag: string) => string;
  /** Posts the tags with a surrounding `<form>`, one entry per tag (through the primitives' Combobox root); inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** The `form` the tags post into (a control outside the `<form>` element). */
  readonly form?: string;
  /** Whether a surrounding `<form>` refuses to submit while there is no tag. */
  readonly required?: boolean;
  /** Class names for the field around the chips and the input. */
  readonly className?: string;
}
/** See the file header. */
export declare function TagsInput({ value, defaultValue, onChange, onReject, suggestions, placeholder: placeholderProp, id, disabled, invalid, name, form, required, onFocus, onBlur, removeLabel: removeLabelProp, className, delimiters, unique, max, validate, ...aria }: TagsInputProps): import("react/jsx-runtime").JSX.Element;
//#endregion