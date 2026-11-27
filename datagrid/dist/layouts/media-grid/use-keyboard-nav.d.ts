import * as React from "react";
//#region src/layouts/media-grid/use-keyboard-nav.d.ts
export interface UseKeyboardNavOptions {
  enabled: boolean;
  hostRef: React.RefObject<HTMLElement | null>;
  /** The cards in order; a change re-syncs the tab stop. */
  rowIds: readonly string[];
  /** Kept for callers; Space is handled by the card itself. */
  onToggle: (id: string) => void;
  /** Kept for callers; Enter is handled by the card itself. */
  onOpen: (id: string) => void;
}
/** Arrow-key, Home/End and PageUp/PageDown focus movement across the media grid's cards, with one Tab stop for the whole grid. */
export declare function useMediaGridKeyboardNav(options: UseKeyboardNavOptions): void;
//#endregion