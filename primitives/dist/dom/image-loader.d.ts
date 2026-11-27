import { ImageLoadingEvent } from "../core/avatar.js";
//#region src/dom/image-loader.d.ts
/** How the image is requested (the `<img>` attributes of the same names). */
export interface ImageLoaderOptions {
  referrerPolicy?: ReferrerPolicy | undefined;
  crossOrigin?: "anonymous" | "use-credentials" | "" | undefined;
}
/**
 * Start loading `src` and call `onEvent` with `load`, `error`, or `complete` (an already-cached image is
 * complete before any event fires). Returns a function that stops reporting (a later load is dropped).
 */
export declare function loadImage(src: string, options: ImageLoaderOptions, onEvent: (event: ImageLoadingEvent) => void): () => void;
//#endregion