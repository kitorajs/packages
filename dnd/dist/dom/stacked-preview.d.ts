import { DragSource } from "../core/types.js";
import { PreviewRenderer } from "./preview.js";
//#region src/dom/stacked-preview.d.ts
/** How many items the stack draws; the badge still counts all of them. */
export declare const STACK_PREVIEW_MAX = 3;
/** Offset between two cards of the stack, px. */
export declare const STACK_PREVIEW_STEP_PX = 4;
/** Marks the count badge, for styling and tests. */
export declare const STACK_BADGE_ATTR = "data-dnd-count";
/** `stackedPreview` options. */
export interface StackedPreviewOptions {
  /** Cards drawn; default {@link STACK_PREVIEW_MAX}. */
  readonly max?: number;
  /** Show the count badge for a batch; default true. */
  readonly badge?: boolean;
  /**
   * Widest a card may draw, in px; wider sources are clipped to it. For rows
   * that span a whole table or grid, where a full-width stack hides the drop
   * slot under it. The stack keeps its top-left at the pressed item's corner,
   * so a press far to the right of `maxWidth` holds the stack to its left.
   * Absent = each card as wide as its source.
   */
  readonly maxWidth?: number;
}
/**
 * A preview renderer that stacks the batch's items (the pressed one on top)
 * and badges the count; pass it as `presentation.renderPreview`.
 */
export declare function stackedPreview(options?: StackedPreviewOptions): PreviewRenderer<Pick<DragSource<unknown>, "id" | "ids">>;
//#endregion