import "./definition.js";
import { ChoiceOption } from "./views.js";
//#region src/imperative/sugar.d.ts
interface SugarCopy {
  readonly title: string;
  readonly description?: string;
}
/** `confirm()` input: resolves true on the confirm action, false on cancel or dismissal. */
export interface ConfirmOptions extends SugarCopy {
  /** Default the `confirm` message ("Confirm"). */
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  /** Styles the action as destructive. Default false. */
  readonly destructive?: boolean;
}
/** `alert()` input: resolves once the alert closes, acknowledged or dismissed. */
export interface AlertOptions extends SugarCopy {
  readonly okLabel?: string;
}
/** `prompt()` input: resolves the submitted string, or undefined when cancelled or dismissed. */
export interface PromptOptions extends SugarCopy {
  /** Accessible input label; default the title. */
  readonly label?: string;
  readonly defaultValue?: string;
  readonly placeholder?: string;
  readonly submitLabel?: string;
  readonly cancelLabel?: string;
  /** A message when the value is not acceptable, else null. Default: accept anything. */
  readonly validate?: (value: string) => string | null;
}
/** `choose()` input: resolves one of `options`' keys, or undefined when cancelled or dismissed. */
export interface ChooseOptions<K extends string> extends SugarCopy {
  /** The answers, in display order. The result is one of their keys. */
  readonly options: readonly ChoiceOption<K>[];
  readonly cancelLabel?: string;
}
//#endregion
export {};