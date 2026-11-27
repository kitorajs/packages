import { OverlayId } from "./ids.js";
import { FocusTarget } from "@kitora/primitives/core";
//#region src/core/opener.d.ts
/**
 * Where focus goes when an entry closes, recorded at open time. `candidates`
 * are in preference order (e.g. the menu item, then the menu's trigger). The
 * parent link is a SNAPSHOT of the parent's own chain, so the walk still works
 * after the parent entry has been removed from the stack.
 */
export interface OpenerRef {
  readonly candidates: readonly FocusTarget[];
  readonly parentId: OverlayId | null;
  readonly parent: OpenerRef | null;
}
/** What the walk needs to know about live parents: their content target while they are still open. */
export type ParentContentLookup = (id: OverlayId) => FocusTarget | null;
/**
 * The return-focus walk: the first available own candidate; else the parent
 * overlay's content while the parent is still open (focus must stay inside a
 * parent that traps it); else the parent's own chain; else `fallback` (the
 * binding passes `body`). Returns null only when nothing at all is available.
 */
export declare function walkOpenerChain(ref: OpenerRef | null, parentContent: ParentContentLookup, fallback: FocusTarget | null): FocusTarget | null;
//#endregion
export type { FocusTarget };