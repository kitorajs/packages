//#region src/react/use-file-drop.d.ts
/** The two refs that take OS file drops: one on a stable ancestor for the bridge, one on the drop zone. */
export interface FileDrop {
  /** Put on an element that stays mounted (it owns the bridge). */
  readonly bridgeRef: (el: HTMLElement | null) => (() => void) | undefined;
  /** Put on the drop zone. */
  readonly zoneRef: (el: Element | null) => (() => void) | undefined;
}
/** Takes OS file drops on one zone; `enabled: false` leaves every drag to the browser. */
export declare function useFileDrop(onFiles: (files: readonly File[]) => void, { enabled, id }?: {
  readonly enabled?: boolean;
  readonly id?: string;
}): FileDrop;
//#endregion