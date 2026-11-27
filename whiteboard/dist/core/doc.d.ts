import { Shape } from "./shapes.js";
//#region src/core/doc.d.ts
/** The board document: shapes by id plus their paint order. Every operation returns a new document. */
export interface BoardDoc {
  /** Every shape, keyed by id. */
  readonly shapes: Readonly<Record<string, Shape>>;
  /** Paint order, bottom first. */
  readonly order: readonly string[];
}
/** A document with no shapes. */
export declare const EMPTY_DOC: BoardDoc;
/** Shapes in paint order. */
export declare function shapesInOrder(doc: BoardDoc): Shape[];
/** Build a document from shapes, painted in the order given (first = bottom). */
export declare function docFromShapes(shapes: readonly Shape[]): BoardDoc;
/** Add shapes on top of the paint order; a shape whose id already exists is replaced and moved to the top. */
export declare function addShapes(doc: BoardDoc, shapes: readonly Shape[]): BoardDoc;
/** Replace shapes by id; ids not in the document are ignored. */
export declare function updateShapes(doc: BoardDoc, shapes: readonly Shape[]): BoardDoc;
/** Apply `fn` to each listed shape. */
export declare function mapShapes(doc: BoardDoc, ids: Iterable<string>, fn: (s: Shape) => Shape): BoardDoc;
/** Remove the shapes with these ids. */
export declare function removeShapes(doc: BoardDoc, ids: ReadonlySet<string>): BoardDoc;
/** The four z-order moves, as named in menus. */
export declare const Z_MOVES: readonly ["toFront", "forward", "backward", "toBack"];
/** One z-order move (`Z_MOVES`): to front, forward, backward or to back. */
export type ZMove = (typeof Z_MOVES)[number];
/**
 * Reorder the selected shapes. `forward` / `backward` step each selected shape one place past its
 * nearest unselected neighbour, keeping the selection's own relative order; `toFront` / `toBack` move
 * the whole selection to an end.
 */
export declare function reorder(doc: BoardDoc, ids: ReadonlySet<string>, move: ZMove): BoardDoc;
/** Ids of every shape in the same groups as `ids` (a click on one grouped shape selects its group). */
export declare function expandGroups(doc: BoardDoc, ids: Iterable<string>): Set<string>;
/** Put the listed shapes in one new group (an existing group among them is absorbed). */
export declare function group(doc: BoardDoc, ids: ReadonlySet<string>, groupId: string): BoardDoc;
/** Take the listed shapes out of their groups. */
export declare function ungroup(doc: BoardDoc, ids: ReadonlySet<string>): BoardDoc;
//#endregion