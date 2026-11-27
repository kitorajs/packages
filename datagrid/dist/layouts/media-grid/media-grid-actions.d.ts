import { MediaGridActionOverlayProps } from "./types.js";
//#region src/layouts/media-grid/media-grid-actions.d.ts
/**
 * The media grid card's default action buttons, shown in the bottom-right corner on hover and hidden in select mode; replace it with `options.ActionOverlay`.
 */
export declare function MediaGridActionOverlay<TRow>({ row, actions, hidden }: MediaGridActionOverlayProps<TRow>): import("react/jsx-runtime").JSX.Element | null;
//#endregion