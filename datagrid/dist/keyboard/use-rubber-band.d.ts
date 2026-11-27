import * as React from "react";
//#region src/keyboard/use-rubber-band.d.ts
/** Options of `useDataGridRubberBand`: the host, which elements are selectable, and the callbacks. */
export interface UseRubberBandOptions {
  /** Off → no listeners wired. */
  enabled: boolean;
  /** Host element the marquee is rooted in. Listens to pointerdown on this. */
  hostRef: React.RefObject<HTMLElement | null>;
  /**
   * CSS selector for selectable elements inside the host. Hit-test
   * runs against every element matching this. Default `[data-row-id]`.
   */
  selector?: string;
  /**
   * Extract a stable row id from a matched element. Default reads
   * `el.dataset.rowId`. Override for non-standard attributes.
   */
  getRowId?: (el: HTMLElement) => string | null;
  /** Fires on pointerup with the ids whose rects intersect the marquee. */
  onSelect: (ids: string[], opts: {
    additive: boolean;
  }) => void;
  /** Called whenever the marquee rectangle changes — for overlay paint. */
  onChange?: (rect: DOMRect | null) => void;
}
/**
 * Drag-rectangle (marquee) selection inside a host element: every matching row the rectangle touches is selected on release; returns the live rectangle for painting.
 */
export declare function useDataGridRubberBand({ enabled, hostRef, selector, getRowId, onSelect, onChange }: UseRubberBandOptions): DOMRect | null;
//#endregion