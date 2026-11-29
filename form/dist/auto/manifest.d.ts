import { FormDef } from "../core/model/types.js";
import "../core/index.js";
import { FieldDescriptor } from "./types.js";
import { ReactNode } from "react";
//#region src/auto/manifest.d.ts
/** Non-serializable presentation for a field, by node name. */
export type Presentation = Map<string, {
  label?: ReactNode;
  description?: ReactNode;
  labelAddon?: ReactNode;
  labelEnd?: ReactNode;
}>;
/** Convert a manifest to a definition plus its ReactNode presentation. Logs a deprecation (AutoForm calls it once per mount). */
export declare function fromManifest<T>(fields: readonly FieldDescriptor[]): {
  def: FormDef<T>;
  presentation: Presentation;
};
//#endregion