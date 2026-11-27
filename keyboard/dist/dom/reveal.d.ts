//#region src/dom/reveal.d.ts
/** A vertical span in viewport pixels. */
export interface Span {
  readonly top: number;
  readonly bottom: number;
}
/** Space taken by sticky bars at the top and the bottom of the viewport, px. */
export interface Obstruction {
  readonly top: number;
  readonly bottom: number;
}
/**
 * How far to scroll the container (positive = down) so `item` is fully visible
 * inside `view` minus the obstructions; 0 when it already is. When the item is
 * taller than the free space its top wins.
 */
export declare function revealOffset(item: Span, view: Span, obstruction: Obstruction): number;
/** Scrolls `el`'s container so `el` is visible below / above its sticky bars (K80). Returns the px scrolled. */
export declare function revealElement(el: Element): number;
//#endregion