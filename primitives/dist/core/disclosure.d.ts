//#region src/core/disclosure.d.ts
/** Keys an accordion header answers to besides Enter and Space. */
export declare const ACCORDION_KEYS: readonly ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"];
/** One of {@link ACCORDION_KEYS}. */
export type AccordionKey = (typeof ACCORDION_KEYS)[number];
/** True for a key an accordion header handles itself. */
export declare function isAccordionKey(key: string): key is AccordionKey;
/** What `accordionFocusTarget` takes. */
export interface AccordionFocusInput {
  readonly key: AccordionKey;
  /** Position of the focused header among the enabled headers, `-1` when it is not one of them. */
  readonly index: number;
  /** How many headers are enabled. */
  readonly count: number;
  readonly orientation: "horizontal" | "vertical";
  readonly rtl: boolean;
  /** Wrap from the last header to the first and back (default in the parts: true). */
  readonly loop: boolean;
}
/**
 * The enabled header to focus after `key`, as a position among the enabled headers, or `-1` when the key does
 * nothing here (Up and Down only move a vertical accordion, Left and Right only a horizontal one, mirrored
 * under RTL; PageUp and PageDown do nothing). Without `loop` the first and last headers hold. The walk itself
 * is the roving one (`listMove` / `listIndex`), so an accordion moves exactly as every other roving list.
 */
export declare function accordionFocusTarget({ key, index, count, orientation, rtl, loop }: AccordionFocusInput): number;
/** How a disclosure panel is animating: the first frame of opening, the closing frames, or neither. */
export type PanelTransition = "starting" | "ending" | undefined;
/** A measured panel size as the CSS custom property value styles read: `auto` while unmeasured, else pixels. */
export declare function panelSizeValue(size: number | undefined): string;
//#endregion