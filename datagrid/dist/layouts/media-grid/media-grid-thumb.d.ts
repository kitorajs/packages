import { MediaGridThumbProps } from "./types.js";
//#region src/layouts/media-grid/media-grid-thumb.d.ts
/** The media grid card's default thumb: the image or video when there is a source, else an icon for the asset kind. Replace it with `options.Thumb`. */
export declare function MediaGridThumb<TRow>({ kind, src, aspect }: MediaGridThumbProps<TRow>): import("react/jsx-runtime").JSX.Element;
//#endregion