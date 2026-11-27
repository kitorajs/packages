import { ArrayNode, FieldNode, FormDef, Json, JsonObject, Node, OptionItem, Validator } from "../core/model/types.js";
import { StandardSchemaV1 } from "../core/standard-schema.js";
import "../core/index.js";
//#region src/sources/types.d.ts
/** Why a schema construct could not become a model node or rule. Canonical list. */
export declare const UNSUPPORTED_KINDS: readonly ["pipe", "refinement", "exclusive-bound", "union", "if", "type", "ref"];
/** One of {@link UNSUPPORTED_KINDS}: why a schema construct did not map. */
export type UnsupportedKind = (typeof UNSUPPORTED_KINDS)[number];
/**
 * One construct that did not map. `path` is the data path pattern (`items.sku`,
 * `""` for the root). The schema itself still validates it when it is attached
 * (`result.schema`); only the model (and so AutoForm) cannot show or enforce it.
 */
export interface Unsupported {
  path: string;
  kind: UnsupportedKind;
  reason: string;
}
/** Widget type of the placeholder node for an unmappable field: AutoForm renders unknown types as a visible alert. */
export declare const UNSUPPORTED_WIDGET = "unsupported";
/** Enums with at most this many options render as a radio group; more as a select. */
export declare const RADIO_MAX_OPTIONS = 3;
/** Per-path presentation overrides, keyed by data path pattern without row indexes (`notes`, `items`, `items.sku`). */
export interface NodeOverride {
  type?: string;
  label?: string;
  description?: string;
  placeholder?: string;
  props?: JsonObject;
  layout?: {
    span?: Json;
  };
  default?: Json;
}
/** Options every schema source takes. */
export interface SourceOptions {
  /** Presentation overrides per data path pattern, applied over what the source derives. */
  overrides?: Readonly<Record<string, NodeOverride>>;
}
/** What a source produces: the model definition, the whole-value validator, and the honest list of gaps. */
export interface SourceResult<T = unknown> {
  def: FormDef<T>;
  /** Validates the whole value (attach as the store's `schema`); the source schema itself when it already is one. */
  schema: StandardSchemaV1;
  unsupported: Unsupported[];
}
/**
 * The contract, a validator capability with introspection: Valibot / ArkType /
 * GraphQL sources implement the same shape.
 */
export interface SchemaSource<S, O extends SourceOptions = SourceOptions> {
  /** `"zod"` | `"json-schema"` | … */
  name: string;
  toModel(schema: S, opts?: O): SourceResult;
  toStandardSchema?(schema: S): StandardSchemaV1;
}
/** Build state threaded through a walk: where we are and what went wrong. */
export interface BuildContext {
  /** Data path pattern of the current container (`""` at the root, `items` inside a row template). */
  path: string;
  /** True only for the direct children of the top-level object: their names are absolute (`email`), every other name is relative (`.email`). */
  root: boolean;
  unsupported: Unsupported[];
  overrides: Readonly<Record<string, NodeOverride>>;
}
/** The node name of `key` in this context. */
export declare function nameFor(key: string, ctx: BuildContext): string;
/** The data path pattern of `key` in this context (for overrides and reports). */
export declare function pathFor(key: string, ctx: BuildContext): string;
/** The context of a container's children (a group's properties, an array's row template). */
export declare function childContext(ctx: BuildContext, path: string): BuildContext;
/** Options from enum values: the label is the value as text (override labels with `overrides`/uiSchema). */
export declare function optionsOf(values: readonly Json[]): OptionItem[];
/** The widget of an enum: radio up to {@link RADIO_MAX_OPTIONS} options, select above. */
export declare function enumWidget(count: number): string;
/** Narrow an unknown to JSON (defaults and enum values must be serializable to live in the model). */
export declare function toJson(x: unknown): Json | undefined;
/** Field-node properties a source fills; empty ones are left out so equal schemas give deep-equal nodes. */
export interface FieldSpec {
  type: string;
  label?: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  rules?: Validator[];
  options?: OptionItem[];
  default?: Json;
  readOnly?: boolean;
}
/** A field node with only the properties that carry information, then the path's override applied. */
export declare function makeField(key: string, ctx: BuildContext, spec: FieldSpec): FieldNode;
/** An array node (a list of objects); `children` is the relative row template. */
export declare function makeArray(key: string, ctx: BuildContext, children: Node[], bounds: {
  min?: number;
  max?: number;
  label?: string;
}): ArrayNode;
/** Wrap top-level nodes into a definition. */
export declare function makeDef<T>(fields: Node[], templates: Record<string, Node[]>): FormDef<T>;
//#endregion