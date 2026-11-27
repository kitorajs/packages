import { MatchBy, Modifier, Platform } from "./vocabulary.js";
import { KeyAlias, NamedKey } from "./keys.js";
//#region src/core/binding.d.ts
/** Modifier bits. `MOD` is symbolic until `resolveModifiers` turns it into `META` (macOS) or `CTRL`. */
export declare const MOD_BITS: {
  readonly Ctrl: 1;
  readonly Meta: 2;
  readonly Alt: 4;
  readonly Shift: 8;
  readonly Mod: 16;
};
/** Every spelling a modifier token may take, lower-cased. */
export declare const MODIFIER_ALIASES: {
  readonly mod: "Mod";
  readonly $mod: "Mod";
  readonly ctrl: "Ctrl";
  readonly control: "Ctrl";
  readonly "⌃": "Ctrl";
  readonly meta: "Meta";
  readonly cmd: "Meta";
  readonly command: "Meta";
  readonly "⌘": "Meta";
  readonly super: "Meta";
  readonly win: "Meta";
  readonly alt: "Alt";
  readonly option: "Alt";
  readonly opt: "Alt";
  readonly "⌥": "Alt";
  readonly shift: "Shift";
  readonly "⇧": "Shift";
};
/** One press of a binding. */
export interface Chord {
  /** Required modifier bits (`MOD_BITS`), `Mod` unresolved. */
  readonly modifiers: number;
  /** Modifier bits that may be up or down (`[Shift]`, K6). */
  readonly optional: number;
  /** Compare the logical key or the physical code. */
  readonly by: MatchBy;
  /** Canonical key name (`k`, `?`, `Enter`, `Space`) or code (`KeyW`). */
  readonly value: string;
}
/** A parsed binding: its chords in the order they are pressed (one for a combo, more for a sequence). */
export type Binding = readonly Chord[];
/** A binding string that does not parse. `input` is the whole string; `reason` says what is wrong (K144). */
export declare class BindingParseError extends Error {
  readonly input: string;
  readonly reason: string;
  constructor(input: string, reason: string);
}
/** The modifier a token names, or `undefined`. */
export declare function modifierFromToken(token: string): Modifier | undefined;
/** Parses one chord (`Mod+Shift+P`, `[Shift]+?`, `[KeyW]`). Throws `BindingParseError` with the whole binding as `input`. */
export declare function parseChord(text: string, whole?: string): Chord;
/** Parses a binding string into its chords (K20–K22). Throws `BindingParseError` (K144). */
export declare function parseBinding(text: string): Binding;
/** `parseBinding` that returns the error instead of throwing, for validation passes. */
export declare function tryParseBinding(text: string): {
  readonly binding: Binding;
} | {
  readonly error: BindingParseError;
};
/** Replaces the symbolic `Mod` bit with Meta (macOS) or Ctrl (K4). */
export declare function resolveModifiers(bits: number, platform: Platform): number;
/** A chord with `Mod` resolved for `platform`: what the user's keyboard actually needs. */
export declare function resolveChord(chord: Chord, platform: Platform): Chord;
/**
 * The canonical string of a chord: modifiers in a fixed order, optional ones in
 * brackets, letters upper-cased (`Mod+Shift+P`, `[Shift]+?`, `[KeyW]`). Parsing
 * it gives the same chord back, so it is the comparison key for conflicts and
 * the stored form for recorded keys (K19).
 */
export declare function formatChord(chord: Chord): string;
/** The canonical string of a binding: its chords' canonical strings joined by spaces. */
export declare function formatBinding(binding: Binding): string;
/** Re-spells a binding string canonically (`ctrl+shift+p` → `Ctrl+Shift+P`). Throws on a bad string. */
export declare function normalizeBinding(text: string): string;
type Letter = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z";
type DigitChar = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type SymbolChar = "!" | "\"" | "#" | "$" | "%" | "&" | "'" | "(" | ")" | "*" | "+" | "," | "-" | "." | "/" | ":" | ";" | "<" | "=" | ">" | "?" | "@" | "[" | "\\" | "]" | "^" | "_" | "`" | "{" | "|" | "}" | "~";
type FunctionKey = `f${DigitChar}` | `f1${DigitChar}` | `f2${"0" | "1" | "2" | "3" | "4"}`;
/** Lower-cased key tokens the type checker accepts; a binding token is compared after `Lowercase`. */
type KeyTokenLower = Letter | DigitChar | SymbolChar | Lowercase<NamedKey> | FunctionKey | KeyAlias;
type ModifierTokenLower = keyof typeof MODIFIER_ALIASES;
/** A `KeyboardEvent.code` name starts with a capital (`KeyW`, `Digit1`, `NumpadAdd`); the runtime check is stricter. */
type CodeToken = Capitalize<string>;
type IsKeyToken<S extends string> = S extends `[${infer C}]` ? (C extends CodeToken ? true : false) : Lowercase<S> extends KeyTokenLower ? true : false;
type IsModToken<S extends string> = S extends `[${infer M}]` ? IsModToken<M> : Lowercase<S> extends ModifierTokenLower ? true : false;
/** `true` when `S` is one chord by the grammar: a key, or modifiers joined by `+` before a key. */
type IsChord<S extends string> = IsKeyToken<S> extends true ? true : S extends `${infer M}++` ? IsModifierChain<M> : S extends `${infer M}+${infer Rest}` ? IsModToken<M> extends true ? Rest extends "" ? false : IsChord<Rest> : false : false;
type IsModifierChain<S extends string> = S extends `${infer M}+${infer Rest}` ? (IsModToken<M> extends true ? IsModifierChain<Rest> : false) : IsModToken<S>;
/** `true` when `S` is a space-separated sequence of chords. */
type IsBinding<S extends string> = S extends `${infer A} ${infer Rest}` ? (IsChord<A> extends true ? IsBinding<Rest> : false) : IsChord<S>;
/** `S` when it is a valid binding string, otherwise `never` (K141). */
export type ValidBinding<S extends string> = string extends S ? S : IsBinding<S> extends true ? S : never;
/**
 * A binding string checked at compile time (K141) and at run time (K144):
 * `binding("Mod+Shift+P")` returns its argument; `binding("Mod+Kx")` does not
 * compile, and a string that slips through (a widened `string`) throws here.
 */
export declare function binding<const S extends string>(text: S & ValidBinding<S>): S;
//#endregion
export {};