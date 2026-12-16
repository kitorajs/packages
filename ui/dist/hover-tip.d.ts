//#region src/hover-tip.d.ts
/** What opened a tip. */
export type HoverTipCause = "pointer" | "focus";
/** One kind of element that shows a tip. Keep the object stable (module level or memoized): it is the registration key. */
export interface HoverTipKind {
  /** The element this kind shows a tip for, given the element under the pointer or the one that got focus; else null. */
  readonly find: (target: Element, cause: HoverTipCause) => HTMLElement | null;
  /** Show the tip for `element`. Returns false when there is nothing to show (a text that fits). */
  readonly show: (element: HTMLElement, cause: HoverTipCause) => boolean;
  /** Hide the tip shown for `element`. */
  readonly hide: (element: HTMLElement) => void;
}
/** How long the pointer rests on an element before its tip shows, in ms (the tooltip's own delay). */
export declare const HOVER_TIP_DELAY_MS = 600;
/** Hides the tip that shows, if any. */
export declare function hideHoverTip(): void;
/** The element whose tip shows now, if any. */
export declare function shownHoverTip(): HTMLElement | null;
/** Hides the tip if it shows for `element` (an element about to unmount). */
export declare function hideHoverTipFor(element: Element | null): void;
/**
 * Registers `kind` until the returned release is called (the listener is installed while any kind is registered). For a
 * part that registers from a ref callback instead of an effect (a row of a long list, where an effect each costs).
 */
export declare function retainHoverTipKind(kind: HoverTipKind): () => void;
/**
 * Registers `kind` while the calling component is mounted (counted, so many components may register the same kind);
 * the document listener is installed while any kind is registered. `enabled` false registers nothing.
 */
export declare function useHoverTipKind(kind: HoverTipKind, enabled?: boolean): void;
//#endregion