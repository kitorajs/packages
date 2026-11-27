import { ChangeKind, InvokedBy, KeymapLayer } from "../core/vocabulary.js";
import { ContextValue } from "../core/context.js";
import { When } from "../core/when.js";
import { CommandSpec, Message, RunContext } from "../core/commands.js";
import { KeybindingRule } from "../core/keymap.js";
import { Keyboard } from "../core/keyboard.js";
import { KeyBinder, KeyBinderOptions } from "../core/binder.js";
import { KeyboardAttachment } from "../dom/attach.js";
import "../index.js";
//#region src/react/hooks.d.ts
/**
 * A value computed from the engine, recomputed when one of `kinds` changes
 * (default: any). `read` must be cheap or return a stable value for the same
 * engine state; it runs on every render after a change.
 */
export declare function useKeyboardValue<T>(read: (keyboard: Keyboard) => T, kinds?: readonly ChangeKind[]): T;
/**
 * Registers `spec` under `id` while the component is mounted (K53). The spec
 * may change on every render; the registered command always runs the latest
 * one (K146). A change of `id` re-registers.
 */
export declare function useCommand<A = undefined>(id: string, spec: CommandSpec<A>): void;
/** Registers every command of a manifest while mounted; the same freshness rules as `useCommand`. */
export declare function useCommands(manifest: {
  readonly [id: string]: CommandSpec<unknown>;
}): void;
/** Adds keybinding rules to a layer while mounted (K37). Rules are compared by content, so an inline array is fine. */
export declare function useKeymap(layer: KeymapLayer, rules: readonly KeybindingRule[], source?: string): void;
/** Options for `useKeybinding` and `<Shortcut>`: the command it registers and the rule it binds. */
export interface KeybindingOptions {
  /** The command id; default one derived from the key (`shortcut:<key>`). Give one to see it in the editor and palette. */
  readonly id?: string;
  /** The command's title in the palette, cheatsheet and editor; the key itself when absent. */
  readonly title?: Message;
  /** The command's category in the palette, cheatsheet and editor. */
  readonly category?: Message;
  /** The rule's `when` clause: the binding fires only where it is true. */
  readonly when?: When;
  /** The command's enablement: while false the key does not run it. */
  readonly enabled?: When;
  /**
   * The keymap layer the rule goes into.
   * @default "default"
   */
  readonly layer?: KeymapLayer;
  /** Whether the binding fires in editable fields (`smart` when absent). */
  readonly inputs?: KeybindingRule["inputs"];
  /** Whether a held key runs it again (`ignore` when absent). */
  readonly repeat?: KeybindingRule["repeat"];
  /** Whether it listens to keydown or keyup (`keydown` when absent). */
  readonly on?: KeybindingRule["on"];
}
/**
 * Binds `key` to `handler` while mounted: a command (registered under
 * `options.id`) plus one rule in the default layer. The handler is always the
 * latest one (K146). Returns the command id.
 */
export declare function useKeybinding(key: string, handler: (ctx: RunContext) => void, options?: KeybindingOptions): string;
/** Sets a context key while mounted, following `value` (K30). `undefined` sets nothing. */
export declare function useContextKey(key: string, value: ContextValue): void;
/** Sets several context keys while mounted (K30). */
export declare function useContextKeys(values: Readonly<Record<string, ContextValue>>): void;
/** The current value of a context key, re-read when the context changes. */
export declare function useContextValue(key: string): ContextValue;
/** The key texts bound to a command now (`Mod+K`, `g i`), highest priority first; the first one is "the" shortcut. */
export declare function useCommandKeys(id: string): readonly string[];
/**
 * Every effective key text that runs `id`, the "primary" key first: the
 * highest layer wins (a user override is what the user now presses), and
 * inside a layer the rule declared first (`Mod+K` before its alias
 * `Mod+Shift+P`), unlike dispatch, where the later rule wins a tie.
 */
export declare function commandKeys(keyboard: Keyboard, id: string): readonly string[];
/** Runs a command for a surface (K123), bound to the provider's engine. */
export declare function useRunCommand(): (id: string, invokedBy?: InvokedBy, args?: unknown) => void;
/** The document attachment (held keys, modality), `null` before mount. */
export declare function useAttachment(): KeyboardAttachment | null;
/**
 * A `keyBinder` over the provider's engine, stable across renders for the same
 * id: pass it to another kit's structural `binder` prop (the overlay kit's
 * `CommandPalette`) so its key becomes a command in this keymap.
 */
export declare function useKeyBinder(options?: KeyBinderOptions): KeyBinder;
//#endregion