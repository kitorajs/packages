import { ToastStore } from "../core/toast.js";
import "../core/index.js";
//#region src/dom/visibility.d.ts
/** Pause reason the visibility binding uses; distinct so hover and focus pauses stack with it. */
export declare const HIDDEN_PAUSE_REASON = "hidden";
/** Pauses `store` while `doc` is hidden; returns the unbind (which also resumes). */
export declare function pauseWhileHidden(store: Pick<ToastStore<unknown>, "pause" | "resume">, doc: Document): () => void;
//#endregion