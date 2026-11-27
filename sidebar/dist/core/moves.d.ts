import { DropPosition } from "./vocabulary.js";
import { NavItem, NavSection } from "./model.js";
//#region src/core/moves.d.ts
/** A move: what moves and where it lands. `ids` are items or section ids (never both). */
export interface NavMove {
  readonly ids: readonly string[];
  readonly target: string;
  readonly position: DropPosition;
}
/** Where a move would put an item: the section, the new parent (null = top level) and the index among its new siblings. */
export interface NavDestination {
  readonly sectionId: string;
  readonly parentId: string | null;
  readonly index: number;
}
/** Extra rules for `canDropAt` / `moveNavItems`. */
export interface MoveRules<T> {
  /** Deepest item level a drop may create (1 = top-level items only); default unlimited. */
  readonly maxDepth?: number;
  /** The host's own rule, after the built-in ones: may `item` land under `parent` (null = top level) of `section`? */
  readonly canDrop?: (item: NavItem<T>, parent: NavItem<T> | null, section: NavSection<T>) => boolean;
}
/** The section that holds item `id` and the item's parent and index there; null for an unknown id. */
export declare function locate<T>(sections: readonly NavSection<T>[], id: string): NavDestination | null;
/** True when `move` is allowed by the rules in the file header. */
export declare function canDropAt<T>(sections: readonly NavSection<T>[], move: NavMove, rules?: MoveRules<T>): boolean;
/** Where `move` would land (before the moved items are removed), or null when the target is unknown or the move makes no sense. */
export declare function destinationOf<T>(sections: readonly NavSection<T>[], move: NavMove): NavDestination | null;
/**
 * The nav after `move`, or the same array when the move is refused by
 * `canDropAt` or changes nothing. Moved items keep their subtrees; several ids
 * move together in nav order, landing as one block.
 */
export declare function moveNavItems<T>(sections: readonly NavSection<T>[], move: NavMove, rules?: MoveRules<T>): readonly NavSection<T>[];
/** "Move up" / "Move down" for the keyboard and the menu (S98): the move that swaps `id` with its previous or next sibling, or null at the end. */
export declare function siblingMove<T>(sections: readonly NavSection<T>[], id: string, direction: "up" | "down"): NavMove | null;
/**
 * `moves` replayed onto `sections` in order (S118): a host that stores the
 * user's moves as ops (local storage, its server) rebuilds the order on top of
 * the latest nav from its source. A move the rules refuse now (its item was
 * deleted, its target moved) is skipped rather than failing the rest.
 */
export declare function applyMoves<T>(sections: readonly NavSection<T>[], moves: readonly NavMove[], rules?: MoveRules<T>): readonly NavSection<T>[];
//#endregion