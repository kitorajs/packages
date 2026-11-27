//#region src/core/vocabulary.d.ts
/**
 * Modifier names a binding may use. `Mod` is the platform's primary modifier:
 * Cmd (`Meta`) on macOS, Ctrl elsewhere (K4); it is resolved at match time, so
 * one keymap serves every platform.
 */
export declare const MODIFIERS: readonly ["Mod", "Ctrl", "Meta", "Alt", "Shift"];
/** One of `MODIFIERS`: a modifier name a binding may use. */
export type Modifier = (typeof MODIFIERS)[number];
/** Platforms a binding can vary by (K42) and `Mod` resolves against (K4). */
export declare const PLATFORMS: readonly ["mac", "win", "linux"];
/** One of `PLATFORMS`: `mac`, `win` or `linux`. */
export type Platform = (typeof PLATFORMS)[number];
/**
 * How a chord's key is compared. `key` = the logical `KeyboardEvent.key`, so a
 * shortcut follows the letter on the keycap (Cmd+Z stays on Z for AZERTY users);
 * `code` = the physical `KeyboardEvent.code`, written `[KeyW]`, for
 * position-based keys such as WASD (K2).
 */
export declare const MATCH_BY: readonly ["key", "code"];
/** One of `MATCH_BY`: whether a chord matches the logical key or the physical code. */
export type MatchBy = (typeof MATCH_BY)[number];
/**
 * Where a keybinding rule comes from (K37). Later layers win: a user rule beats
 * a plugin rule beats a default rule, and a `-command` rule removes bindings from
 * the layers below it (K38).
 */
export declare const KEYMAP_LAYERS: readonly ["default", "plugin", "user"];
/** One of `KEYMAP_LAYERS`: the layer a rule lives in; later layers win. */
export type KeymapLayer = (typeof KEYMAP_LAYERS)[number];
/** Which key event a binding listens to (K11). Sequences are keydown only. */
export declare const KEY_EVENT_TYPES: readonly ["keydown", "keyup"];
/** One of `KEY_EVENT_TYPES`: `keydown` or `keyup`. */
export type KeyEventType = (typeof KEY_EVENT_TYPES)[number];
/** Whether an auto-repeated keydown (a held key) runs the command again (K10). */
export declare const REPEAT_POLICIES: readonly ["ignore", "allow"];
/** One of `REPEAT_POLICIES`: whether a held key runs the command again. */
export type RepeatPolicy = (typeof REPEAT_POLICIES)[number];
/**
 * Whether a binding fires while focus is in an editable field (K88, K89).
 * `smart` (the default) lets combos with Ctrl, Meta or Alt and the Escape key
 * through and blocks plain typing keys; `allow` always fires; `ignore` never
 * fires in a field.
 */
export declare const INPUT_POLICIES: readonly ["smart", "allow", "ignore"];
/** One of `INPUT_POLICIES`: whether a binding fires while focus is in an editable field. */
export type InputPolicy = (typeof INPUT_POLICIES)[number];
/** How a command was run, handed to every middleware (K123). */
export declare const INVOKED_BY: readonly ["keyboard", "palette", "menu", "click", "api"];
/** One of `INVOKED_BY`: how a command was run. */
export type InvokedBy = (typeof INVOKED_BY)[number];
/**
 * The outcome of `run` (K50). `unknown` = no command has that id; `disabled` =
 * its enablement is false (K49); `vetoed` = a middleware stopped it (K120);
 * `error` = the command threw or its promise rejected.
 */
export declare const RUN_STATUSES: readonly ["ok", "disabled", "vetoed", "error", "unknown"];
/** One of `RUN_STATUSES`: the outcome of `run`. */
export type RunStatus = (typeof RUN_STATUSES)[number];
/**
 * What one key event did. `ran` = a command was started; `pending` = the key
 * was the start of a longer sequence and the engine is waiting (K22); `no-match`
 * = no binding wants it; `ignored` = the engine refused to look (composition,
 * paused, a modifier alone, …), with the reason in the decision.
 */
