import { Json } from "../core/model/types.js";
import "../core/index.js";
import { UseFieldOptions } from "../react/hooks.js";
import "../react/index.js";
import { AutoComplete } from "./autocomplete.js";
import { BaseFieldProps } from "./fields.js";
//#region src/fields/field-options.d.ts
/** Field-specific extras a catalog field adds to its model node. */
export interface FieldNodeExtras {
  options?: UseFieldOptions["options"];
  /** Widget presentation props recorded on the node (only the ones the author passed). */
  props?: Record<string, Json | undefined>;
}
/**
 * The options every catalog field forwards to `useField`: registration meta
 * (required / sensitive / emptyPolicy — one helper so no field can silently drop
 * one, which the audit found Textarea doing) plus the field's node in the
 * form's model: its widget `type`, label, rules and state rules.
 */
export declare function fieldOptions(props: Omit<BaseFieldProps, "name">, type: string, extras?: FieldNodeExtras): UseFieldOptions;
/** The native attributes every text-like control receives from {@link BaseFieldProps}; `fallbackAutoComplete` is the field's default token. */
export declare function nativeAttrs(p: Pick<BaseFieldProps, "autoComplete" | "maxLength" | "minLength" | "pattern" | "autoFocus">, fallbackAutoComplete?: AutoComplete): {
  autoComplete: AutoComplete | undefined;
  maxLength: number | undefined;
  minLength: number | undefined;
  pattern: string | undefined;
  autoFocus: boolean | undefined;
};
//#endregion