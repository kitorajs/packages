import { UseLongPressOptions } from "../../keyboard/use-long-press.js";
//#region src/layouts/media-grid/use-long-press.d.ts
export type UseMediaGridLongPressOptions = Omit<UseLongPressOptions, 'selector' | 'getRowId'>;
/** `useDataGridLongPress` bound to the media grid's cards. */
export declare function useMediaGridLongPress(opts: UseMediaGridLongPressOptions): {
  onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  onPointerMove: () => void;
  shouldSuppressClick: () => boolean;
};
//#endregion