import { Point, Rect } from "../core/geometry.js";
//#region src/dom/preview.d.ts
/** The fallback stacking value when the Popover API is missing: above the overlay kit's tooltip band. */
export declare const PREVIEW_FALLBACK_Z = "var(--dnd-layer-preview, var(--overlay-layer-tooltip, 110))";
/**
 * An app-rendered preview (D19): draw into `container` (React: a portal into
 * it), return a cleanup. The container is already positioned on the source's box.
 */
export type PreviewRenderer<TSource> = (container: HTMLElement, source: TSource) => (() => void) | void;
/** True when the Popover API is available, so the preview can join the top layer (D131). */
export declare function supportsPopover(): boolean;
/**
 * A copy of `el` that is safe to show twice: no ids (duplicates break labels
 * and axe), no kit markers, iframes and media replaced by empty boxes of the
 * same size, hidden from assistive tech and inert.
 */
export declare function clonePreview(el: Element): Element;
/** A live preview. */
export interface Preview {
  readonly element: HTMLElement;
  /** True when the wrapper is in the top layer; false on the fixed-position fallback. */
  readonly topLayer: boolean;
  /** Moves the preview by the drag transform (viewport px). */
  moveBy(offset: Point): void;
  /** Where the preview's box is now, from its origin and offset (no layout read). */
  rect(): Rect;
  /** Animates the preview onto `rect` (the drop slot, or home); resolves when it lands. */
  flyTo(rect: Rect, timing: {
    readonly duration: number;
    readonly easing: string;
  }): Promise<void>;
  remove(): void;
}
/** What a preview shows. */
export type PreviewContent<TSource> = {
  readonly kind: "clone";
} | {
  readonly kind: "custom";
  readonly render: PreviewRenderer<TSource>;
  readonly source: TSource;
};
/** `createPreview` options. */
export interface PreviewOptions {
  /** Rendered size over layout size of the source (D87): a clone drawn under `scale(0.5)` is scaled to match. */
  readonly scale?: number;
  /** False forces the fixed-position fallback, for comparison demos and tests. */
  readonly topLayer?: boolean;
}
/** Creates the preview on top of `source`'s box `origin`; see the file header. */
export declare function createPreview<TSource>(source: Element, origin: Rect, content: PreviewContent<TSource>, options?: PreviewOptions): Preview;
//#endregion