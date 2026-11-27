import { Modifier } from "./vocabulary.js";
import { Binding, Chord } from "./binding.js";
//#region src/core/a11y.d.ts
/** The modifier `withModifier` adds by default when remapping a character binding (K130): Alt works on every platform and the matcher's code fallback keeps it working on the macOS Option layer. */
export declare const DEFAULT_REMAP_MODIFIER: Modifier;
/** True when `chord` is a printable character key with no command modifier (Shift allowed). */
export declare function isCharacterChord(chord: Chord): boolean;
/** True when the binding's first press is a character key alone: what the WCAG 2.1.4 switch turns off (K129). */
export declare function isCharacterBinding(binding: Binding): boolean;
/**
 * Keys screen readers take for browse-mode / quick-navigation in a web page
 * (K132): NVDA browse mode and JAWS virtual cursor use nearly every letter
 * (h headings, k links, b buttons, e edits, f form fields, t tables, l lists,
 * i list items, g graphics, d landmarks, …, Shift for the reverse direction)
 * and the digits 1–6 for heading levels; VoiceOver's single-key Quick Nav uses
 * the same letters. So every ASCII letter and digit is listed: in browse mode
 * the reader consumes the key and the page never sees it, and in focus or
 * application mode the shortcut hijacks the reader's navigation key.
 */
export declare function isScreenReaderKey(chord: Chord): boolean;
/** True when the binding starts with a screen-reader browse-mode key (K132). */
export declare function startsWithScreenReaderKey(binding: Binding): boolean;
/**
 * The binding text with `modifier` added to its first chord (K130): `g i` →
 * `Alt+G I`, `?` → `Alt+?`, `Shift+G` → `Alt+Shift+G`. Only the first chord
 * changes, because only the first press can fire by accident; the rest of a
 * sequence is read only while it waits. Throws `BindingParseError` on a bad
 * string, like `parseBinding`.
 */
export declare function withModifier(text: string, modifier?: Modifier): string;
//#endregion