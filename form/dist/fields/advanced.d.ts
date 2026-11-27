import { BaseFieldProps } from "./fields.js";
import { ReactNode } from "react";
//#region src/fields/advanced.d.ts
/** One locale tab of a `LocalizedField`: its code (the key in the value map) and the tab label. */
export interface LocaleOption {
  code: string;
  label: string;
}
/** A text field with one value per locale, edited through locale tabs; the value is a `{ [localeCode]: string }` map. */
export declare function LocalizedField({ name, locales, ...rest }: BaseFieldProps & {
  /** The locales to edit, one tab each; the first is active at start. */
  locales: LocaleOption[];
}): import("react/jsx-runtime").JSX.Element;
/** One insertable variable of a `MergeField`: the token written as `{{token}}` and its button label. */
export interface MergeVariable {
  token: string;
  label: string;
}
/** A textarea with buttons that insert `{{merge-variable}}` tokens at the caret, for templates such as emails. */
export declare function MergeField({ name, variables, rows, ...rest }: BaseFieldProps & {
  /** The variables offered as insert buttons above the textarea. */
  variables: MergeVariable[];
  /**
   * Visible text rows of the textarea.
   * @default 4
   */
  rows?: number;
}): import("react/jsx-runtime").JSX.Element;
/** An editable list of `{ key, value }` pairs bound to the form; blank rows are not submitted. */
export declare function KeyValueField({ name, ...rest }: BaseFieldProps): import("react/jsx-runtime").JSX.Element;
/** An OAuth-style connect action whose value is the connection token (`""` when not connected), with optional test and disconnect. */
export declare function ConnectionField({ name, connect, test, children, ...rest }: BaseFieldProps & {
  /** Called when the user clicks connect; resolves the token stored as the value. */
  connect: () => Promise<string>;
  /** Called when the user clicks test, with the token; resolves whether the connection works. Without it there is no test button. */
  test?: (token: string) => Promise<boolean>;
  /** Label of the connect button, in place of the default "Connect" message. */
  children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion