import { UndoWindow } from "../core/undo.js";
import "../core/index.js";
//#region src/dom/unload.d.ts
/** Flushes `win` on the window's `pagehide`; returns the unbind (call it once the window settles). */
export declare function flushOnPageHide(target: Pick<Window, "addEventListener" | "removeEventListener">, win: Pick<UndoWindow, "flush">): () => void;
//#endregion