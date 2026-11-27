//#region src/core/crop.d.ts
/** A width and height in pixels. */
export interface Size {
  readonly width: number;
  readonly height: number;
}
/** An x/y position in pixels. */
export interface Point {
  readonly x: number;
  readonly y: number;
}
/** The user's view of the image under the frame. */
export interface CropView {
  /** 1 = the smallest scale that still covers the frame. */
  readonly zoom: number;
  /** Degrees, clockwise. Any value; quarter turns and a fine straighten both live here. */
  readonly rotation: number;
  /** Pan of the image centre from the frame centre, in frame pixels. */
  readonly offset: Point;
}
/** The view a freshly loaded image starts with. */
export declare const INITIAL_VIEW: CropView;
/** Highest zoom the cropper allows over the covering scale. */
export declare const MAX_ZOOM = 5;
/** An aspect choice: a ratio (width / height), or `undefined` for the image's own. */
export interface AspectPreset {
  readonly id: string;
  readonly label: string;
  readonly ratio: number | undefined;
}
/** The presets the cropper shows by default. */
export declare const ASPECT_PRESETS: readonly AspectPreset[];
/** The largest frame of `ratio` that fits `bounds` (minus `padding` on every side). */
export declare function fitFrame(bounds: Size, ratio: number, padding?: number): Size;
/** Image pixels → frame pixels at zoom 1: the smallest scale where the image covers the frame. */
export declare function coverScale(image: Size, frame: Size, rotation: number): number;
/** Total image → frame scale for a view. */
export declare function viewScale(image: Size, frame: Size, view: CropView): number;
/**
 * Clamps zoom to [1, MAX_ZOOM] and the pan so the image still covers the
 * frame. The pan limit is worked out in the image's own axes (where the
 * image is an axis-aligned rectangle), then turned back.
 */
export declare function clampView(image: Size, frame: Size, view: CropView): CropView;
/**
 * Zooms about a point (the pointer, in frame pixels from the frame centre) so
 * the image pixel under it stays put, then clamps.
 */
export declare function zoomAt(image: Size, frame: Size, view: CropView, nextZoom: number, focus: Point): CropView;
/** The crop in source-image pixels: centre, size and the rotation to apply about the centre. */
export interface CropArea {
  readonly centerX: number;
  readonly centerY: number;
  readonly width: number;
  readonly height: number;
  readonly rotation: number;
}
/** What a server needs to reproduce the crop from the original file. */
export declare function cropArea(image: Size, frame: Size, view: CropView): CropArea;
/** The 2D drawing context surface `drawCrop` needs; a `CanvasRenderingContext2D` satisfies it. */
export interface CropContext {
  translate(x: number, y: number): void;
  rotate(angle: number): void;
  scale(x: number, y: number): void;
  drawImage(image: CanvasImageSource, dx: number, dy: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  fillStyle: string | CanvasGradient | CanvasPattern;
  save(): void;
  restore(): void;
}
/**
 * Draws the cropped result into an `output` sized canvas with the same
 * transform the screen used, so what you saw is what you get.
 */
export declare function drawCrop(ctx: CropContext, source: CanvasImageSource, image: Size, frame: Size, view: CropView, output: Size, background?: string): void;
//#endregion