//#region src/core/popup-viewport.d.ts
/** The offset of the centre of one box from the centre of another, in px; positive is right and down. */
export interface ViewportOffset {
  readonly horizontal: number;
  readonly vertical: number;
}
/** A box as `getBoundingClientRect()` gives it. */
export interface ViewportBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
/** An offset smaller than this (px) on an axis counts as no movement on it, as Base UI's. */
export declare const ACTIVATION_DIRECTION_TOLERANCE = 5;
/** How far the centre of `to` is from the centre of `from`. */
export declare function relativeOffset(from: ViewportBox, to: ViewportBox): ViewportOffset;
/** The `data-activation-direction` value for a move of `offset`: `"right down"`, `"left "`, `" up"`, or `undefined` when there is no move to describe. */
export declare function activationDirection(offset: ViewportOffset | null): string | undefined;
/** The two sizes the viewport freezes the popup at while it morphs: where it was, where it is going. */
export interface ViewportSize {
  readonly width: number;
  readonly height: number;
}
/**
 * The key that remounts the current content: it changes whenever the trigger changes (immediately, so the old DOM is never reused
 * for the new trigger's content), and once more when the payload only arrives on a later render than the trigger did.
 * Pure over the previous bookkeeping; the renderer keeps the bookkeeping and the counter.
 */
export interface ContentKeyMemory {
  readonly triggerId: string | null;
  readonly payload: unknown;
  /** The trigger changed in the last step and the payload had not yet. */
  readonly pendingPayload: boolean;
}
/** Steps the bookkeeping in `ContentKeyMemory`: returns the new memory and whether the content key must change (`bump`). */
export declare function nextContentKeyMemory(previous: ContentKeyMemory, triggerId: string | null, payload: unknown): {
  readonly memory: ContentKeyMemory;
  readonly bump: boolean;
};
//#endregion