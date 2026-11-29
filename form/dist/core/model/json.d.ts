import { FormDef, FormDefJSON, Node } from "./types.js";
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
/**
 * Serialize a definition. Undefined members are dropped, so two definitions
 * that differ only by absent-vs-undefined keys serialize identically.
 * Throws {@link FormModelError} `not serializable` when `strict` and any escape exists.
 */
export declare function toJSON(def: FormDef, opts?: {
  strict?: boolean;
}): ToJSONResult;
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