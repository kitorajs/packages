import * as React from "react";
//#region src/ui/data-grid-highlight.d.ts
interface HighlightCtx {
  query: string;
  /** Column ids whose cells should highlight. `null` = highlight all. */
  activeColumnIds: ReadonlySet<string> | null;
}
export interface DataGridHighlightProviderProps {
  /** The search query to highlight. */
  query: string;
  /**
   * Restrict highlighting to specific column ids. `null` = no restriction.
   * @default null
   */
  activeColumnIds?: ReadonlySet<string> | null;
  /** The cells that read the query. */
  children: React.ReactNode;
}
/**
 * Plumbs the active search query through context so deeply-nested
 * `<DataGridHighlight.Text>` (or auto-wrapped cell) instances pick it
 * up without prop drilling. Renderers wrap each cell once per row.
 */
export declare function DataGridHighlightProvider({ query, activeColumnIds, children }: DataGridHighlightProviderProps): import("react/jsx-runtime").JSX.Element;
/** Reads the nearest highlight query and active column ids. */
export declare function useHighlightQuery(): HighlightCtx;
export interface DataGridHighlightProps {
  /** Override the active query (else reads from context). */
  query?: string;
  /** When set, only highlights if the provider's `activeColumnIds`
   *  set contains this id (or is null = "all"). Lets cells declare their
   *  identity so the renderer doesn't need extra wiring. */
  columnId?: string;
  /** The content whose text matches get highlighted. */
  children: React.ReactNode;
}
/**
 * Wraps an arbitrary React subtree and highlights matches of the active
 * search query within text descendants. Cheap when query is empty —
 * returns children unchanged.
 */
export declare function DataGridHighlight({ query, columnId, children }: DataGridHighlightProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};