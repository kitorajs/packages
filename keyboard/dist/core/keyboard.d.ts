import { ChangeKind, ConflictPolicy, DispatchOutcome, IgnoreReason, InvokedBy, KeymapLayer, Platform, RuleVerdict } from "./vocabulary.js";
import { KeyStroke } from "./keys.js";
import { ContextKeys, ContextProvider } from "./context.js";
import { ArgsOf, CommandId, CommandManifest, CommandRegistry, CommandSpec, Middleware, RunArgs, RunResult } from "./commands.js";
import { AddOptions, CompiledRule, KeybindingRule, Keymap, KeymapHandle } from "./keymap.js";
import { Finding } from "./analyze.js";
//#region src/core/keyboard.d.ts
/** A keybinding rule typed against a manifest: the command id is checked and `args` takes that command's arg type (K43, K140, K142). */
export type KeybindingFor<M extends CommandManifest> = { [Id in CommandId<M>]: KeybindingRule<Id, ArgsOf<M[Id]>>; }[CommandId<M>];
/** Options for `createKeyboard`: the platform, sequence timeout, conflict policy and start-up switches. */
export interface KeyboardOptions {
  /** The platform `Mod` and platform variants resolve against. */
  readonly platform: Platform;
  /**
   * How long a started sequence waits for its next key, in ms (K23).
   * @default 1000
   */
  readonly sequenceTimeout?: number;
  /**
   * What `bind` does with a conflict or an invalid rule (K34).
   * @default "warn"
   */
  readonly conflicts?: ConflictPolicy;
  /**
   * The clock (ms), read through a call so fake timers work.
   * @default `Date.now`
   */
  readonly now?: () => number;
  /** Receives registration findings under the `warn` policy. The default logs each finding except `shadowed` with `console.warn`. */
  readonly report?: (finding: Finding) => void;
  /**
   * Whether single-character shortcuts (`j`, `?`, `g i`) are on at start (K129); `setCharacterKeys` switches them at run time.
   * @default true
   */
  readonly characterKeys?: boolean;
  /**
   * Whether to also report `screen-reader` findings when rules are bound (K132), as a development lint.
   * @default false
   */
  readonly screenReaderLint?: boolean;
}
/** What the dom layer knows about the event that the core cannot see. */
export interface DispatchEnv {
  /** Focus is in an editable field (input, textarea, select, contenteditable; K88, K90). */
  readonly editable?: boolean;
  /** Another handler already called `preventDefault` (K91). */
  readonly defaultPrevented?: boolean;
  /** The overlay on top (its rules' `overlay` value), `null` or absent for the page (K28). */
  readonly overlay?: string | null;
}
/** What one key event did (K35, K44). */
export interface DispatchDecision {
  readonly outcome: DispatchOutcome;
  /** Call `preventDefault` / `stopPropagation`: a command ran, a sequence is pending, or a bound key auto-repeated. */
  readonly consume: boolean;
  readonly reason?: IgnoreReason;
  readonly command?: string;
  /** The canonical binding that ran. */
  readonly binding?: string;
  readonly result?: Promise<RunResult>;
}
/** A sequence waiting for its next key (K22; the pending-chord indicator reads it, K116). */
export interface PendingSequence {
  /** The chords pressed so far, canonical (`Mod+K`). */
  readonly pressed: readonly string[];
  /** The rules that can still complete. */
  readonly continuations: readonly CompiledRule[];
  /** The complete binding that fires on timeout or when the next key does not continue (K24). */
  readonly fallback?: CompiledRule;
  readonly deadline: number;
}
/** One rule's verdict for a stroke (K35). */
export interface ExplainEntry {
  readonly rule: CompiledRule;
  readonly verdict: RuleVerdict;
}
/** Why a key did or did not fire, rule by rule, highest priority first (K35). */
export interface Explanation {
  /** Set when the stroke is ignored before any rule is compared. */
  readonly ignored?: IgnoreReason;
  readonly rules: readonly ExplainEntry[];
}
/**
 * A plugin bundles commands, default keys, context providers and middleware
 * under a namespace (K119, K121, K125, K127). Every command id must start with
 * `name.`; `weight` orders its keybindings among other plugins'.
 */
