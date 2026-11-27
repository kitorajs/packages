import { CollectionItem, ItemRow } from "../core/model.js";
import "../core/index.js";
import { ActivationConstraint, ActivationMap, DndMessagesInput, DndPlugin, DomDnd, DragSource, DropPosition, MoveOp, PresentationOptions, ProjectInput, TreeProjection } from "@kitora/dnd";
//#region src/react/tree-drag.d.ts
/** Marks the tree's `role="tree"` element while dragging is on; its value is the drag container id. */
export declare const TREE_DRAG_ATTR = "data-tree-drag";
/** The `role="tree"` element of drag container `container`, or null (no DOM, or not mounted). */
export declare function treeRootOf(container: string): HTMLElement | null;
/** A drop the host may refuse with `canDrop`. */
export interface TreeDropCandidate {
  /** The dragged ids, the pressed one first. */
  readonly ids: readonly string[];
  /** The MoveOp destination: the row the drop lands before, after or inside; null with `inside` = the end of the top level. */
  readonly target: string | null;
  readonly position: DropPosition;
  /** The new parent of the dragged rows; null = the top level. */
  readonly parentId: string | null;
}
/** The drag options of `useTreeView` (and `TreeView.Root`). */
export interface TreeDragOptions<T> {
  /** Which rows can be dragged: all, or a predicate; default off (no drag at all). */
  readonly draggable?: boolean | ((item: T) => boolean);
  /** The host's rule for a drop (only folders take children, a locked branch takes nothing, …); default every drop the tree rules allow. */
  readonly canDrop?: (drop: TreeDropCandidate) => boolean;
  /** Every drop: the new tree (the items with the move applied, lazily loaded children included) and the dnd MoveOp. The host owns `items` and stores it. */
  readonly onMove?: (items: T[], op: MoveOp) => void;
  /** Which items may hold children; default any item may by dragging right under it, and a branch also takes a drop on its middle. */
  readonly canHaveChildren?: (item: T) => boolean;
  /** Deepest level a drop may create (0 = the top level only); default unlimited. */
  readonly maxDepth?: number;
  /** Dwell in ms before a collapsed branch held under a drag opens, or false for never. @default 600 */
  readonly springLoad?: number | false;
  /** The pointer (mouse and pen) activation; touch keeps the dnd kit's long-press so a swipe still scrolls. @default { kind: "distance", distance: 3 } */
  readonly activation?: ActivationConstraint;
}
/** One entry of a row's "Move to…" menu: its label, where the row lands, and the row the keyboard drag is steered to. */
export interface TreeMoveChoice {
  /** Unique within one menu. */
  readonly key: string;
  readonly label: string;
  /** Where the row lands (the MoveOp destination). */
  readonly target: string | null;
  readonly position: DropPosition;
  /** The mounted row the keyboard drag is steered to, and the side of it. */
  readonly steer: {
    readonly target: string;
    readonly position: DropPosition;
  };
}
/** The labels the drag needs; the styled TreeView passes the `collections` catalog's. */
export interface TreeDragLabels {
  readonly moveUp: string;
  readonly moveDown: string;
  readonly moveToTop: string;
  readonly moveOutOf: (parent: string) => string;
  readonly moveInto: (folder: string) => string;
  /** "into Documents, position 2 of 5" / "at the top level, position 3 of 7". */
  readonly placement: (parent: string | null, index: number, total: number) => string;
  /** The item name of a drag of `count` rows: "report.pdf", "report.pdf and 2 more". */
  readonly items: (item: string, count: number) => string;
  readonly moved: (items: string, placement: string) => string;
  readonly over: (items: string, placement: string) => string;
}
/** English labels, for `useTreeView` without the styled parts. */
export declare const TREE_DRAG_LABELS: TreeDragLabels;
/** What `useTreeDrag` reads from `useTreeView`. */
export interface TreeDragInput<T extends CollectionItem<T>> extends TreeDragOptions<T> {
  /** The whole tree: the items with every loaded branch grafted on. */
  readonly tree: readonly T[];
  /** The visible item rows in order. */
  readonly rows: readonly ItemRow<T>[];
  /** Branches whose children were fetched (a lazy branch not in it has an unknown child list). */
  readonly loaded: ReadonlySet<string>;
  /** The active filter; dragging is off while it is not empty. */
  readonly filter: string;
  /** The selected ids and whether a selection can hold many (a press on a selected row then drags them all). */
  readonly selected: ReadonlySet<string>;
  readonly multiple: boolean;
  /** The row being renamed (never draggable). */
  readonly renaming: string | null;
  /** Opens a collapsed branch (and loads it when lazy). */
  readonly open: (id: string) => void;
  /** Called after a drag ends with the id of the row to focus (the moved one, also after a cancel). */
  readonly onSettle: (id: string) => void;
  /** Called after a drop was applied, so lazily loaded children (now in the moved tree) are not grafted twice. */
  readonly onApplied: () => void;
  readonly labels?: TreeDragLabels;
}
/** What `useTreeDrag` hands back: the provider options, a spec per row, and the menu moves. */
export interface TreeDragApi {
  /** The container id the rows register in (the MoveOp's `container`). */
  readonly container: string;
  /** The options for the dnd `DndProvider` around the tree. */
  readonly provider: {
    readonly activation?: Partial<ActivationMap>;
    readonly plugins: readonly DndPlugin<unknown>[];
    readonly selection: (id: string) => readonly string[];
    readonly project: (op: MoveOp, input: ProjectInput<unknown>) => MoveOp | null;
    readonly onMove: (op: MoveOp, source: DragSource<unknown>) => void;
    readonly onDragEnd: (event: {
      readonly source: DragSource<unknown>;
    }) => void;
    readonly a11y: {
      readonly policy: "menu";
      readonly restoreFocus: false;
      readonly label: (id: string) => string;
      readonly messages: DndMessagesInput;
    };
    readonly presentation: PresentationOptions<unknown>;
  };
  /** The `useSortable` spec of the visible row `id` at roving `index`. */
  readonly rowSpec: (id: string, index: number) => {
    readonly id: string;
    readonly container: string;
    readonly index: number;
    readonly data: string;
    readonly disabled: boolean;
    readonly dropDisabled: false;
    readonly axis: "y";
    readonly insideBand: number;
    readonly accept: (source: DragSource<unknown>) => boolean;
  };
  /** The drop a live drag would make (for the drop line), or null. */
  readonly project: (input: ProjectInput<unknown>) => TreeProjection | null;
  /** The moves row `id` can make now, for a "Move to…" menu. */
  readonly moveChoices: (id: string) => TreeMoveChoice[];
  /** Runs a menu move as a keyboard drag through the engine; resolves when it is done. */
  readonly runMove: (dnd: DomDnd<unknown>, id: string, choice: TreeMoveChoice) => Promise<void>;
  /** Px per level the horizontal drag offset counts in. */
  readonly indent: number;
}
/** The drag half of `useTreeView`; null while dragging is off (`draggable` unset, or a filter is active). */
export declare function useTreeDrag<T extends CollectionItem<T>>(input: TreeDragInput<T>): TreeDragApi | null;
//#endregion