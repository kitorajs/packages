import { FieldRecord, FormEvent, Listener, Unsubscribe } from "../core/types.js";
import { FormInspection } from "../core/store.js";
import "../core/index.js";
//#region src/devtools/model.d.ts
/** What the inspector needs from a store — any `FormStore` satisfies it. */
export interface InspectableForm {
  inspect(): FormInspection;
  onEvent(listener: (e: FormEvent) => void): Unsubscribe;
  getValues(): unknown;
  getModel(): unknown;
  subscribe(path: string, listener: Listener): Unsubscribe;
}
/** Record members whose change re-renders a field (every `FieldRecord` key; a record is replaced when one changes). */
export declare const RECORD_KEYS: readonly ["value", "error", "warning", "touched", "dirty", "validating", "registered", "kind", "origin", "active", "required", "disabled", "readOnly", "options", "save"];
/** One of {@link RECORD_KEYS}: a field record member the devtools track. */
export type RecordKey = (typeof RECORD_KEYS)[number];
/** Timeline length: older events drop off (the panel is a debugging aid, not a log store). */
export declare const TIMELINE_LIMIT = 200;
/** The members that differ between two records of one field — why its subscribers re-rendered. */
export declare function recordDiff(prev: Readonly<FieldRecord> | undefined, next: Readonly<FieldRecord>): RecordKey[];
/** Per-field render count and the reason for the latest one. */
export interface RenderStat {
  count: number;
  why: readonly RecordKey[];
}
/**
 * Fold one inspection into the render stats: a field whose record object was
 * replaced since `prev` re-rendered once (fields subscribe by record identity);
 * the reason is the members that differ. Untouched fields keep their stats.
 */
export declare function countRenders(prev: FormInspection | null, next: FormInspection, stats: ReadonlyMap<string, RenderStat>): Map<string, RenderStat>;
/** One timeline row. */
export interface TimelineLine {
  ts: number;
  type: FormEvent["type"];
  path: string;
  /** `user` / `external` / `programmatic` for a change; empty otherwise. */
  origin: string;
  /** A short, event-specific summary ("valid", "submitting", "3 paths"). */
  detail: string;
}
/** Summarize an event for the timeline. Exhaustive over `FormEvent`: a new event type is a compile error here. */
export declare function timelineLine(e: FormEvent): TimelineLine;
/** One-line preview of a value for the state table: strings quoted, JSON cut to {@link VALUE_PREVIEW_CHARS} with an ellipsis, `undefined` as an em dash. */
export declare function previewValue(v: unknown): string;
//#endregion