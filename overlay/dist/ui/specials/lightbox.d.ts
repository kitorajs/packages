import { PresetProps } from "../preset.js";
import { ReactNode } from "react";
//#region src/ui/specials/lightbox.d.ts
/** One image of a `Lightbox`: its source, alternative text, caption and thumbnail. */
export interface LightboxItem {
  /** The full-size image. */
  readonly src: string;
  /** Required: an image without alternative text is not accessible. */
  readonly alt: string;
  /** Shown under the image. */
  readonly caption?: ReactNode;
  /** Small image for the strip; default `src`. */
  readonly thumb?: string;
}
/** A horizontal drag shorter than this (px) is a tap, not a swipe. */
export declare const SWIPE_THRESHOLD_PX = 48;
/**
 * The index `delta` steps from `index`; wraps when `loop`, else clamps at the
 * ends (so a swipe past the last item stays on it).
 */
export declare function stepIndex(index: number, delta: number, count: number, loop: boolean): number;
/**
 * A finished drag → the gallery step: `1` (next), `-1` (previous) or `0`.
 * Mostly-vertical or short drags are not swipes. Left is next in LTR; `rtl`
 * mirrors it, as it mirrors the arrow keys.
 */
export declare function swipeStep(dx: number, dy: number, rtl: boolean, threshold?: number): -1 | 0 | 1;
export interface LightboxProps<T extends LightboxItem = LightboxItem> extends Omit<PresetProps<void>, "guard" | "modal" | "onResult"> {
  /** The images (or other items with `renderItem`) to page through. */
  readonly items: readonly T[];
  /** Controlled current index; pair with `onIndexChange`. */
  readonly index?: number;
  /**
   * The item shown first when `index` is not controlled.
   * @default 0
   */
  readonly defaultIndex?: number;
  /** Called when the user moves to another item (arrows, swipe, thumbnail), with its index. */
  readonly onIndexChange?: (index: number) => void;
  /**
   * Whether to wrap from the last item to the first.
   * @default false
   */
  readonly loop?: boolean;
  /** The thumbnail strip; default on when there is more than one item. */
  readonly thumbnails?: boolean;
  /** Accessible name of the viewer; default the catalog's `lightbox`. */
  readonly title?: string;
  /** Draw an item yourself (a video, a PDF page); default an `<img>`. Mark the morph target with `MORPH_TARGET_ATTRIBUTE`. */
  readonly renderItem?: (item: T, index: number) => ReactNode;
}
/** A full-screen media viewer: one item at a time with previous and next, swipe, arrow keys, a counter and a thumbnail strip. */
export declare function Lightbox<T extends LightboxItem = LightboxItem>({ items, index, defaultIndex, onIndexChange, loop, thumbnails, title, renderItem, ...preset }: LightboxProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion