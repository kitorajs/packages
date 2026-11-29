import { Responsive, Span } from "./layout-model.js";
import { LabelPlacement } from "./field-config.js";
import { LabelSlotProps } from "./field-help.js";
import { ReactNode } from "react";
//#region src/fields/field-shell.d.ts
export interface FieldShellProps extends LabelSlotProps {
  /** Field id / control association. */
  htmlFor: string;
  /** Label text; with `group` it becomes the fieldset's legend. */
  label?: ReactNode;
  /** Help text under the label, linked to the control through `aria-describedby`. */
  description?: ReactNode;
  /** Whether to show the required marker after the label. */
  required?: boolean;
  /** Error message shown under the control (role=alert); it replaces the description as the described-by target. */
  error?: string;
  /** Warning message shown under the control; it does not block submit. */
  warning?: string;
  /** Whether an async rule is checking the field: shows a spinner and marks the control `aria-busy`. */
  validating?: boolean;
  /** Grid columns the field spans in the form layout, per breakpoint. */
  span?: Responsive<Span>;
  /** Render the label inline after the control (checkbox/switch) instead of above. */
  inlineLabel?: boolean;
  /** Override the context label placement for this one field. */
  labelPlacement?: LabelPlacement;
  /** Static value rendered instead of the control when the field config is `readOnly` (B13). */
  readOnlyContent?: ReactNode;
  /** The field is inactive in the model (hidden by `visibleIf` / an inactive branch) — render nothing. */
  hidden?: boolean;
  /** The model marks the field read-only (`readOnlyIf`, a mirror) — show the static value like view mode. */
  readOnly?: boolean;
  /**
   * What the field posts in a native `<form>` submit: its canonical
   * `value` under `name` (the resolved dot path). `native: true` means the
   * control itself carries the `name` (a text input), so hidden inputs are only
   * rendered when it is swapped for the read-only view (`readOnlyIf` is
   * "shown, still sent"). Otherwise (custom controls: select, checkbox, date,
   * codec…) hidden inputs always carry the value. A hidden field posts nothing.
   */
  submitAs?: {
    name: string;
    value: unknown;
    native?: boolean;
  };
  /**
   * The control is a GROUP of inputs (checkbox group, radio cards,
   * matrix…): the field renders as `<fieldset>` + `<legend>` (the legend names
   * every input inside), and the fieldset carries `aria-describedby` for the
   * description/error. `htmlFor` then becomes the fieldset id.
   */
  group?: boolean;
  /** The control. */
  children: ReactNode;
}
/**
 * The chrome around every field: label, required marker, description, error,
 * warning and validating state, with the a11y wiring, the layout span, the
 * read-only view and the hidden inputs for a native submit.
 */
export declare function FieldShell({ htmlFor, label, labelAddon, labelEnd, help, renderHelp, helpDisplay, description: descriptionProp, required, error, warning, validating, span, inlineLabel, labelPlacement, readOnlyContent, hidden, readOnly, submitAs, group, children }: FieldShellProps): import("react/jsx-runtime").JSX.Element | null;
/**
 * A group title with an addon on its line: the title text in a span the fieldset points `aria-labelledby` at, so the
 * group's name stays the title alone, and the addon (a help button) after it. Goes inside the `<legend>`.
 */
export declare function LegendWithAddon({ textId, addon, end, children }: {
  /** Id of the span that holds the title text; the fieldset's `aria-labelledby`. */
  textId: string;
  /** What follows the title on its line. */
  addon: ReactNode;
  /** What sits at the far end of the line. */
  end?: ReactNode;
  /** The title (and the required marker). */
  children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Id of the visible label FieldShell renders for control `id`. A control that
 * is not a labelable element (a contenteditable editor, a map) cannot be named
 * by `<label for>`; it points `aria-labelledby` here instead.
 */
export declare function labelIdOf(id: string): string;
/** aria-describedby target id for a field (error wins over description). `id` is the field DOM id (`FieldApi.id`), not the bare name. */
export declare function describedBy(id: string, error?: string, description?: ReactNode): string | undefined;
/**
 * Hidden inputs posting `value` under `name` with the shared encoding
 * (`formEntries`: `price.amount`, `tags.0`, booleans as `"true"`), so a native
 * submit decodes to the same nested value the store holds. Blobs cannot be put
 * in a hidden input and are skipped (a file needs a real file input).
 */
export declare function NativeValue({ name, value }: {
  /** Field path the value posts under; nested parts extend it (`price.amount`). */
  name: string;
  /** Value to encode into hidden inputs. */
  value: unknown;
}): import("react/jsx-runtime").JSX.Element;
/** What an adornment function sees (N11 suffix by validity). */
export interface AdornmentState {
  /** Filled and no current issue on the field (validation runs on change by default, so it follows typing). */
  valid: boolean;
  /** The field's current value. */
  value: unknown;
}
/** A prefix / suffix: static content, or content computed from the field's own state (a check once the format passes). */
export type Adornment = ReactNode | ((state: AdornmentState) => ReactNode);
/**
 * Resolve a field's `prefix` / `suffix` (N11). A function adornment never
 * resolves to `undefined`: `TextChrome` would drop the slot and remount the
 * input mid-typing, so "nothing" is `null` and the slot stays.
 */
export declare function useAdornments(path: string, value: unknown, prefix: Adornment | undefined, suffix: Adornment | undefined): {
  prefix?: ReactNode;
  suffix?: ReactNode;
};
/** Share of `maxLength` from which the character counter is announced to screen readers (at 90% and at the limit). */
export declare const COUNTER_ANNOUNCE_RATIO = 0.9;
export interface TextChromeProps {
  /** Rendered before the control (currency sign, protocol…). */
  prefix?: ReactNode;
  /** Rendered after the control (unit, domain…). */
  suffix?: ReactNode;
  /** Show `length / maxLength` under the control. */
  counter?: boolean;
  /** Current character count shown by the counter. */
  length: number;
  /** Character limit; the counter shows `length / maxLength` and announces near it. */
  maxLength?: number;
  /** The text control. */
  children: ReactNode;
}
/**
 * Presentation around a text-like control: prefix/suffix adornments
 * and a character counter. The visible counter is `aria-hidden`; a separate
 * polite live region speaks only from {@link COUNTER_ANNOUNCE_RATIO} of the
 * limit, so typing is not narrated on every keystroke.
 */
export declare function TextChrome({ prefix, suffix, counter, length, maxLength, children }: TextChromeProps): import("react/jsx-runtime").JSX.Element;
/**
 * ARIA 1.2 combobox: announces how many options a search produced, politely,
 * in a visually hidden status region — a sighted user sees the list, a screen-reader
 * user hears "4 results". Empty while loading (the loading line speaks then).
 */
export declare function ResultCount({ count, loading }: {
  /** Number of options the search produced. */
  count: number;
  /**
   * Whether the search is still loading; the region stays empty meanwhile.
   * @default false
   */
  loading?: boolean;
}): import("react/jsx-runtime").JSX.Element;
//#endregion