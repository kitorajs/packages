import { FormEvent, LeaveReason } from "./types.js";
import { Plugin, StorageCapability } from "./plugin.js";
//#region src/core/plugins.d.ts
/** In-memory storage driver (tests / SSR-neutral default). */
export declare function memoryStorage(initial?: unknown): StorageCapability;
/** Default quiet period before a draft is written (ms). Long enough to coalesce a typing burst into one storage write. */
export declare const PERSIST_DEBOUNCE_MS = 300;
/** Default draft schema version. Bump it (or pass `version`) when the form's value shape changes. */
export declare const PERSIST_DRAFT_VERSION = 1;
/** What `persist` writes to storage: the value tree tagged with the draft schema version. */
export interface PersistedDraft {
  version: number;
  values: unknown;
  /** The wizard step the person was on (H15); absent on a form without steps (and on drafts from before it existed). */
  step?: string;
}
/**
 * Why a stored draft was thrown away instead of restored (L7). Closed set:
 * - `futureVersion` — written by a NEWER build than this one (a rolled-back deploy, a second tab on the new version); this build cannot know its shape
 * - `noMigration` — older, but the `migrations` chain has no step for one of the versions in between (a legacy unversioned draft is version 0)
 * - `migrationFailed` — a step threw or returned `null` (the draft did not have the shape that step expects)
 */
export declare const DRAFT_DISCARD_REASONS: {
  readonly futureVersion: "future-version";
  readonly noMigration: "no-migration";
  readonly migrationFailed: "migration-failed";
};
/** Why a stored draft was discarded (see {@link DRAFT_DISCARD_REASONS}). */
export type DraftDiscardReason = (typeof DRAFT_DISCARD_REASONS)[keyof typeof DRAFT_DISCARD_REASONS];
/** Reported to `onDiscard` (and logged) when a draft is not restored. `fromVersion` 0 = a legacy unversioned draft. */
export interface DraftDiscard {
  reason: DraftDiscardReason;
  fromVersion: number;
  toVersion: number;
  error?: unknown;
}
/** One upgrade step: the draft's values at version N in, the values at N + 1 out (`null` = not upgradeable). */
export type DraftMigration = (values: unknown) => unknown;
/** Version a legacy draft (a bare value tree saved before drafts were versioned) is treated as. */
export declare const LEGACY_DRAFT_VERSION = 0;
/** Options of the `persist` plugin: where drafts are stored, how often they save and how old drafts are upgraded. */
export interface PersistOptions {
  storage: StorageCapability;
  /** Quiet period before saving, in ms. `0` saves synchronously on every change. Default {@link PERSIST_DEBOUNCE_MS}. */
  debounceMs?: number;
  /** Version stamped on saved drafts. Bump it when the form's value shape changes, and add the step to `migrations`. Default {@link PERSIST_DRAFT_VERSION}. */
  version?: number;
  /**
   * The upgrade chain (L7), keyed by the version a step upgrades FROM:
   * `{ 1: v1ToV2, 2: v2ToV3 }` restores a v1 draft into a v3 form by running
   * both steps in order. Key `0` upgrades a legacy unversioned draft. A draft
   * the chain cannot bring to `version` is discarded (see {@link DRAFT_DISCARD_REASONS}).
   */
  migrations?: Readonly<Record<number, DraftMigration>>;
  /**
   * One-shot upgrade, the pre-chain API: gets any mismatched draft and its
   * version (`undefined` for a legacy draft); return the values or `null`.
   * Used only when `migrations` is not given.
   */
  migrate?: (values: unknown, fromVersion: number | undefined) => unknown;
  /** Told about every discarded draft (also logged with `console.warn`): show "your old draft could not be restored". */
  onDiscard?: (discard: DraftDiscard) => void;
  /**
   * Gate each save: return false to skip it. `tabSync().isLeader` goes here so
   * only ONE tab writes the shared draft (L6) — several tabs saving the same
   * key race and the slowest write wins.
   */
  saveIf?: () => boolean;
  /** Save the current wizard step with the values and resume there (H15). Default true; a `<Wizard>` validates the steps before it on resume. */
  step?: boolean;
}
/** The outcome of reading a stored draft: values to apply, nothing stored, or a discard to report. */
type DraftRead = {
  kind: "apply";
  values: unknown;
  step?: string;
} | {
  kind: "none";
} | {
  kind: "discard";
  discard: DraftDiscard;
};
/**
 * Bring a stored draft to `version` (pure; never throws). The chain runs one
 * step per version; any gap, failure or future version is a discard.
 */
