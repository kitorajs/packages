import { InputPolicy, KeyEventType, KeymapLayer, Platform, RepeatPolicy } from "./vocabulary.js";
import { KeyStroke } from "./keys.js";
import { Binding } from "./binding.js";
import { When } from "./when.js";
//#region src/core/keymap.d.ts
/** One keybinding rule (VS Code's keybindings.json shape plus the kit's policies). */
export interface KeybindingRule<Id extends string = string, A = unknown> {
  /** The binding (`Mod+Shift+P`, `g i`, `[KeyW]`), used where no platform variant applies. */
  readonly key: string;
  /** The command id, or `-id` to remove that command's bindings below this rule (K38). */
  readonly command: Id | `-${Id}`;
  readonly when?: When;
  /** Passed to the command's `run` (K43). */
  readonly args?: A;
  /** Platform variants replace `key` on that platform (K42). */
  readonly mac?: string;
  readonly win?: string;
  readonly linux?: string;
  /**
   * Order within a layer; higher wins (K25, K127).
   * @default 0
   */
  readonly weight?: number;
  /**
   * Whether the rule listens to keydown or keyup (K11).
   * @default "keydown"
   */
  readonly on?: KeyEventType;
  /**
   * Auto-repeat policy (K10).
   * @default "ignore"
   */
  readonly repeat?: RepeatPolicy;
  /**
   * Whether it fires in editable fields (K89).
   * @default "smart"
   */
  readonly inputs?: InputPolicy;
  /**
   * The overlay (a modal, a popover) this rule belongs to (K28). While an
   * overlay is on top (`DispatchEnv.overlay`), only its own rules and rules
   * marked `ANY_OVERLAY` (`"*"`) take part, so a modal shadows the page's keys
   * and they come back when it closes. Without it the rule belongs to the page.
   */
  readonly overlay?: string;
}
/** A rule as the engine sees it after compilation. */
export interface CompiledRule {
  /** Unique per added rule, stable for its lifetime (the editor and devtools key rows by it). */
  readonly uid: number;
  readonly rule: KeybindingRule;
  readonly layer: KeymapLayer;
  /** The plugin that contributed it, if any. */
  readonly source?: string;
  /** The command id without a leading `-`. */
  readonly command: string;
  readonly removal: boolean;
  /** The key string used on this platform (variant or `key`). */
  readonly keyText: string;
  /** Parsed, `Mod` resolved for the platform. */
  readonly binding: Binding;
  /** Canonical, resolved: the comparison key for conflicts and removals (`Meta+K` on macOS for `Mod+K`). */
  readonly canonical: string;
  /** Higher = wins. */
  readonly priority: readonly [number, number, number];
  /** Switched off with its handle (K32); still listed so the editor can show it. */
  readonly enabled: boolean;
}
/** A rule that failed to compile (K144). */
export interface InvalidRule {
  readonly rule: KeybindingRule;
  readonly layer: KeymapLayer;
  readonly source?: string;
  readonly reason: string;
}
/** Returned by `add`: switches the rules off and on (K32) or removes them. */
export interface KeymapHandle {
  dispose(): void;
  setEnabled(enabled: boolean): void;
  /** The uids of the rules this call added (invalid rules have none). */
  readonly uids: readonly number[];
}
/** Options for `Keymap.add`. */
export interface AddOptions {
  /** The plugin contributing the rules (shown in the editor's source column, K105). */
  readonly source?: string;
}
/** Rules and their resolution for one platform. */
export interface Keymap {
  add(layer: KeymapLayer, rules: readonly KeybindingRule[], options?: AddOptions): KeymapHandle;
  /** Rules in force, highest priority first, removal rules and removed rules excluded. */
  effective(): readonly CompiledRule[];
  /** Rules taken out by a removal rule, with the removal that took them (for the explain trace and the editor). */
  removed(): readonly {
    readonly rule: CompiledRule;
    readonly by: CompiledRule;
  }[];
  /** Every compiled rule including removals and disabled ones, in priority order (lowest first). */
  all(): readonly CompiledRule[];
  invalid(): readonly InvalidRule[];
  /** Candidates for a stroke's first chord: rules indexed under its key, its US key and its code (K145). */
  candidates(stroke: KeyStroke): readonly CompiledRule[];
  /** The user layer as plain JSON-safe rules (K40). Function `when`s cannot be exported and are left out with their rule. */
  exportUser(): KeybindingRule[];
  /** Replaces the user layer with `json` after validating its shape (K40). Invalid entries are reported, valid ones kept. */
  importUser(json: unknown): ImportReport;
  subscribe(listener: () => void): () => void;
}
/** What `Keymap.importUser` did: how many rules it kept and why the others were rejected. */
export interface ImportReport {
  /** How many valid rules were imported. */
  readonly imported: number;
  /** One entry per rejected rule, with its index in the input and the reason. */
  readonly errors: readonly {
    readonly index: number;
    readonly message: string;
  }[];
}
/** The text of a rule on a platform (variant, else `key`). */
export declare function keyTextFor(rule: KeybindingRule, platform: Platform): string;
/** Creates an empty keymap resolved for `platform`. */
export declare function createKeymap(platform: Platform): Keymap;
//#endregion