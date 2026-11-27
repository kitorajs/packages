import * as React from "react";
//#region src/keyboard/use-long-press.d.ts
/** Options of `useDataGridLongPress`: which elements a touch long-press selects, how long to hold, and the callback. */
export interface UseLongPressOptions {
  /** Whether long-press is listened for. */
  enabled: boolean;
  /**
   * Hold duration in ms.
   * @default 450
   */
  duration?: number;
  /**
   * CSS selector for selectable elements.
   * @default "[data-row-id]"
   */
  selector?: string;
  /** Extract a stable row id from a matched element. */
  getRowId?: (el: HTMLElement) => string | null;
  /** Called when a hold completes, with the row id and the pointer event. */
  onLongPress: (rowId: string, event: PointerEvent) => void;
}
/**
 * Fires `onLongPress` when a row is held on a touch screen, the touch entry into selection mode; returns pointer handlers and `shouldSuppressClick` for the click that follows.
 */
export declare function useDataGridLongPress({ enabled, duration, selector, getRowId, onLongPress }: UseLongPressOptions): {
  onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  onPointerMove: () => void;
  shouldSuppressClick: () => boolean;
};
//#endregion