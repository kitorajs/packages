import { ReactNode } from "react";
import { LabelSlotProps } from "@kitora/form/fields";
import { RenderHelp } from "@kitora/form/react";
//#region src/ui/field-settings.d.ts
/** A field's help as data (the form kit's `FieldHelp`: a title, a body, sections, links; texts may be `{ t, default }`). */
export type AuthFieldHelp = NonNullable<LabelSlotProps["help"]>;
/** Where help shows: `popover` (a "?" beside the label) or `inline` (under the field). */
export type AuthHelpDisplay = NonNullable<LabelSlotProps["helpDisplay"]>;
/** What an app may change on one field of an auth screen; anything left out keeps the screen's own. */
export interface AuthFieldSettings extends LabelSlotProps {
  /** The field's label. */
  readonly label?: ReactNode;
  /** The line under the field (its hint); an error still replaces it while shown. */
  readonly description?: ReactNode;
  /** The input's placeholder. */
  readonly placeholder?: string;
}
/** The settings of an auth screen's fields, keyed by its field names (`email`, `password`, `name`, `slug`…). */
export type AuthFields<K extends string> = Readonly<Partial<Record<K, AuthFieldSettings>>>;
/** The props a screen takes to change its fields and how their help draws. */
export interface AuthFieldsProps<K extends string> {
  /** Per field: its label, the line under it, a placeholder, its help and label-row slots. */
  readonly fields?: AuthFields<K>;
  /** Draws every field's help on this screen yourself (under a field's own `renderHelp`). */
  readonly renderHelp?: RenderHelp;
  /** Where every field's help on this screen shows (under a field's own `helpDisplay` or its help's `display`). */
  readonly helpDisplay?: AuthHelpDisplay;
}
/** The label-row slots and help of one field's settings, to spread on `AuthField` or a form kit field. */
export declare function fieldSlots(settings: AuthFieldSettings | undefined): LabelSlotProps;
/**
 * The `AuthField` props for one field: the app's label and line under it over the screen's own, and the slots and help.
 * Spread on an `AuthField` (give it `name` for a help hook) or a field preset such as `NewPasswordField`.
 */
export declare function authFieldProps(settings: AuthFieldSettings | undefined, own: {
  readonly label: ReactNode;
  readonly hint?: ReactNode;
}): LabelSlotProps & {
  label: ReactNode;
  hint?: ReactNode;
};
//#endregion