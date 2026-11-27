import { MediaGridCardProps } from "./types.js";
//#region src/layouts/media-grid/media-grid-card.d.ts
/** One media grid card (thumb, checkbox, actions and meta): a click opens it, or toggles it in select mode; replace it with `options.Card`. */
export declare function MediaGridCard<TRow>({ row, rowId, selected, selectMode, options, onToggle, onOpen }: MediaGridCardProps<TRow>): import("react/jsx-runtime").JSX.Element;
//#endregion