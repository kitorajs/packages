import { ClipboardAdapter } from "../dom/clipboard.js";
//#region src/react/use-copy.d.ts
/** How long `copied` stays true. */
export declare const COPIED_MS = 1500;
/** Options for {@link useCopy}: the clipboard to write to and how long `copied` stays true. */
export interface UseCopyOptions {
  /** Replaces the provider's (or the browser's) clipboard for this hook. */
  readonly clipboard?: ClipboardAdapter;
  /**
   * How long `copied` stays true, in ms (`COPIED_MS`).
   * @default 1500
   */
  readonly resetAfter?: number;
}
/** Copies text through the clipboard adapter and keeps `copied` true for a moment; `copy` resolves false when the write fails. */
export declare function useCopy(options?: UseCopyOptions): {
  readonly copied: boolean;
  readonly copy: (text: string) => Promise<boolean>;
};
//#endregion