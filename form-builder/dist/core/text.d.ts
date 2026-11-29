import { Text, TranslateText } from "@kitora/form/core";
//#region src/core/text.d.ts
/** The words a text shows when nothing translates it: a plain string, or a keyed text's `default`. */
export declare function textDefault(text: Text | undefined): string;
/** A keyed text's key, or `""` for a plain string or no text. */
export declare function textKey(text: Text | undefined): string;
/** A text from its two halves: a key makes it `{ t, default }` (no `default` when empty); without one, the plain words. */
export declare function makeText(defaultText: string, key: string): Text | undefined;
/** `text` with new default words, its key kept. */
export declare function withTextDefault(text: Text | undefined, defaultText: string): Text | undefined;
/** `text` with a new key (empty: back to a plain string), its default words kept. */
export declare function withTextKey(text: Text | undefined, key: string): Text | undefined;
/** What a keyed text resolves to in `locale`: the entry, or `null` when `translate` has none (the default shows). */
export declare function textEntry(text: Text | undefined, translate: TranslateText, locale: string): string | null;
/** A text as the preview shows it in `locale`: its entry, else its default, else its key (what the engine's `textOf` gives). */
export declare function textIn(text: Text | undefined, translate: TranslateText | undefined, locale: string): string;
//#endregion