export interface KeyboardPlugin {
  readonly name: string;
  readonly commands?: CommandManifest;
  readonly keybindings?: readonly KeybindingRule[];
  readonly weight?: number;
  readonly context?: readonly ContextProvider[];
  readonly middleware?: readonly Middleware[];
  /** Anything else; the returned function runs when the plugin is removed. */
  setup?(keyboard: Keyboard): void | (() => void);
}
/** Thrown by `bind` under the `error` policy (K34). */
export declare class KeymapConflictError extends Error {
  readonly findings: readonly Finding[];
  constructor(findings: readonly Finding[]);
}
/** The engine, typed by its command manifest `M` (K140). */
export interface Keyboard<M extends CommandManifest = CommandManifest> {
  readonly platform: Platform;
  readonly context: ContextKeys;
  readonly commands: CommandRegistry;
  readonly keymap: Keymap;
  /** Registers a manifest's commands until the returned function is called (K53, K58). */
  register(manifest: Partial<M>, owner?: string): () => void;
  /** Registers one command with its id and args checked against `M`. */
  registerCommand<Id extends CommandId<M>>(id: Id, spec: CommandSpec<ArgsOf<M[Id]>>): () => void;
  /** Adds keybinding rules to a layer and checks them (K34, K37). */
  bind(layer: KeymapLayer, rules: readonly KeybindingFor<M>[], options?: AddOptions): KeymapHandle;
  /** Runs a command from code (K51), `invokedBy: "api"`. */
  run<Id extends CommandId<M>>(id: Id, ...args: RunArgs<ArgsOf<M[Id]>>): Promise<RunResult>;
  /** Runs a command for a surface (palette, menu, click; K123). */
  runAs<Id extends CommandId<M>>(invokedBy: InvokedBy, id: Id, ...args: RunArgs<ArgsOf<M[Id]>>): Promise<RunResult>;
  /** Dispatches one key event (the dom layer feeds it). */
  handle(stroke: KeyStroke, env?: DispatchEnv): DispatchDecision;
  /** Fires a timed-out sequence fallback; `null` when nothing is due. */
  tick(): DispatchDecision | null;
  pending(): PendingSequence | null;
  /** When the pending sequence times out, for the dom layer's timer. */
  pendingDeadline(): number | null;
  cancelPending(): void;
  /** Stops all dispatch (K33), e.g. while a key recorder listens. Runs from code still work. */
  pause(): void;
  resume(): void;
  isPaused(): boolean;
  /** Adds a middleware around every run (K120) until the returned function is called. */
  use(middleware: Middleware): () => void;
  /** Installs a plugin until the returned function is called (K119). */
  plugin(plugin: KeyboardPlugin): () => void;
  /** Whether a command's `when` holds (visible) and its enablement holds (runnable, K49). */
  isVisible(id: CommandId<M>): boolean;
  isEnabled(id: CommandId<M>): boolean;
  /** Every finding over the current keymap (K34, K36, K24, K144); `screenReader` adds the K132 lint. */
  analyze(options?: {
    readonly screenReader?: boolean;
  }): Finding[];
  /**
   * The WCAG 2.1.4 switch (K129): `false` turns off every binding whose first
   * press is a character key alone, in every layer, until switched back on.
   * A remapped binding with a modifier (K130) keeps working. Emits `settings`.
   */
  setCharacterKeys(enabled: boolean): void;
  /** Whether single-character shortcuts are on. */
  characterKeys(): boolean;
  /** Why `stroke` would or would not fire each rule (K35). Does not change state. */
  explain(stroke: KeyStroke, env?: DispatchEnv): Explanation;
  /** Called with what changed (K124). */
  subscribe(listener: (kind: ChangeKind) => void): () => void;
}
/** Creates a keyboard engine. `M` is the command manifest type (`typeof manifest`). */
export declare function createKeyboard<M extends CommandManifest = CommandManifest>(options: KeyboardOptions): Keyboard<M>;
//#endregion