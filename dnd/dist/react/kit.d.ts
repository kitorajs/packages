import { DragPhase, DropPosition } from "../core/vocabulary.js";
import { ApplyMoveOptions, Layout, MoveOp } from "../core/moves.js";
import { VirtualPin } from "../core/virtual.js";
import { DndMonitor, DragState, ItemDroppableSpec } from "../core/types.js";
import { DomDnd, DomDndOptions, ElementSpec } from "../dom/dom-dnd.js";
import { HANDLE_ATTR } from "../dom/env.js";
import { A11yOptions } from "../dom/a11y.js";
import { PresentationOptions } from "../dom/present.js";
import { DraggableRefSpec, DroppableRefSpec } from "./glue.js";
import { ReactNode } from "react";
//#region src/react/kit.d.ts
/** A callback ref that registers its element while mounted (React 19 cleanup form). */
export type DndRef = (el: Element | null) => (() => void) | undefined;
/** Props of a kit's `DndProvider`: every `createDomDnd` option, the monitor callbacks and presentation. */
export interface DndProviderProps<TData> extends DomDndOptions<TData>, DndMonitor<TData> {
  /** The content that drags: every hook and preset under the provider uses this instance. */
  readonly children?: ReactNode;
  /**
   * The presentation (preview, shifts, indicators, drop animation);
   * default `{}` = the kit's defaults (clone preview, gap shifts). `false` draws
   * nothing: the app styles the drag through the `data-dnd-*` hooks (D124).
   */
  readonly presentation?: PresentationOptions<TData> | false;
  /**
   * Accessibility, on by default: live-region announcements from the
   * `dnd.*` catalog (`messages`), keyboard instructions through
   * `aria-describedby`, handle role descriptions and focus restore after a
   * drop or cancel. `policy` is the keyboard model where no `data-dnd-a11y`
   * says otherwise (default `grab-arrow`). `false` turns all of it off.
   */
  readonly a11y?: A11yOptions | false;
}
/** Spread on a drag handle (D16): with one inside it, a draggable starts only from the handle. */
export declare const HANDLE_PROPS: {
  readonly [HANDLE_ATTR]: "";
};
/** What `useDraggable` returns. `phase` is this item's: `idle` unless it is (part of) the drag source. */
export interface DraggableHandle {
  readonly ref: DndRef;
  readonly handleProps: typeof HANDLE_PROPS;
  readonly phase: DragPhase;
  /** Pressed, activation not met yet (a touch long-press in progress). */
  readonly isPending: boolean;
  /** The source of a live drag (`dragging` or `dropping`). */
  readonly isDragging: boolean;
}
/** What `useDroppable` returns. */
export interface DroppableHandle {
  readonly ref: DndRef;
  readonly isOver: boolean;
  /** Where a drop would land on this target; null when it is not hit. */
  readonly position: DropPosition | null;
}
/**
 * `useSortable`'s input: a draggable and an item target sharing `id`,
 * `container` and `disabled`. `dropDisabled` splits the two (D29): a locked
 * row that cannot be dragged but can still be dropped around sets
 * `disabled: true, dropDisabled: false`; absent, it follows `disabled`.
 */
export type SortableSpec<TData> = DraggableRefSpec<TData> & Omit<ElementSpec<ItemDroppableSpec<TData>>, "kind" | "id" | "container" | "disabled"> & {
  readonly dropDisabled?: boolean;
};
/** What `useSortable` returns: both handles on one ref. */
export type SortableHandle = DraggableHandle & DroppableHandle;
/**
 * `useVirtualPin`'s input (D46): the `VirtualPin` contract minus `pin`, which
 * the hook owns and turns into the returned state. The functions are read at
 * call time, so they may close over the latest items and virtualizer.
 */
