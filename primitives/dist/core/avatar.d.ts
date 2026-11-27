//#region src/core/avatar.d.ts
/** Where the avatar's image is in its life. */
export type ImageLoadingStatus = "idle" | "loading" | "loaded" | "error";
/** Something that happened to the image being loaded. */
export type ImageLoadingEvent =
/** The source was set or changed: a loader starts for a `src`, nothing can load without one. */
{
  type: "source";
  src: string | null | undefined;
} |
/** The loader reported the image loaded. */
{
  type: "load";
} |
/** The loader reported the image failed. */
{
  type: "error";
} |
/** The image was already complete when the loader looked (cached): loaded only when it has pixels. */
{
  type: "complete";
  naturalWidth: number;
};
/**
 * The status after `event`. A `load`, `error` or `complete` only counts while `loading`: it belongs to a
 * loader that a new source (or no source) has already replaced otherwise, so it is ignored.
 */
export declare function nextImageLoadingStatus(status: ImageLoadingStatus, event: ImageLoadingEvent): ImageLoadingStatus;
/** The image element is shown only once it has loaded. */
export declare function isAvatarImageVisible(status: ImageLoadingStatus): boolean;
/**
 * The fallback is shown while the image has not loaded, once its `delay` has passed. The delay exists so a
 * fast image does not flash the fallback first; `delay` is `undefined` for "no delay".
 */
export declare function isAvatarFallbackVisible(status: ImageLoadingStatus, delayPassed: boolean): boolean;
//#endregion