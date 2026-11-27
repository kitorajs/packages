import { FieldNode, Json, JsonObject } from "../core/model/types.js";
import "../core/index.js";
//#region src/sources/ui-schema.d.ts
/** A uiSchema level: `ui:` keys plus one nested uiSchema per property. */
export type UiSchema = Readonly<Record<string, unknown>>;
/** Our `ui:` keys. Canonical list. */
export declare const UI_KEYS: readonly ["ui:widget", "ui:order", "ui:label", "ui:description", "ui:placeholder", "ui:options", "ui:layout", "ui:disabled", "ui:readonly", "ui:hidden"];
/** One of {@link UI_KEYS}: a uiSchema key the mapper reads. */
export type UiKey = (typeof UI_KEYS)[number];
/** RJSF `ui:` keys → ours (documented mapping; same-named keys need no entry). */
export declare const RJSF_UI_KEYS: Readonly<Record<string, UiKey>>;
/** RJSF widget names → our widget registry types. `hidden` becomes `ui:hidden`. */
export declare const RJSF_WIDGETS: Readonly<Record<string, string>>;
/** The `ui:` settings of one level, normalized from either spelling. */
export interface UiSettings {
  widget?: string;
  order?: string[];
  label?: string;
  description?: string;
  placeholder?: string;
  options?: JsonObject;
  span?: Json;
  disabled?: boolean;
  readOnly?: boolean;
  hidden?: boolean;
}
/** Read the `ui:` keys of one level (RJSF spellings mapped). */
export declare function uiSettings(ui: UiSchema | undefined): UiSettings;
/** The nested uiSchema of property `key`. */
export declare function uiChild(ui: UiSchema | undefined, key: string): UiSchema | undefined;
/** The wildcard in `ui:order`: every key not listed explicitly, in schema order. */
export declare const UI_ORDER_REST = "*";
/** Order `keys` by `ui:order` (unknown names in the order are ignored). */
export declare function orderKeys(keys: readonly string[], order: readonly string[] | undefined): string[];
/** Apply one level's settings to a field node (in place; returns it). */
export declare function applyUi(node: FieldNode, s: UiSettings): FieldNode;
//#endregion