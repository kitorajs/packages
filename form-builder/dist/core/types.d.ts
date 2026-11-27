import { FieldNode, FormDef, Node, SectionNode, StepNode } from "@kitora/form/core";
//#region src/core/types.d.ts
/** A field: the engine's node as is. */
export interface BuilderField {
  readonly id: string;
  readonly kind: "field";
  readonly node: FieldNode;
}
/** A titled block of fields with a column count. */
export interface BuilderSection {
  readonly id: string;
  readonly kind: "section";
  readonly node: Omit<SectionNode, "children">;
  readonly children: readonly BuilderItem[];
}
/** A wizard step; holds fields and sections. */
export interface BuilderStep {
  readonly id: string;
  readonly kind: "step";
  readonly node: Omit<StepNode, "children">;
  readonly children: readonly BuilderItem[];
}
/** Any other engine node, kept verbatim (shown locked on the canvas, exported unchanged). */
export interface BuilderRaw {
  readonly id: string;
  readonly kind: "raw";
  readonly node: Node;
}
/** One item of a builder document: a field, a section, a step or a raw engine node. */
export type BuilderItem = BuilderField | BuilderSection | BuilderStep | BuilderRaw;
/** The kind of a builder item: `field`, `section`, `step` or `raw`. */
export type BuilderItemKind = BuilderItem["kind"];
/** Items that hold children. */
export type BuilderContainer = BuilderSection | BuilderStep;
/** Every definition member other than `version` and `fields` (derived, validate, effects …), carried through untouched. */
export type DefExtras = Omit<FormDef, "version" | "fields" | "__t" | "__d">;
/** The whole document. `items` is the top level; `extras` round-trips what the builder does not edit. */
export interface BuilderDoc {
  readonly items: readonly BuilderItem[];
  readonly extras: DefExtras;
}
/** The id the top level answers to as a drop container. */
export declare const ROOT_ID = "root";
/** An empty document. */
export declare const EMPTY_DOC: BuilderDoc;
/** Makes a fresh builder id. Injected so tests can be deterministic; the default is random. */
export type IdFactory = () => string;
/** Random short ids (`f_x1y2z3`); collision-safe enough for one document. */
export declare const randomId: IdFactory;
/** Whether `item` holds children (a section or a step). */
export declare function isContainer(item: BuilderItem): item is BuilderContainer;
//#endregion