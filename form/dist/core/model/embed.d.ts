import { FormDef, GroupNode, Text } from "./types.js";
//#region src/core/model/embed.d.ts
/**
 * A run-time definition's fields as one `group` node at `path` (relative, `.values`, or absolute, `values`), to put in
 * another form's model: `<AutoFields>` registers it on the enclosing form's store, a server puts it in its own
 * definition. Throws a `FormModelError` for a definition with steps or templates.
 */
export declare function embedDef(def: Pick<FormDef<unknown>, "fields" | "templates">, path: string, opts?: {
  label?: Text;
}): GroupNode;
//#endregion