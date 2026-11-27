import { DataGridLayout } from "../types.js";
import { MediaGridOptions } from "./types.js";
//#region src/layouts/media-grid/media-grid-layout.d.ts
/**
 * Creates the media grid (gallery) layout: responsive thumbnail cards with select mode, marquee and long-press selection, keyboard nav and drag reorder.
 */
export declare function mediaGridLayout<TRow>(options?: MediaGridOptions<TRow>): DataGridLayout<TRow>;
//#endregion