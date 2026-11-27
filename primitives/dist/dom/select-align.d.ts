//#region src/dom/select-align.d.ts
/** The inline styles an aligned layout writes on the positioner; kept so a fallback (or a close) can put them back. */
export interface SelectPositionerStyles {
  readonly top: string;
  readonly left: string;
  readonly right: string;
  readonly height: string;
  readonly bottom: string;
  readonly minHeight: string;
  readonly maxHeight: string;
  readonly marginTop: string;
  readonly marginBottom: string;
}
/** The positioner's inline styles as they are now. */
export declare function captureSelectPositionerStyles(positioner: HTMLElement): SelectPositionerStyles;
/** Puts back styles captured by `captureSelectPositionerStyles`. */
export declare function restoreSelectPositionerStyles(element: HTMLElement | null, styles: Partial<SelectPositionerStyles>): void;
/** The elements `alignSelectPopup` measures and writes to. */
export interface AlignSelectElements {
  /** The select's trigger. */
  readonly trigger: HTMLElement;
  /** The positioner element. */
  readonly positioner: HTMLElement;
  /** The popup element. */
  readonly popup: HTMLElement;
  /** What scrolls: the `Select.List` when there is one, else the popup. */
  readonly scroller: HTMLElement;
  /** The `Select.Value` element and the selected item's `Select.ItemText`, when both exist. */
  readonly value?: HTMLElement | null | undefined;
  readonly text?: HTMLElement | null | undefined;
}
/** What `alignSelectPopup` did: placed the popup over the trigger, or gave up so the caller falls back to the anchored placement. */
export type AlignSelectResult =
/** Placed over the trigger. `reachedMax`: the popup is as tall as the viewport allows, so scrolling will not grow it. */
{
  readonly kind: "aligned";
  readonly reachedMax: boolean;
} |
/** The layout would be unusable (trigger at an edge, popup squeezed, pinch-zoom): the styles are left for the caller to restore. */
{
  readonly kind: "fallback";
};
/** The popup's `max-height` in px, or `Infinity` when it has none (or one that is not in px, such as `var(--available-height)` before layout). */
export declare function maxPopupHeightOf(popup: HTMLElement): number;
/**
 * Lays the popup over the trigger so the selected item's text sits on the value it replaces. The popup is pinned to the viewport's bottom (a list
 * taller than the room, scrolled so the selected item shows) or by its top edge (a list that fits). The caller measured nothing yet: the
 * positioner is as the browser laid it out, at its natural size. Returns `fallback` when the layout would be unusable; the styles written so far
 * are then the caller's to restore.
 */
export declare function alignSelectPopup(elements: AlignSelectElements, rtl: boolean): AlignSelectResult;
/**
 * An aligned popup that was cut short by the viewport grows as the list is scrolled toward the cut edge (the scroll offset that is still hidden
 * becomes height). Returns whether the popup has now reached its largest size.
 */
export declare function growAlignedSelect(elements: Pick<AlignSelectElements, "positioner" | "popup" | "scroller">): boolean | null;
//#endregion