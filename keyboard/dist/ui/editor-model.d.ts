import { KeymapLayer, Modifier, Platform } from "../core/vocabulary.js";
import { CompiledRule, KeybindingRule } from "../core/keymap.js";
import { Keyboard } from "../core/keyboard.js";
//#region src/ui/editor-model.d.ts
/** One editor row: a binding of a command, or a command with no binding (`rule` null). */
export interface EditorRow {
  /** Stable React key. */
  readonly key: string;
  readonly commandId: string;
  readonly title: string;
  readonly category: string;
  readonly rule: CompiledRule | null;
  /** The key text as written for this platform (`Mod+K`), `null` when unbound. */
  readonly keyText: string | null;
  /** The `when` clause text; a function clause shows as `WHEN_FUNCTION_LABEL` and cannot be edited. */
  readonly when: string | null;
  readonly source: KeymapLayer | null;
  /** The plugin that contributed the rule, if any. */
  readonly sourceName: string | null;
  /** The command has rules in the user layer (VS Code's "user-modified"). */
  readonly modified: boolean;
}
/** How a `when` written as a function reads in the table. */
export declare const WHEN_FUNCTION_LABEL = "(function)";
/** Every command with each of its effective bindings, plus unbound commands; sorted by category, then title. */
export declare function buildEditorRows(keyboard: Keyboard): EditorRow[];
/** Resolves a binding text for `platform` to the canonical form rules compare by; `null` when it does not parse. */
export declare function canonicalFor(text: string, platform: Platform): string | null;
/** What `filterRows` keeps: the shortcuts editor's search text, recorded keys, source and modified-only filters. */
export interface RowFilter {
  /** Free text: every word must appear in the title, id, category, key or `when`. */
  readonly text?: string;
  /** A recorded binding: rows whose binding is it or starts with it (search by pressed key, K100). */
  readonly keys?: string | null;
  /** Only rows from this layer; `all` (or absent) keeps every layer. */
  readonly source?: KeymapLayer | "all";
  /** Only commands with user-layer rules (K105). */
  readonly modifiedOnly?: boolean;
}
/** The rows `filter` keeps (K100, K105). */
export declare function filterRows(rows: readonly EditorRow[], filter: RowFilter, platform: Platform): EditorRow[];
/** One existing binding that a proposed one collides with (K103). */
export interface Conflict {
  readonly rule: CompiledRule;
  readonly title: string;
  /** `same`: the same keys; `prefix`: one is the start of the other, so the shorter waits for the timeout. */
  readonly kind: "same" | "prefix";
}
/** A proposed binding to check with `findConflicts` before it is saved (K103). */
export interface ConflictQuery {
  /** The proposed binding text. */
  readonly keyText: string;
  /** The command it would run: its own bindings never conflict with it. */
  readonly commandId: string;
  /** The proposed `when` clause; only rules whose `when` may hold at the same time conflict. */
  readonly when?: string | null;
  /** The rule being replaced (rebinding), left out of the comparison. */
  readonly replacing?: CompiledRule | null;
}
/**
 * The effective bindings a proposed binding would collide with (K103):
 * another command on the same keys, or on a prefix of them (or they on a
 * prefix of it), with `when` clauses that can hold together and on the same
 * overlay. Decision code: the editor's warning is only as good as this.
 */
export declare function findConflicts(keyboard: Keyboard, query: ConflictQuery): Conflict[];
/** Rebinds `row` to `key` (K101, K102). An unbound row gains its first binding. */
export declare function rebind(user: readonly KeybindingRule[], row: EditorRow, key: string): KeybindingRule[];
/** Adds another binding for the row's command (a second key, K21). */
export declare function addBinding(user: readonly KeybindingRule[], commandId: string, key: string, when?: string | null): KeybindingRule[];
/** Removes the row's binding: a user rule is deleted, a default or plugin one gets a removal rule (K38). */
export declare function removeBinding(user: readonly KeybindingRule[], row: EditorRow): KeybindingRule[];
/** Changes the row's `when` (an empty string clears it). */
export declare function changeWhen(user: readonly KeybindingRule[], row: EditorRow, when: string): KeybindingRule[];
/** True when the row's binding starts with a character key alone, so the WCAG 2.1.4 switch turns it off (K129). */
export declare function isCharacterRow(row: EditorRow): boolean;
/** Rebinds a character row to the same keys with `modifier` on the first press (K130: `g i` → `Alt+G I`); other rows are unchanged. */
export declare function addModifier(user: readonly KeybindingRule[], row: EditorRow, modifier?: Modifier): KeybindingRule[];
/** Drops every user rule of the command: its defaults come back (K104). */
export declare function resetCommand(user: readonly KeybindingRule[], commandId: string): KeybindingRule[];
/** The result of checking a keymap file before it replaces the user layer. */
export interface ImportCheck {
  /** The rules to apply; empty when there are errors. */
  readonly rules: readonly KeybindingRule[];
  readonly errors: readonly string[];
}
/**
 * Validates a user keymap file (K40) without touching the engine: JSON, the
 * rule shape, bindings and `when` clauses that parse, and commands that exist
 * (when `commandIds` is given). Any error rejects the whole file, so a typo
 * never silently drops half of someone's keymap. Decision code.
 */
export declare function checkKeymapImport(text: string, platform: Platform, commandIds?: ReadonlySet<string>): ImportCheck;
/** The user layer as a pretty JSON file (K40). */
export declare function exportKeymapText(keyboard: Keyboard): string;
//#endregion