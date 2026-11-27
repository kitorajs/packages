//#region src/core/mask.d.ts
/** One token of the mask alphabet: what a slot accepts and how an accepted character is rewritten. */
export interface MaskToken {
  /** Tested against one character. */
  pattern: RegExp;
  /** Rewrites an accepted character (the `A` token upper-cases). */
  transform?: (char: string) => string;
}
/** A custom token: a pattern alone, or a pattern with its transform. */
export type MaskTokenInput = RegExp | MaskToken;
/** The token alphabet by its character in a string mask. */
export type MaskTokens = Readonly<Record<string, MaskTokenInput>>;
/** The built-in tokens (Mantine's alphabet): `9` digit, `a` letter, `A` letter upper-cased, `*` letter or digit, `#` digit or sign. */
export declare const MASK_TOKENS: Readonly<Record<string, MaskToken>>;
/** A static mask: a string in the token alphabet, or an array of literals and `RegExp` slots. */
export type MaskPattern = string | ReadonlyArray<string | RegExp>;
/** Any mask: static, or chosen from the raw value. */
export type Mask = MaskPattern | ((raw: string) => MaskPattern);
/** A parsed slot: a token the person fills, or a literal the mask writes. */
export type MaskSlot = {
  /** A token slot: the person types a character the token accepts. */
  readonly kind: "token";
  /** The token that checks (and may transform) the typed character. */
  readonly token: MaskToken;
  /** Whether the slot is in the optional tail (after `?`): the value is complete without it. */
  readonly optional: boolean;
  /** Whether the token takes only digits. */
  readonly numeric: boolean;
} | {
  /** A literal slot: the mask writes `char` itself. */
  readonly kind: "literal";
  /** The literal character. */
  readonly char: string;
  /** Whether the slot is in the optional tail (after `?`). */
  readonly optional: boolean;
};
/** A parsed mask: its slots in order. */
export interface ParsedMask {
  readonly slots: readonly MaskSlot[];
  /** How many token slots there are: the longest raw value. */
  readonly capacity: number;
  /** How many token slots are required (before the `?`). */
  readonly required: number;
  /** Every slot takes only digits: the input can ask for the numeric keyboard. */
  readonly numeric: boolean;
}
/** Options shared by the formatting functions. */
export interface MaskOptions {
  /** Custom tokens, merged over {@link MASK_TOKENS} (a key here replaces the built-in one). */
  tokens?: MaskTokens;
  /** Rewrites every typed character before the slot tests it (for example upper-casing a whole code). */
  transform?: (char: string) => string;
}
/** Options of {@link applyMask}. */
export interface ApplyMaskOptions extends MaskOptions {
  /** Write the whole required pattern, with `placeholderChar` in the empty slots. @default false */
  showPlaceholder?: boolean;
  /** The character an empty slot shows when `showPlaceholder` is on. @default "_" */
  placeholderChar?: string;
  /** After a filled slot, also write the literals up to the next required slot (`07/` after a month). @default false */
  eager?: boolean;
}
/** What {@link applyMask} returns. */
export interface MaskResult {
  /** The formatted string for the input. */
  display: string;
  /** The accepted token characters, in order. */
  raw: string;
  /** Every required slot is filled. */
  complete: boolean;
}
/**
 * Reads a static mask into slots. In a string, each token character becomes a slot, `\` makes the next character
 * a literal and `?` marks every slot after it optional. In an array, a `RegExp` is a slot and every character of
 * a string is a literal.
 */
export declare function parseMask(mask: MaskPattern, tokens?: MaskTokens): ParsedMask;
/** The static mask for a raw value: a function mask is called with it, a static one is returned as is. */
export declare function resolveMask(mask: Mask, raw: string): MaskPattern;
/** The parsed mask for a raw value (see {@link resolveMask}). */
export declare function parseMaskFor(mask: Mask, raw: string, tokens?: MaskTokens): ParsedMask;
/**
 * Lays `raw` into the mask. Only token characters count: a character a slot refuses is dropped (so a raw value
 * with stray spaces still formats), and characters past the last slot are cut.
 */
export declare function applyMask(raw: string, mask: Mask, options?: ApplyMaskOptions): MaskResult;
/** Reads the raw value back out of a display string (or any text: formatted, raw or mixed). */
export declare function unmask(display: string, mask: Mask, options?: MaskOptions & {
  placeholderChar?: string;
}): string;
/** Every required slot of the mask is filled by `raw`. */
export declare function isMaskComplete(raw: string, mask: Mask, options?: MaskOptions): boolean;
/** How many token characters sit before `caret` in `display` (the caret's place in the raw value). */
export declare function tokensBefore(display: string, caret: number, mask: Mask, options?: MaskOptions & {
  placeholderChar?: string;
}): number;
/**
 * The index in `display` just after its `count`-th token character, or 0 when `count` is 0. With the placeholder
 * pattern shown, the caret moves on past the literals that follow (the leading ones too), to the next empty slot.
 */
export declare function caretAfterTokens(display: string, count: number, mask: Mask, options?: ApplyMaskOptions): number;
/**
 * Where the caret goes after an edit: after the same number of token characters it was after in the edited
 * text. `edited` is the input's text right after the browser applied the edit, `caret` its caret there, and
 * `next` the reformatted display.
 */
export declare function caretAfterEdit(edited: string, next: string, caret: number, mask: Mask, options?: ApplyMaskOptions): number;
/** One edit of a masked value and where the caret lands. */
export interface MaskEdit extends MaskResult {
  /** The caret's index in `display`. */
  caret: number;
  /** How many token characters sit before the caret: its place in `raw`. */
  rawCaret: number;
}
/** The state of the input before an edit: its display, the raw value and the selection. */
export interface MaskEditState {
  /** The text the input shows, mask literals included. */
  display: string;
  /** Where the selection starts in `display`. */
  selectionStart: number;
  /** Where the selection ends in `display` (equal to `selectionStart` for a caret). */
  selectionEnd: number;
}
/**
 * Re-formats the text the browser left in the input after any edit (typing, a paste, a cut, autofill, undo,
 * a drop) and keeps the caret after the same token character. Typing into a value that already fills every
 * slot is refused (the previous value comes back with the caret where it was), so a full card number does not
 * shift its digits off the end; any other edit that brings too many characters is cut at the last slot.
 */
export declare function maskInputChange(edited: string, caret: number, previous: MaskEditState, mask: Mask, options?: ApplyMaskOptions): MaskEdit;
/**
 * Backspace with the masks' rule: with a selection, the token characters in it are removed; with a caret, the
 * token character before it is removed, even when a literal sits right before the caret (so Backspace over a
 * space or a bracket deletes the digit before it, instead of only moving the caret).
 */
export declare function maskDeleteBackward(state: MaskEditState, mask: Mask, options?: ApplyMaskOptions): MaskEdit;
/** Delete with the masks' rule: as {@link maskDeleteBackward}, removing the token character after the caret. */
export declare function maskDeleteForward(state: MaskEditState, mask: Mask, options?: ApplyMaskOptions): MaskEdit;
/**
 * Inserts text (typed or pasted) at the selection. The text is aligned with the mask from the slot the caret is
 * at, so a formatted paste lines up its literals and a raw one fills slot by slot; a full field refuses more.
 */
export declare function maskInsert(state: MaskEditState, text: string, mask: Mask, options?: ApplyMaskOptions): MaskEdit;
//#endregion