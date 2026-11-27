//#region src/core/vocabulary.ts
/**
* Modifier names a binding may use. `Mod` is the platform's primary modifier:
* Cmd (`Meta`) on macOS, Ctrl elsewhere (K4); it is resolved at match time, so
* one keymap serves every platform.
*/
const MODIFIERS = [
	"Mod",
	"Ctrl",
	"Meta",
	"Alt",
	"Shift"
];
/** Platforms a binding can vary by (K42) and `Mod` resolves against (K4). */
const PLATFORMS = [
	"mac",
	"win",
	"linux"
];
/**
* How a chord's key is compared. `key` = the logical `KeyboardEvent.key`, so a
* shortcut follows the letter on the keycap (Cmd+Z stays on Z for AZERTY users);
* `code` = the physical `KeyboardEvent.code`, written `[KeyW]`, for
* position-based keys such as WASD (K2).
*/
const MATCH_BY = ["key", "code"];
/**
* Where a keybinding rule comes from (K37). Later layers win: a user rule beats
* a plugin rule beats a default rule, and a `-command` rule removes bindings from
* the layers below it (K38).
*/
const KEYMAP_LAYERS = [
	"default",
	"plugin",
	"user"
];
/** Which key event a binding listens to (K11). Sequences are keydown only. */
const KEY_EVENT_TYPES = ["keydown", "keyup"];
/** Whether an auto-repeated keydown (a held key) runs the command again (K10). */
const REPEAT_POLICIES = ["ignore", "allow"];
/**
* Whether a binding fires while focus is in an editable field (K88, K89).
* `smart` (the default) lets combos with Ctrl, Meta or Alt and the Escape key
* through and blocks plain typing keys; `allow` always fires; `ignore` never
* fires in a field.
*/
const INPUT_POLICIES = [
	"smart",
	"allow",
	"ignore"
];
/** How a command was run, handed to every middleware (K123). */
const INVOKED_BY = [
	"keyboard",
	"palette",
	"menu",
	"click",
	"api"
];
/**
* The outcome of `run` (K50). `unknown` = no command has that id; `disabled` =
* its enablement is false (K49); `vetoed` = a middleware stopped it (K120);
* `error` = the command threw or its promise rejected.
*/
const RUN_STATUSES = [
	"ok",
	"disabled",
	"vetoed",
	"error",
	"unknown"
];
/**
* What one key event did. `ran` = a command was started; `pending` = the key
* was the start of a longer sequence and the engine is waiting (K22); `no-match`
* = no binding wants it; `ignored` = the engine refused to look (composition,
* paused, a modifier alone, …), with the reason in the decision.
*/
const DISPATCH_OUTCOMES = [
	"ran",
	"pending",
	"no-match",
	"ignored"
];
/**
* Why a key event was ignored before any binding was compared (part of the K35
* trace). `owned` is decided by the dom layer: a focused widget declared the key
* its own (K92), so the engine was never asked.
*/
const IGNORE_REASONS = [
	"composing",
	"dead-key",
	"modifier-only",
	"paused",
	"repeat",
	"prevented",
	"owned"
];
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
const RULE_VERDICTS = [
	"chord",
	"event-type",
	"when",
	"disabled-rule",
	"disabled-command",
	"unknown-command",
	"input",
	"overlay",
	"character-key",
	"shadowed",
	"removed",
	"fired"
];
/**
* What the keymap analysis reports (K34, K36, K24, K144).
* - `conflict`: two rules in the same layer bind the same keys under `when`s that can both be true
* - `shadowed`: a higher layer binds the same keys as a lower one (expected for user overrides)
* - `prefix`: one binding is the start of another, so the shorter waits for the timeout
* - `reserved`: the browser or OS keeps the key (Cmd+W, Ctrl+T, …), so the page never sees it
* - `invalid`: the key string or `when` clause does not parse, or the command is unknown
* - `screen-reader`: the binding starts with a key screen readers take in browse mode (K132); reported when analysis is asked for it
*/
const FINDING_KINDS = [
	"conflict",
	"shadowed",
	"prefix",
	"reserved",
	"invalid",
	"screen-reader"
];
/** What registration does with a `conflict` or `invalid` finding (K34). */
const CONFLICT_POLICIES = [
	"warn",
	"error",
	"allow"
];
/** What a subscriber is told changed (K124). `settings` = the single-character switch (K129). */
const CHANGE_KINDS = [
	"commands",
	"keymap",
	"context",
	"pending",
	"paused",
	"settings"
];
/** A rule's `overlay` value that takes part whatever is on top (K28): a help key, a global palette key. */
const ANY_OVERLAY = "*";
/** How long a started sequence waits for its next key (K23), the common default (tinykeys, Mousetrap). */
const DEFAULT_SEQUENCE_TIMEOUT_MS = 1e3;
/** True when `value` is one of `set`'s members; narrows an unchecked string (JSON, user input). */
function isMember(set, value) {
	return typeof value === "string" && set.some((member) => member === value);
}
//#endregion
export { ANY_OVERLAY, CHANGE_KINDS, CONFLICT_POLICIES, DEFAULT_SEQUENCE_TIMEOUT_MS, DISPATCH_OUTCOMES, FINDING_KINDS, IGNORE_REASONS, INPUT_POLICIES, INVOKED_BY, KEYMAP_LAYERS, KEY_EVENT_TYPES, MATCH_BY, MODIFIERS, PLATFORMS, REPEAT_POLICIES, RULE_VERDICTS, RUN_STATUSES, isMember };
