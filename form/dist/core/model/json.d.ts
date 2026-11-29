import { FormDef, FormDefJSON, Node } from "./types.js";
import { TranslateText } from "../messages.js";
import { ModelRegistry } from "./registry.js";
//#region src/core/model/json.d.ts
/** One escape hatch found by {@link toJSON}: where it is and which paths it reads. */
export interface NonSerializableEntry {
  at: string;
  deps: readonly string[];
}
/** What {@link toJSON} returns: the JSON definition and every escape hatch it could not serialize. */
export interface ToJSONResult {
  def: FormDefJSON;
  nonSerializable: NonSerializableEntry[];
}
/** Options of {@link toJSON}. */
export interface ToJSONOptions {
  /** Throw {@link FormModelError} `not serializable` when any escape exists. */
  strict?: boolean;
  /**
   * Localize the export: every `{ t, default }` text gets `default` = this function's translation (key kept, so a client
   * with its own lookup still uses it); no entry keeps the text as it is. The same function the form takes.
   */
  translate?: TranslateText;
  /** The locale `translate` is called with. @default "en" */
  locale?: string;
}
/**
 * Serialize a definition. Undefined members are dropped, so two definitions
 * that differ only by absent-vs-undefined keys serialize identically.
 * Throws {@link FormModelError} `not serializable` when `strict` and any escape exists.
 */
export declare function toJSON(def: FormDef, opts?: ToJSONOptions): ToJSONResult;
/** What `fromJSON` checks names against. Omit `loaders`/`widgetTypes` to skip those checks (e.g. a server without UI). */
export interface FromJSONOptions {
  registry: ModelRegistry;
  /** Names of the async loaders the runtime will supply. */
  loaders?: readonly string[];
  /** Widget types the renderer knows. */
  widgetTypes?: readonly string[];
}
/** Whether a help link's address is safe to render as a link: http(s), mailto, or relative (no `javascript:` or other scheme). */
export declare function isSafeHelpHref(href: string): boolean;
/**
 * Validate untrusted JSON and return it as a {@link FormDef}. Throws
 * {@link FormModelError} naming the first problem found.
 */
export declare function fromJSON(json: unknown, opts: FromJSONOptions): FormDef;
/** Every node list in a definition (fields + templates), for walkers that must see all of them. */
export declare function allNodeLists(def: FormDef): Node[][];
//#endregion