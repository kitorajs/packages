import { FieldHelp, FieldNode, HelpDisplay } from "../core/model/types.js";
import "../core/index.js";
import { RenderHelp } from "../react/help.js";
import "../react/index.js";
import { FieldHelpDefaults } from "./field-config.js";
import { ReactNode } from "react";
//#region src/fields/field-help.d.ts
/** The label-row slots and the help settings every styled field takes (and passes to `FieldShell`). */
export interface LabelSlotProps {
  /**
   * Any node on the label's line, right after the label text and the required marker and outside the `<label>` (a help
   * button, a "Beta" badge, a "Why?" link, a counter). The control's accessible name stays the label alone.
   */
  labelAddon?: ReactNode;
  /** Any node at the far end of the label's line ("Forgot password?", "Generate"), outside the `<label>`. */
  labelEnd?: ReactNode;
  /** The field's help as data: drawn as a "?" beside the label (or inline under the field), and kept in the form's model. */
  help?: FieldHelp;
  /** Draws this field's help yourself (over the form's and the app's); see `RenderHelp`. */
  renderHelp?: RenderHelp;
  /** Where this field's help shows: `popover` (a "?" beside the label) or `inline` (under the field, in place of the description). */
  helpDisplay?: HelpDisplay;
}
/** Picks the label-row slots and help settings out of a field's props, to spread on `FieldShell`. */
export declare function labelSlotsOf(p: LabelSlotProps): LabelSlotProps;
/** The definition's node of the field being drawn (set by AutoForm / AutoFields), for a help render hook. */
export declare const FieldNodeContext: import("react").Context<FieldNode | undefined>;
export interface FieldHelpButtonProps {
  /** The help, as data. */
  help: FieldHelp;
  /** The field's label text, for the button's default name ("About {label}"); without it the help's title. */
  fieldLabel?: ReactNode;
  /** Classes on the button. */
  className?: string;
  /** Defaults under the data's own settings (an app's `FieldConfigProvider helpProps` by default). */
  defaults?: FieldHelpDefaults;
}
/** A field's help as a help button and panel (`ContextualHelp`), from data a definition can hold. */
export declare function FieldHelpButton({ help, fieldLabel, className, defaults }: FieldHelpButtonProps): import("react/jsx-runtime").JSX.Element;
/**
 * A title that is not a `<label>` (a group's heading, a display's caption) with the label-row slots: the title, then the
 * help and `labelAddon`, `labelEnd` at the far end; inline help goes under it. `titleId` lets a group point
 * `aria-labelledby` at the title text alone.
 */
export declare function GroupTitle({ name, label, titleId, className, ...slots }: LabelSlotProps & {
  /** The path the help is for (passed to a render hook). */
  name: string;
  /** The title. */
  label: ReactNode;
  /** Id on the span that holds the title text. */
  titleId?: string;
  /** Classes on the row. */
  className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Resolves a field's help through the three levels (field, form, app) and draws it: the node for the label row
 * (`popover`) or for under the field (`inline`), or nothing.
 */
export declare function useResolvedHelp(p: LabelSlotProps & {
  name: string;
  label?: ReactNode;
}): {
  display: HelpDisplay;
  node: ReactNode;
};
//#endregion