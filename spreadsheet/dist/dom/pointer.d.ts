//#region src/dom/pointer.d.ts
/** Call `move` on every pointer move and `up` once on release, on the window. Returns a function that stops tracking early. */
export declare function trackPointer(move: (e: PointerEvent) => void, up?: (e: PointerEvent) => void): () => void;
//#endregion