export declare function readDraft(saved: unknown, version: number, opts?: Pick<PersistOptions, "migrations" | "migrate">): DraftRead;
/**
 * Autosave/draft: restores a saved draft on setup (silently), then saves the
 * value tree after edits. Sensitivity-aware: sensitive (no-persist) fields are dropped
 * from the saved draft, so PII/PCI never lands in storage.
 *
 * Lifecycle (L7):
 * - saves on `change` and `reset` events, debounced by `debounceMs`, when `saveIf` allows;
 * - a successful submit cancels any pending save and CLEARS the draft, so the
 *   next visit does not resurrect already-submitted data; a failed submit keeps it;
 * - drafts are stored as {@link PersistedDraft}; an older one runs through the
 *   `migrations` chain, and one that cannot be upgraded is cleared and reported
 *   (`onDiscard` + `console.warn`) — never applied to a form whose shape changed, never a crash;
 * - teardown (`store.destroy()`) flushes a pending save.
 * An async `storage.load()` is applied when it resolves, keeping fields the
 * user already edited.
 */
export declare function persist(opts: PersistOptions): Plugin;
/** Forwards every instrumentation event to a sink (analytics / telemetry). */
export declare function analytics(track: (e: FormEvent) => void): Plugin;
/** What `saveOnLeave`'s `when` and `save` receive when the form is left. */
export interface LeaveContext<T = unknown> {
  reason: LeaveReason;
  /** Whether the values differ from the baseline at the moment of leaving. */
  dirty: boolean;
  /** The editable values (`getValues()`), what an app maps to its own draft input. */
  values: T;
  /** The submit payload (`serialize()`: inactive and `local` fields left out, codecs applied). */
  payload: unknown;
}
/** `saveOnLeave()` options: when a leave should save, and the fire-and-forget save itself. */
export interface SaveOnLeaveOptions<T = unknown> {
  /**
   * Whether to save on this leave. Default: only when dirty. A host that saves a
   * draft of a NEW record whether or not anything changed passes `() => isNew`.
   */
  when?: (ctx: LeaveContext<T>) => boolean;
  /**
   * Sends the draft. Fire-and-forget: the form is already gone, so a rejection is
   * reported through `onError` (default `console.error`) and never thrown.
   */
  save: (ctx: LeaveContext<T>) => void | Promise<void>;
  onError?: (error: unknown) => void;
}
/**
 * Gap F — save a server draft when the form is left (`<Form>` unmounts, or the
 * host calls `store.leave(reason)`). Built only on the `leave` event; the
 * kernel decides nothing about drafts. Which keys go and how empties are
 * stripped is the app's mapping in `save`, never a plugin policy.
 *
 * `T` is the values type of the form this plugin is passed to (`useForm<T>({ plugins })`).
 */
export declare function saveOnLeave<T = unknown>(opts: SaveOnLeaveOptions<T>): Plugin;
/** Submit transport: how the payload leaves the client. */
export declare function transport(send: (payload: unknown) => void | Promise<void>): Plugin;
/** The plugin {@link devtools} returns, with the buffers it records into. */
export interface DevtoolsPlugin extends Plugin {
  events: FormEvent[];
  changes: Array<{
    path: string;
    value: unknown;
    origin: string;
  }>;
}
/** Records events + changes into in-memory buffers for inspection/debugging. */
export declare function devtools(): DevtoolsPlugin;
//#endregion
export {};