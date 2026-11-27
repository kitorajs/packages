import { KeyEventType } from "./vocabulary.js";
//#region src/core/keys.d.ts
/**
 * One key event as data. A DOM `KeyboardEvent` carries every field except
 * `altGraph`, which the dom layer reads with `getModifierState("AltGraph")`
 * (K7). `keyCode` is read for one thing only: 229 marks an IME event in
 * browsers that do not set `isComposing` on the first one (K9).
 */
export interface KeyStroke {
  readonly type: KeyEventType;
  /** The logical key (`KeyboardEvent.key`): `"a"`, `"A"`, `"?"`, `"Enter"`, `"Dead"`, `"Process"`. */
  readonly key: string;
  /** The physical key (`KeyboardEvent.code`): `"KeyA"`, `"Slash"`, `"Numpad1"`; `""` when unknown. */
  readonly code: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
  /** AltGr is down: on Windows it also reports Ctrl and Alt, which then typed a character, not a shortcut. */
  readonly altGraph?: boolean;
  readonly repeat?: boolean;
  readonly isComposing?: boolean;
  readonly keyCode?: number;
}
/** `keyCode` an IME reports while it owns the key (`isComposing` can still be false on the first event). */
export declare const IME_KEY_CODE = 229;
/** The `key` of a dead key (accent waiting for the next letter, K14). */
export declare const DEAD_KEY = "Dead";
/** `key` values of the modifier keys themselves: pressing one alone is never a shortcut press. */
export declare const MODIFIER_KEYS: ReadonlySet<string>;
/**
 * Named (multi-character) keys a binding may use, in `KeyboardEvent.key`
 * spelling, which is also the canonical spelling. `Space` stands for `" "`
 * because a binding string is split on spaces. Function keys `F1`–`F24` are
 * accepted by pattern (`FUNCTION_KEY`).
 */
export declare const NAMED_KEYS: readonly ["Enter", "Escape", "Tab", "Backspace", "Delete", "Insert", "Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown", "ContextMenu", "PrintScreen", "Pause", "Help", "Clear"];
/** One of `NAMED_KEYS`: a non-character key name a binding may use (`Enter`, `ArrowUp`, `PageDown`, …). */
export type NamedKey = (typeof NAMED_KEYS)[number];
/**
 * Lower-cased spellings people write for named and symbol keys, mapped to the
 * canonical name. Symbol names exist so a binding can name `+` and space-like
 * keys without breaking the `+` / space grammar (`Mod+Plus`).
 */
export declare const KEY_ALIASES: {
  readonly esc: "Escape";
  readonly escape: "Escape";
  readonly return: "Enter";
  readonly enter: "Enter";
  readonly space: "Space";
  readonly spacebar: "Space";
  readonly up: "ArrowUp";
  readonly down: "ArrowDown";
  readonly left: "ArrowLeft";
  readonly right: "ArrowRight";
  readonly del: "Delete";
  readonly ins: "Insert";
  readonly pgup: "PageUp";
  readonly pgdn: "PageDown";
  readonly pagedown: "PageDown";
  readonly pageup: "PageUp";
  readonly plus: "+";
  readonly minus: "-";
  readonly comma: ",";
  readonly period: ".";
  readonly slash: "/";
  readonly backslash: "\\";
  readonly backquote: "`";
  readonly semicolon: ";";
  readonly quote: "'";
  readonly equal: "=";
  readonly bracketleft: "[";
  readonly bracketright: "]";
  readonly menu: "ContextMenu";
};
/** A lower-cased alias spelling (`esc`, `plus`, …); the type-level grammar accepts exactly these (K141). */
export type KeyAlias = keyof typeof KEY_ALIASES;
/** True for one printable character (`"a"`, `"?"`, `"é"`, `"@"`), as opposed to a named key. */
export declare function isCharacter(key: string): boolean;
/** True for an ASCII letter. Letters are compared case-insensitively; Shift is then explicit. */
export declare function isLetter(key: string): boolean;
/** True for an ASCII digit `0`–`9`. */
export declare function isDigit(key: string): boolean;
/**
 * True for a printable ASCII symbol (`?`, `/`, `!`, `@`, …): neither a letter nor
 * a digit. A symbol already says whether Shift was needed on the user's layout,
 * so Shift is not compared for symbols unless the binding names it (K8).
 */
export declare function isSymbol(key: string): boolean;
/** True for a single character outside printable ASCII: a non-Latin layout (`с`) or a macOS Option symbol (`œ`). */
export declare function isNonAsciiCharacter(key: string): boolean;
/**
 * The canonical name of a key token from a binding string, or `null` when it
 * names no key (K144 reports it). Single characters are lower-cased (letters are
 * matched case-insensitively), named keys take their `KeyboardEvent.key`
 * spelling whatever case was written, and aliases (`esc`, `plus`, …) resolve.
 */
export declare function normalizeKeyName(token: string): string | null;
/** True when `code` is shaped like a `KeyboardEvent.code` (`KeyW`, `Digit1`, `Numpad1`, `F5`). */
export declare function isCodeName(code: string): boolean;
/** The stroke's key in the canonical spelling `normalizeKeyName` gives a binding token (`" "` → `Space`, `"K"` → `k`). */
export declare function strokeKey(stroke: KeyStroke): string;
/** An IME owns the key: never a shortcut, never part of a sequence (K9). */
export declare function isComposingStroke(stroke: KeyStroke): boolean;
/** The modifier key itself (Shift, Control, …), pressed or released alone. */
export declare function isModifierStroke(stroke: KeyStroke): boolean;
/**
 * The key a US QWERTY layout puts at `code`, in canonical spelling, or
 * `undefined` for codes with no fixed meaning. Used as the fallback when a
 * layout produced a non-Latin or Option-layer character (K3) and for digit-row
 * bindings on layouts whose digit row types symbols (AZERTY).
 */
export declare function usKeyForCode(code: string): string | undefined;
/** Which modifier flags a stroke carries, as an object; the default for every flag is `false`. */
export interface StrokeInit {
  readonly type?: KeyEventType;
  readonly key: string;
  readonly code?: string;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly altKey?: boolean;
  readonly shiftKey?: boolean;
  readonly altGraph?: boolean;
  readonly repeat?: boolean;
  readonly isComposing?: boolean;
  readonly keyCode?: number;
}
/**
 * Builds a `KeyStroke` with every modifier up unless given. For tests, scripted
 * presses and the recorder; the dom layer builds strokes from real events.
 */
export declare function stroke(init: StrokeInit): KeyStroke;
//#endregion