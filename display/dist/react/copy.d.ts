import { ClipboardAdapter } from "../core/adapters.js";
//#region src/react/copy.d.ts
/** How long the copied / failed state shows before returning to idle. */
export declare const COPY_FEEDBACK_MS = 1400;
/** The states of a copy action: `idle`, `copied` (written) and `failed` (the clipboard refused). */
export declare const COPY_STATES: readonly ["idle", "copied", "failed"];
/** A copy action's state: one of `COPY_STATES`. */
export type CopyState = (typeof COPY_STATES)[number];
/** Options for `useCopy`: a clipboard of its own and a callback after each attempt. */
export interface UseCopyOptions {
  /** A clipboard for this hook only; default the provider's (the async Clipboard API). */
  readonly clipboard?: ClipboardAdapter;
  /** Called after each attempt with the text and whether it was written. */
  readonly onCopy?: (text: string, ok: boolean) => void;
}
/** Copies text through the clipboard adapter and reports `copied` or `failed` for `COPY_FEEDBACK_MS` before returning to `idle`. `copy` resolves to whether the text was written. */
export declare function useCopy(options?: UseCopyOptions): {
  readonly state: CopyState;
  readonly copy: (text: string) => Promise<boolean>;
};
//#endregion