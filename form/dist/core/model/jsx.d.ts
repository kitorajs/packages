import { BranchDefaults, Cond, DeriveSpec, DisplayNode, Expr, FieldHelp, FieldNode, Json, JsonObject, Node, OnStale, OptionsSource, Text, Validator, WhenDisabled, WhenHidden } from "./types.js";
import { EmptyPolicy, Sensitivity, Trigger } from "../types.js";
//#region src/core/model/jsx.d.ts
/** A case of a JSX `<Variant>`: `is` values, or the fallback when `isDefault`. */
export interface CaseEntry {
  kind: "case";
  is: Json[];
  isDefault?: boolean;
  /** Branch defaults (H5). */
  defaults?: BranchDefaults;
}
/** What one mounted JSX component contributes: a node WITHOUT its children, or a variant case. */
export type NodeEntry = Node | CaseEntry;
/**
 * One enclosing JSX scope, as assembly sees it. Two shapes:
 * - `{ path: "items", row: true }` — a `<FieldArray>`; any `items.<n>` prefix is that array's row scope
 *   (render-prop rows build their names by index, so the row number is matched, not known)
 * - `{ path: "billing", row: false }` — a `<FieldScope>` / scoped `<Wizard.Step>`; the exact prefix
 */
export interface ModelScope {
  path: string;
  row: boolean;
}
/** One live JSX registration. */
export interface NodeRegistration {
  id: string;
  /** Parent registration id; `null` = form root. */
  parentId: string | null;
  entry: NodeEntry;
  /** The enclosing scopes (arrays and named scopes), outermost first. */
  scopes: readonly ModelScope[];
  /** Registration order; siblings assemble in this order. */
  seq: number;
}
/** What assembly produces: the root nodes plus the template bodies learned from `<FieldTemplate>` instances. */
export interface AssembledModel {
  fields: Node[];
  /** Template name → body. Empty when no `<FieldTemplate>` is mounted. */
  templates: Record<string, Node[]>;
}
/**
 * Rewrite concrete scoped paths into relative ones. For scopes `[outer, …, inner]`
 * a string inside `inner` (`inner.<n>.rest` for a row scope, `inner.rest` for a
 * named scope) becomes `.rest`, inside `outer` `..rest` (one more dot per level
 * out). Strings already relative are left alone.
 */
export declare function relativize<V>(value: V, scopes: readonly ModelScope[]): V;
/**
 * Build the node tree from live registrations. Children follow registration
 * order; identical siblings (the same template rendered for several rows)
 * collapse into one. A `use` registration contributes a `use` node in place
 * and its children become the template body; the first instance that rendered
 * any children defines it (a recursion-stopped instance renders none).
 */
export declare function assembleNodes(regs: Iterable<NodeRegistration>): AssembledModel;
/**
 * The model-relevant props of a JSX field. `required` keeps the original meaning of
 * a string (the message); an expression object makes it `requiredIf`.
 */
export interface FieldSpec {
  type: string;
  /** Register a read-only display node instead of a field. */
  display?: boolean;
  label?: Text;
  description?: Text;
  /** The field's help as data (see `FieldHelp`). */
  help?: FieldHelp;
  placeholder?: Text;
  required?: boolean | string | Exclude<Cond, string | number | boolean | null>;
  requiredMessage?: Text;
  default?: Json;
  rules?: Validator[];
  warn?: Validator[];
  validateOn?: Trigger;
  visibleIf?: Cond;
  disabledIf?: Cond;
  readOnlyIf?: Cond;
  whenHidden?: WhenHidden;
  derive?: DeriveSpec;
  options?: OptionsSource;
  /** Gap H — the inherit chain (see `FieldNode.inherit`). */
  inherit?: Expr[];
  dependsOn?: string[];
  onStale?: OnStale;
  local?: boolean;
  whenDisabled?: WhenDisabled;
  sensitive?: Sensitivity;
  emptyPolicy?: EmptyPolicy;
  codec?: string;
  props?: JsonObject;
  span?: Json;
}
/** Build the node a JSX field registers. Undefined props are omitted, so it deep-equals the builder's node. */
export declare function fieldNodeFrom(name: string, spec: FieldSpec): FieldNode | DisplayNode;
//#endregion