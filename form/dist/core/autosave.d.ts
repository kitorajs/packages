//#region src/core/autosave.d.ts
/** Save status of one field, held in its `FieldRecord.save` (absent = never saved). */
export declare const SAVE_STATUSES: readonly ["saving", "saved", "error"];
/** One field's save status: `saving`, `saved` or `error` (see {@link SAVE_STATUSES}). */
export type SaveStatus = (typeof SAVE_STATUSES)[number];
export interface SaveState {
  /** Where the field's last save stands. */
  status: SaveStatus;
  /** The failure message when `status` is `"error"`. */
  error?: string;
}
/** When a field is saved. */
export declare const AUTOSAVE_TRIGGERS: readonly ["blur", "change"];
/** When autosave writes a field: on `blur`, or on a debounced `change` (see {@link AUTOSAVE_TRIGGERS}). */
export type AutosaveTrigger = (typeof AUTOSAVE_TRIGGERS)[number];
/** Default debounce for `on: "change"` (ms). */
export declare const AUTOSAVE_DEBOUNCE_MS = 600;
/** Message when a save rejects with something that is not an Error. */
export declare const AUTOSAVE_FAILED_MESSAGE = "Couldn't save";
/** What `save` receives besides the patch. `V` is the form's value type. */
export interface AutosaveContext<V = unknown> {
  path: string;
  signal: AbortSignal;
  /** N9 — the whole current value tree, for a mutation that takes the full input on every toggle. */
  values: V;
}
/** The store's `autosave` option: the per-field save call, its trigger and debounce, and which paths it covers. */
export interface AutosaveOptions<V = unknown> {
  /** Persist one field. `patch` is the field's value nested under its path. Reject to report a failure. */
  save: (patch: Record<string, unknown>, ctx: AutosaveContext<V>) => Promise<unknown>;
  on?: AutosaveTrigger;
  debounceMs?: number;
  /**
   * N10 — autosave only these paths (and what is below them); every other field waits
   * for the form's own submit. Default: every field.
   */
  paths?: readonly string[];
}
//#endregion