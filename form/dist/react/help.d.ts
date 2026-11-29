import { FieldHelp, FieldNode, HelpDisplay } from "../core/model/types.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/react/help.d.ts
/** What a help render hook receives for one field. */
export interface HelpRenderContext {
  /** The field's path (its native `name`). */
  name: string;
  /** The field's label, as given. */
  label?: ReactNode;
  /** The field's help data, if it has any. */
  help?: FieldHelp;
  /** The definition's node, for a field drawn by `AutoForm` / `AutoFields` (inside `AutoFields` its name is relative, `.x`: compare `name` for the path). */
  node?: FieldNode;
  /** Where the help shows for this field (resolved through the three levels). */
  display: HelpDisplay;
  /** What the next level down draws (the form's hook under a field's, the app's under the form's, the built-in "?" button or inline help last; `null` for a field without help). */
  defaultRender: () => ReactNode;
}
/**
 * Draws a field's help: return the node (beside the label for `popover`, under the field for `inline`), `null` to draw
 * nothing, or `ctx.defaultRender()` for what the level below would draw. Called for every field, with or without help data,
 * so a hook can also add help to fields that carry none.
 */
export type RenderHelp = (ctx: HelpRenderContext) => ReactNode;
/** The form's choice for its fields' help. */
export interface FormHelpConfig {
  /** Draws each field's help (see {@link RenderHelp}). */
  renderHelp?: RenderHelp;
  /** Where the help of the form's fields shows. */
  helpDisplay?: HelpDisplay;
}
/** The nearest form's help choice (empty outside one). */
export declare function useFormHelp(): FormHelpConfig;
/** Sets the help choice for the fields below; nests, only the values given override the parent's. */
export declare function FormHelpProvider({ renderHelp, helpDisplay, children }: FormHelpConfig & {
  /** The fields that read it. */
  children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion