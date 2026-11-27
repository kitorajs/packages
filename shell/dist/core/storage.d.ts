//#region src/core/storage.d.ts
/** The inspector's remembered layout. */
export interface InspectorSnapshot {
  readonly width?: number;
  readonly open?: boolean;
}
/** The persistence seam: `load` once on mount, `save` on each settled change. */
export interface InspectorStore {
  load(): InspectorSnapshot | null;
  save(snapshot: InspectorSnapshot): void;
}
/** A store that keeps the snapshot in a closure (the default when a host wants one store shared by two shells). */
export declare function memoryInspectorStore(initial?: InspectorSnapshot | null): InspectorStore;
/** A snapshot from untrusted JSON (storage, a server), or null; never throws. */
export declare function parseInspectorSnapshot(raw: string | null): InspectorSnapshot | null;
//#endregion