export type VirtualListSpec = Omit<VirtualPin, "pin">;
/** One context-bound hook family; see the file header. */
export interface DndKit<TData> {
  /** Owns one dom instance for its subtree; options are read at mount (change `key` to rebuild), callbacks always fresh. */
  readonly DndProvider: (props: DndProviderProps<TData>) => ReactNode;
  /** The provider's instance; null before mount, on the server and outside a provider (no warning: it is a query, e.g. for `<DndDevtools>`). */
  readonly useDnd: () => DomDnd<TData> | null;
  readonly useDraggable: (spec: DraggableRefSpec<TData>) => DraggableHandle;
  readonly useDroppable: (spec: DroppableRefSpec<TData>) => DroppableHandle;
  readonly useSortable: (spec: SortableSpec<TData>) => SortableHandle;
  /** The whole drag state; re-renders on every move, so use it for status lines and overlays, not rows. */
  readonly useDragState: () => DragState<TData>;
  /** Observes every drag (D64) while mounted; the callbacks may change every render. */
  readonly useDndMonitor: (monitor: DndMonitor<TData>) => void;
  /**
   * Registers a virtualized list with the provider's engine (D46) and returns
   * the indexes the virtualizer must keep mounted (the dragged batch while a
   * drag is live, else none). Feed them to its range extractor with `withPinned`.
   */
  readonly useVirtualPin: (spec: VirtualListSpec) => readonly number[];
}
/** Makes a context-bound hook family for payload type `TData`; see the file header. */
export declare function createDndKit<TData>(): DndKit<TData>;
/** Options of `useSortableState`: pass `items` to control the list, or `defaultItems` to let the hook own it. */
export interface SortableStateOptions<T> {
  /** Controlled: the app owns the list and must apply `onItemsChange`. */
  readonly items?: readonly T[];
  /** Uncontrolled: the starting list; the hook applies every drop itself. */
  readonly defaultItems?: readonly T[];
  readonly getId: (item: T) => string;
  /** Every drop's new list and the MoveOp that made it (save it, send it, undo it). */
  readonly onItemsChange?: (items: readonly T[], op: MoveOp) => void;
  /** Required for `copy` / `link` drops (see `applyMove`). */
  readonly duplicate?: ApplyMoveOptions<T>["duplicate"];
}
/** `useSortableState`'s result: the list to render and the `onMove` to hand the provider. */
export interface SortableState<T> {
  /** The list to render, in its current order. */
  readonly items: readonly T[];
  /** Applies a drop; hand it to the provider's `onMove`. */
  readonly onMove: (op: MoveOp) => void;
}
/**
 * A flat list's order, controlled or uncontrolled (D92): drops arrive as
 * MoveOps and are applied with `applyMove`. Drops into other containers are
 * ignored here (kanban state is `applyMoveAcross`, the app's call).
 */
export declare function useSortableState<T>(options: SortableStateOptions<T>): SortableState<T>;
/** Options of `useBoardState`: `columns` controlled, or `defaultColumns` owned by the hook. */
export interface BoardStateOptions<T> {
  /** Controlled: the app owns the board and must apply `onColumnsChange`. */
  readonly columns?: Layout<T>;
  /** Uncontrolled: the starting board; the hook applies every drop itself. */
  readonly defaultColumns?: Layout<T>;
  readonly getId: (item: T) => string;
  /** Every drop's new board and the MoveOp that made it. */
  readonly onColumnsChange?: (columns: Layout<T>, op: MoveOp) => void;
  /** Required for `copy` / `link` drops: a palette's clone with a fresh id (D39). */
  readonly duplicate?: ApplyMoveOptions<T>["duplicate"];
  /**
   * Read-only lists drops may copy from but that never change (a palette,
   * D39), by container id. Their items are offered to `applyMoveAcross` and
   * dropped from the result.
   */
  readonly sources?: Layout<T>;
}
/** `useBoardState`'s result: the board to render, the `onMove` to hand the provider, and `remove` for spills (D40). */
export interface BoardState<T> {
  /** The board to render: cards by column id. */
  readonly columns: Layout<T>;
  /** Applies a drop; hand it to the provider's `onMove`. */
  readonly onMove: (op: MoveOp) => void;
  /** Removes item `id` from whichever column holds it (the "remove on spill" policy). */
  readonly remove: (id: string) => void;
}
/**
 * A multi-container board's state (kanban, D38), controlled or uncontrolled
 * like `useSortableState`: drops are applied with `applyMoveAcross`, so the
 * columns a drop does not touch keep their array identity. Combine drops
 * (`inside`, D44) are not a reorder and are left to the app (`onCombine` on
 * the Kanban preset); this hook ignores them.
 */
export declare function useBoardState<T>(options: BoardStateOptions<T>): BoardState<T>;
/** Owns one dom instance for its subtree (payload `unknown`; `createDndKit<T>()` for a typed one). */
export declare function DndProvider(props: DndProviderProps<unknown>): ReactNode;
/** The nearest `DndProvider`'s instance; null before mount, on the server and outside a provider. */
export declare function useDnd(): DomDnd<unknown> | null;
/** Registers an element as a draggable; re-renders only when this item's own phase changes (D100). */
export declare function useDraggable(spec: DraggableRefSpec<unknown>): DraggableHandle;
/** Registers an element as a drop target; re-renders only when this target's hit position changes (D100). */
export declare function useDroppable(spec: DroppableRefSpec<unknown>): DroppableHandle;
/** A sortable row: draggable and item target with one id, on one ref. */
export declare function useSortable(spec: SortableSpec<unknown>): SortableHandle;
/**
 * The whole drag state, re-rendering on every published change (every move):
 * for status lines and overlays; rows use `useDraggable` / `useDroppable`
 * (D100). With no argument it reads the nearest `DndProvider`; with an
 * instance (`useDomDnd`) it reads that one, typed by its payload.
 */
export declare function useDragState(): DragState<unknown>;
export declare function useDragState<TData>(dnd: DomDnd<TData> | null): DragState<TData>;
/** Observes every drag of the nearest provider (D64). */
export declare function useDndMonitor(monitor: DndMonitor<unknown>): void;
/** Registers a virtualized list with the nearest provider (D46); returns the indexes to keep mounted. */
export declare function useVirtualPin(spec: VirtualListSpec): readonly number[];
//#endregion