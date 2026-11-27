import { UseRubberBandOptions } from "../../keyboard/use-rubber-band.js";
//#region src/layouts/media-grid/use-rubber-band.d.ts
export type UseMediaGridRubberBandOptions = Omit<UseRubberBandOptions, 'selector' | 'getRowId'>;
/** `useDataGridRubberBand` bound to the media grid's cards. */
export declare function useMediaGridRubberBand(opts: UseMediaGridRubberBandOptions): DOMRect | null;
//#endregion