export declare const DISPATCH_OUTCOMES: readonly ["ran", "pending", "no-match", "ignored"];
/** One of `DISPATCH_OUTCOMES`: what one key event did. */
export type DispatchOutcome = (typeof DISPATCH_OUTCOMES)[number];
/**
 * Why a key event was ignored before any binding was compared (part of the K35
 * trace). `owned` is decided by the dom layer: a focused widget declared the key
 * its own (K92), so the engine was never asked.
 */
export declare const IGNORE_REASONS: readonly ["composing", "dead-key", "modifier-only", "paused", "repeat", "prevented", "owned"];
/** One of `IGNORE_REASONS`: why a key event was ignored before any binding was compared. */
export type IgnoreReason = (typeof IGNORE_REASONS)[number];
/**
 * Why one rule did not fire for a key (the K35 explain trace).
 * - `chord`: the key or modifiers differ
 * - `event-type`: a keyup rule on a keydown, or the reverse
 * - `when`: its `when` clause is false here
 * - `disabled-rule`: the binding was switched off (K32)
 * - `disabled-command`: the command's enablement is false (K49)
 * - `unknown-command`: no command with that id is registered
 * - `input`: focus is in a field and the rule's input policy blocks it (K89)
 * - `overlay`: an overlay is on top and the rule belongs to the page or another overlay (K28)
 * - `character-key`: single-character shortcuts are switched off and the rule starts with one (K129, WCAG 2.1.4)
 * - `shadowed`: a higher-priority rule took the key
 * - `removed`: a `-command` rule removed it (K38)
 * - `fired`: this rule ran
 */
export declare const RULE_VERDICTS: readonly ["chord", "event-type", "when", "disabled-rule", "disabled-command", "unknown-command", "input", "overlay", "character-key", "shadowed", "removed", "fired"];
/** One of `RULE_VERDICTS`: why one rule did or did not fire for a key. */
export type RuleVerdict = (typeof RULE_VERDICTS)[number];
/**
 * What the keymap analysis reports (K34, K36, K24, K144).
 * - `conflict`: two rules in the same layer bind the same keys under `when`s that can both be true
 * - `shadowed`: a higher layer binds the same keys as a lower one (expected for user overrides)
 * - `prefix`: one binding is the start of another, so the shorter waits for the timeout
 * - `reserved`: the browser or OS keeps the key (Cmd+W, Ctrl+T, …), so the page never sees it
 * - `invalid`: the key string or `when` clause does not parse, or the command is unknown
 * - `screen-reader`: the binding starts with a key screen readers take in browse mode (K132); reported when analysis is asked for it
 */
export declare const FINDING_KINDS: readonly ["conflict", "shadowed", "prefix", "reserved", "invalid", "screen-reader"];
/** One of `FINDING_KINDS`: what a keymap analysis finding reports. */
export type FindingKind = (typeof FINDING_KINDS)[number];
/** What registration does with a `conflict` or `invalid` finding (K34). */
export declare const CONFLICT_POLICIES: readonly ["warn", "error", "allow"];
/** One of `CONFLICT_POLICIES`: what registration does with a conflict or invalid rule. */
export type ConflictPolicy = (typeof CONFLICT_POLICIES)[number];
/** What a subscriber is told changed (K124). `settings` = the single-character switch (K129). */
export declare const CHANGE_KINDS: readonly ["commands", "keymap", "context", "pending", "paused", "settings"];
/** One of `CHANGE_KINDS`: what a subscriber is told changed. */
export type ChangeKind = (typeof CHANGE_KINDS)[number];
/** A rule's `overlay` value that takes part whatever is on top (K28): a help key, a global palette key. */
export declare const ANY_OVERLAY = "*";
/** How long a started sequence waits for its next key (K23), the common default (tinykeys, Mousetrap). */
export declare const DEFAULT_SEQUENCE_TIMEOUT_MS = 1000;
/** True when `value` is one of `set`'s members; narrows an unchecked string (JSON, user input). */
export declare function isMember<const T extends readonly string[]>(set: T, value: unknown): value is T[number];
//#endregion