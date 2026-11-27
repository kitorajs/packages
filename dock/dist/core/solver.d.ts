import { PaneConstraints } from "./types.js";
//#region src/core/solver.d.ts
/** One pane as the solver sees it. */
export interface SolverPane {
  readonly size: number;
  readonly collapsed?: boolean;
  readonly pane?: PaneConstraints;
}
/** A split's state for the solver: one entry per child, plus the container px the sizes were committed at. */
export interface SolverInput {
  readonly panes: readonly SolverPane[];
  /** See `SplitNode.basisPx`: with it, container growth goes to high-priority panes first (DK9). */
  readonly basisPx?: number;
}
/**
 * Pixel sizes for every pane of a split in a container of `containerPx`
 * (already net of sashes). Always returns non-negative sizes that sum to
 * `containerPx` (for a container ≥ 0), whatever the constraints.
 */
export declare function solveSizes(input: SolverInput, containerPx: number): number[];
/** A sash drag in progress: the state at pointer-down, which every move is computed from (so a drag is reversible). */
export interface SashDragInput {
  /** Pixel sizes at drag start. */
  readonly px: readonly number[];
  readonly collapsed: readonly boolean[];
  readonly panes: readonly (PaneConstraints | undefined)[];
  /** The sash between pane `index` and pane `index + 1`. */
  readonly index: number;
  /** Pointer travel since drag start, px; positive moves the sash right / down. */
  readonly delta: number;
}
/** The sizes and collapsed flags after a sash drag. */
export interface SashDragResult {
  readonly px: number[];
  readonly collapsed: boolean[];
}
/**
 * Moves the sash between panes `index` and `index + 1` by `delta` px (DK3).
 * Space comes from the panes on the shrinking side, nearest first, each down
 * to its minimum, and goes to the nearest pane on the growing side, then the
 * next, each up to its maximum (VS Code's cascading sash), so a long drag
 * pushes past a pane that has hit its limit. A collapsible neighbour dragged
 * below half of its minimum snaps closed, and a collapsed one dragged out past
 * that point snaps open at its minimum (DK6, DK7).
 */
export declare function dragSash(input: SashDragInput): SashDragResult;
/**
 * Stored fractions from pixel sizes (DK5). Open panes get their share of the
 * open space; a collapsed pane keeps its previous fraction (what it expands
 * back to). The result sums to 1.
 */
export declare function fractionsOf(px: readonly number[], collapsed: readonly boolean[], previous: readonly number[]): number[];
/** Fractions scaled to sum to 1 (equal shares when all are zero or invalid). */
export declare function normalizeFractions(sizes: readonly number[]): number[];
//#endregion