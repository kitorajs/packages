//#region src/core/select.d.ts
/** A scroll offset within this many px of an edge counts as AT the edge (sub-pixel scrolling and rounding). */
export declare const SCROLL_EDGE_TOLERANCE_PX = 1;
/** A rectangle in viewport pixels. */
export interface SelectRect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}
/** Which scroll arrows show: ▲ once scrolled off the start, ▼ while there is more below. */
export declare function scrollArrowVisibility(scrollTop: number, scrollHeight: number, clientHeight: number): {
  readonly up: boolean;
  readonly down: boolean;
};
/** How far from the viewport's top or bottom the trigger may be before the popup stops overlaying it (a popup that cannot grow either way is useless). */
export declare const SELECT_TRIGGER_COLLISION_PX = 20;
/** The popup keeps this far from the viewport's left and right edges. */
export declare const SELECT_EDGE_PADDING_PX = 5;
/** The margins the positioner falls back to when its style gives none. */
export declare const SELECT_DEFAULT_MARGIN_PX = 10;
/** The smallest height an aligned popup may have before the layout falls back to the plain, anchored placement. */
export declare const SELECT_DEFAULT_MIN_HEIGHT_PX = 100;
/** What `planSelectAlignment` measures: the trigger, positioner, value and text boxes, the viewport and the margins. */
export interface SelectAlignInput {
  readonly triggerRect: SelectRect;
  /** The positioner as laid out before the alignment, at its natural size. */
  readonly positionerRect: SelectRect;
  /** The `Select.Value` element and the selected item's `Select.ItemText`; without both the popup is aligned to the trigger's left edge. */
  readonly valueRect?: SelectRect | undefined;
  readonly textRect?: SelectRect | undefined;
  readonly rtl: boolean;
  readonly viewportWidth: number;
  /** `document.documentElement.clientHeight`. */
  readonly viewportHeight: number;
  readonly marginTop: number;
  readonly marginBottom: number;
  readonly minHeight: number;
  /** The popup's `max-height` in px, or `Infinity`. */
  readonly maxPopupHeight: number;
  readonly popupBorderBottom: number;
  /** The scroller's `scrollHeight`. */
  readonly scrollHeight: number;
}
/** The first pass: where the popup goes sideways, and how tall it would be to reach the viewport's bottom edge from the selected item's row. */
export interface SelectAlignPlan {
  /** `left` in px (clamped inside the viewport). */
  readonly left: number;
  /** The positioner's height to set. */
  readonly height: number;
  /** The scroll offset that puts the selected item over the value (before the clamp to what the scroller can scroll). */
  readonly scrollTop: number;
  /** The height that would reach the viewport's bottom edge: the part of it that does not fit is `scrollTop`. */
  readonly idealHeight: number;
  /** The viewport's height less both margins. */
  readonly usableHeight: number;
  /** The room under the positioner's margins. */
  readonly maxHeight: number;
}
/**
 * The first pass of `alignItemWithTrigger`. The popup's top is where the selected item's text centre lands on the value's centre; its bottom is the
 * viewport's bottom edge (less the margins), so its ideal height is the room from there down. A popup taller than the viewport is cut to it and
 * the rest becomes the scroll offset.
 */
export declare function planSelectAlignment(input: SelectAlignInput): SelectAlignPlan;
/** What `finishSelectAlignment` needs on top of the first pass: the plan and the scroller's real measurements. */
export interface SelectAlignFinishInput extends SelectAlignInput {
  readonly plan: SelectAlignPlan;
  /** What the scroller can scroll once the plan's height is set. */
  readonly maxScrollTop: number;
  /** The text's centre relative to the viewport, for `--transform-origin`; absent without a value and a text. */
  readonly textCenterY?: number | undefined;
  /** The browser is Safari and the page is pinch-zoomed (it does not place a fixed popup right then). */
  readonly pinchZoomed: boolean;
}
/** The layout the DOM writes, or the order to give up and place the popup against the trigger instead. */
export type SelectAlignment = {
  readonly kind: "fallback";
} | {
  readonly kind: "aligned";
  readonly left: number;
  /** The positioner's height. */
  readonly height: number;
  /** Pinned by its top edge (`top` in px) or by the viewport's bottom edge (`bottom: 0`). */
  readonly anchor: {
    readonly edge: "top";
    readonly top: number;
  } | {
    readonly edge: "bottom";
  };
  /** Where to scroll the list to. */
  readonly scrollTo: "end" | number;
  /** `--transform-origin` as a percentage down the popup, when the text's position is known. */
  readonly transformOriginY: number | null;
  /** The popup already spans what the viewport allows: it will not grow when scrolled. */
  readonly reachedMax: boolean;
};
/**
 * The second pass, once the plan's height is applied and the scroller's real `maxScrollTop` is known. A list taller than the room is pinned to the
 * viewport's bottom with the scroll offset that shows the selected item over the trigger; a list that fits is pinned by its top edge. A trigger
 * too near the top or bottom of the viewport, a list that would be squeezed below `minHeight`, or a pinch-zoomed Safari give up (`fallback`).
 */
export declare function finishSelectAlignment(input: SelectAlignFinishInput): SelectAlignment;
/** What `growOnScroll` needs: the positioner's height, how far it may grow, the scroll offsets and which edge it is pinned by. */
export interface SelectGrowInput {
  /** The positioner's current height. */
  readonly currentHeight: number;
  /** The most it may grow to: the viewport less the margins, or the popup's `max-height`. */
  readonly maxAvailableHeight: number;
  readonly scrollTop: number;
  readonly maxScrollTop: number;
  /** The positioner is pinned by its top edge (it can only grow downwards) or by the viewport's bottom edge (upwards). */
  readonly pinnedTop: boolean;
}
/** What `growOnScroll` changes: the new height and scroll offset, each only when it changes. */
export interface SelectGrow {
  /** The new positioner height, when it changes. */
  readonly height?: number;
  /** The new scroll offset, when it changes. */
  readonly scrollTop?: number;
  /** From now on the popup is as tall as it gets. */
  readonly reachedMax: boolean;
}
/**
 * An aligned popup that was cut short by the viewport grows as the list is scrolled toward the cut edge, so scrolling consumes the viewport's
 * room before it scrolls the content: what the scroll offset says is still hidden becomes height, up to `maxAvailableHeight`.
 */
export declare function growOnScroll(input: SelectGrowInput): SelectGrow;
/** How often a held scroll arrow steps to the next item (ms). */
export declare const SCROLL_ARROW_INTERVAL_MS = 40;
/** An item's vertical extent inside the scroller. */
export interface ScrollArrowItem {
  readonly offsetTop: number;
  readonly offsetHeight: number;
}
/**
 * The scroll offset one step of a held scroll arrow goes to: ▲ reveals the item just above the first fully visible one, ▼ the item just below
 * the last fully visible one, so the list moves item by item rather than by pixel. At the end it goes to the end.
 */
export declare function scrollArrowTarget(items: readonly ScrollArrowItem[], up: boolean, scrollTop: number, clientHeight: number, arrowHeight: number, maxScrollTop: number): number;
//#endregion