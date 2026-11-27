import { CropView, Size } from "../core/crop.js";
//#region src/dom/canvas.d.ts
/** Largest export side when none is given, so a huge photo does not allocate a giant canvas. */
export declare const MAX_EXPORT = 4096;
/** How {@link renderCrop} encodes the result. */
export interface CropExportOptions {
  /** Output width in px; default the crop's size in source pixels (capped at {@link MAX_EXPORT}). */
  readonly width?: number;
  /** Image MIME type; default `image/png`. */
  readonly type?: string;
  /** Encoder quality for lossy types (0–1). */
  readonly quality?: number;
  /** Fill behind the image (rotated corners); default transparent. */
  readonly background?: string;
}
/** Draws `source` cropped as `view` under a `frame` and encodes it. Rejects when canvas 2D or encoding is unavailable. */
export declare function renderCrop(source: CanvasImageSource, image: Size, frame: Size, view: CropView, options?: CropExportOptions): Promise<Blob>;
//#endregion