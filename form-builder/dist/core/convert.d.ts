import { BuilderDoc, IdFactory } from "./types.js";
import { FormDef, FormDefJSON, ModelRegistry } from "@kitora/form/core";
//#region src/core/convert.d.ts
/** The engine definition for a document. */
export declare function toFormDef(doc: BuilderDoc): FormDef;
/** Wrap a definition's nodes for the canvas; members other than `fields` go to `extras`. */
export declare function fromFormDef(def: FormDef, newId: IdFactory): BuilderDoc;
/** What `exportJSON` returns: the definition JSON and the escape hatches the engine reported. */
export interface ExportResult {
  readonly json: FormDefJSON;
  readonly text: string;
  /** Paths of non-serializable members (an imported `$fn`); empty for anything built in the builder. */
  readonly nonSerializable: readonly string[];
}
/** Serialize a document as the engine's JSON definition, pretty-printed. */
export declare function exportJSON(doc: BuilderDoc): ExportResult;
/** What the import check needs: the registry the runtime will use and the widget types the renderer knows. */
export interface ImportOptions {
  readonly registry: ModelRegistry;
  readonly widgetTypes?: readonly string[];
  readonly loaders?: readonly string[];
}
/** The result of `importJSON`: the wrapped document, or the reason the text was rejected. */
export type ImportResult = {
  readonly ok: true;
  readonly doc: BuilderDoc;
} | {
  readonly ok: false;
  readonly error: string;
};
/** Parse and validate JSON text as an engine definition, then wrap it. Never throws. */
export declare function importJSON(text: string, opts: ImportOptions, newId: IdFactory): ImportResult;
//#endregion