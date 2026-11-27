import { BuilderContainer, BuilderDoc, BuilderField, BuilderItem, BuilderItemKind, IdFactory } from "./types.js";
import { FieldNode } from "@kitora/form/core";
//#region src/core/tree.d.ts
/** Where an item lives: its container id (`ROOT_ID` for the top level) and index there. */
export interface ItemLocation {
  readonly item: BuilderItem;
  readonly parentId: string;
  readonly index: number;
}
/** Where the item with `id` lives in `doc` (searched depth first), or null when there is none. */
export declare function findItem(doc: BuilderDoc, id: string): ItemLocation | null;
/** The children of a container id (`ROOT_ID` = the top level); null when the id is no container. */
export declare function childrenOf(doc: BuilderDoc, containerId: string): readonly BuilderItem[] | null;
/** The kind of a container id: `"root"`, `"section"`, `"step"`, or null for no container. */
export declare function containerKind(doc: BuilderDoc, containerId: string): "root" | "section" | "step" | null;
/** True when the top level is a wizard (holds at least one step). */
export declare function isWizard(doc: BuilderDoc): boolean;
/**
 * May an item of `kind` be placed in `containerId`? `movingId` is the item being
 * moved (so a wizard's only step can still be reordered, and a container is never
 * dropped into itself or its own subtree).
 */
export declare function canPlace(doc: BuilderDoc, kind: BuilderItemKind, containerId: string, movingId?: string): boolean;
/** Insert `item` at `index` of `containerId`; the same doc when placement is refused. */
export declare function insertItem(doc: BuilderDoc, item: BuilderItem, containerId: string, index: number): BuilderDoc;
/** Remove the item `id` (and its subtree). */
export declare function removeItem(doc: BuilderDoc, id: string): BuilderDoc;
/**
 * Move `id` to `index` of `containerId`, where `index` counts the target list
 * BEFORE the item leaves it (the drop position the user saw). The same doc when
 * placement is refused or nothing changes.
 */
export declare function moveItem(doc: BuilderDoc, id: string, containerId: string, index: number): BuilderDoc;
/** Replace the item `id` with `fn(item)`; `fn` must keep the id and kind. */
export declare function updateItem(doc: BuilderDoc, id: string, fn: (item: BuilderItem) => BuilderItem): BuilderDoc;
/** Update a field's engine node. A no-op for other kinds. */
export declare function updateField(doc: BuilderDoc, id: string, fn: (node: FieldNode) => FieldNode): BuilderDoc;
/** Every field name in the document (fields only; raw nodes are opaque), in document order. */
export declare function fieldNames(doc: BuilderDoc): string[];
/** Every field item, in document order. */
export declare function allFields(doc: BuilderDoc): BuilderField[];
/** `base` if free, else `base2`, `base3` … (names must be unique: they are the payload keys). */
export declare function uniqueName(taken: Iterable<string>, base: string): string;
/** "First name" → "firstName": a label as a camelCase payload key. */
export declare function toIdentifier(text: string): string;
/** Duplicate `id` right after itself, with fresh ids and fresh unique names. Returns the doc and the copy's id. */
export declare function duplicateItem(doc: BuilderDoc, id: string, newId: IdFactory): {
  doc: BuilderDoc;
  copyId: string | null;
};
/** A step id not used by another step. */
export declare function uniqueStepId(doc: BuilderDoc, base: string): string;
/**
 * Turn a flat form into a wizard: the current top-level items move into one new
 * step (a step cannot sit beside loose fields). Already a wizard: the same doc.
 */
export declare function wrapInStep(doc: BuilderDoc, step: BuilderContainer & {
  kind: "step";
}): BuilderDoc;
/**
 * Rename a field and follow the rename everywhere the builder can read it:
 * every simple condition (`visibleIf`, a conditional `required`) on any item
 * that read the old name now reads the new one. Custom expressions are left
 * alone (the builder never rewrites what it cannot parse).
 */
export declare function renameField(doc: BuilderDoc, id: string, name: string): BuilderDoc;
//#endregion