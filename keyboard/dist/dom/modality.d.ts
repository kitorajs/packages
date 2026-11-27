//#region src/dom/modality.d.ts
/** How the user is interacting. */
export declare const MODALITIES: readonly ["keyboard", "pointer", "virtual"];
/** One of `MODALITIES`: whether the user is on the keyboard, a pointer or virtual activation (a screen reader's click). */
export type Modality = (typeof MODALITIES)[number];
/** The attribute on `<html>` that carries the modality. */
export declare const MODALITY_ATTR = "data-modality";
/** Reads and follows a document's modality. */
export interface ModalityTracker {
  current(): Modality;
  subscribe(listener: (modality: Modality) => void): () => void;
  /** Drops this reference; the listeners go when the last one does. */
  release(): void;
}
/**
 * Tracks `doc`'s modality until `release` (K77). `attribute` (default true)
 * writes `data-modality` on `<html>` (K76); the first tracker of a document
 * decides it.
 */
export declare function trackModality(doc: Document, options?: {
  readonly attribute?: boolean;
}): ModalityTracker;
//#endregion