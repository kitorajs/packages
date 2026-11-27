//#region src/core/emoji.d.ts
/** One emoji: the glyph, the name screen readers say and search reads, and more words search finds it by. */
export interface EmojiItem {
  /** The glyph, `"👍"`. */
  readonly emoji: string;
  /** Its name, `"thumbs up"`: the button's default accessible name, shown in the preview, searched. */
  readonly name: string;
  /** More words search matches, `["like", "approve"]`. */
  readonly keywords?: readonly string[];
  /** Skin-tone variants, light to dark (five), when the emoji has them. */
  readonly skins?: readonly string[];
}
/** A named group of emoji: a section of the grid and a button in the category bar. */
export interface EmojiCategory {
  /** Stable id, unique in the data. */
  readonly id: string;
  /** The visible heading and the category button's name; an empty label draws no heading. */
  readonly label: string;
  readonly emojis: readonly EmojiItem[];
}
/**
 * Every category the picker shows, in order. The kit ships no full emoji set: bring the data you use and map it. Most
 * emoji data packages publish one row per emoji with its group, name, keywords and skin variants; group the rows, and
 * keep the order the data gives (it is the order people expect).
 * @example
 * ```ts
 * import type { EmojiData, EmojiItem } from "@kitora/pickers/core"
 *
 * // One row per emoji, as a full data set publishes it (adapt the field names to yours).
 * interface Row {
 *   readonly emoji: string
 *   readonly name: string
 *   readonly group: string
 *   readonly keywords: readonly string[]
 *   readonly skins?: readonly string[]
 * }
 *
 * export function toEmojiData(rows: readonly Row[]): EmojiData {
 *   const groups = new Map<string, EmojiItem[]>()
 *   for (const { emoji, name, group, keywords, skins } of rows) {
 *     const item: EmojiItem = skins ? { emoji, name, keywords, skins } : { emoji, name, keywords }
 *     groups.set(group, [...(groups.get(group) ?? []), item])
 *   }
 *   return [...groups].map(([group, emojis]) => ({ id: group, label: group, emojis }))
 * }
 * ```
 */
export type EmojiData = readonly EmojiCategory[];
/** What `EmojiPicker`'s `emojis` takes: a flat list (glyphs or items, one unnamed category) or categories. */
export type EmojiSource = readonly (string | EmojiItem)[] | EmojiData;
/** The quick-pick set the picker shows by default (the chat kit's reaction set), as glyphs. */
export declare const DEFAULT_EMOJIS: readonly ["👍", "❤️", "😂", "🎉", "🙏", "👀", "🔥", "✅", "😮", "😢", "🚀", "💯", "🤔", "👏", "🙌", "⭐", "✨", "😅", "🫡", "☕", "🐛", "📌", "➕", "❗"];
/** {@link DEFAULT_EMOJIS} as items: the same 24 glyphs, in order, with English names and keywords. */
export declare const DEFAULT_EMOJI_ITEMS: readonly EmojiItem[];
/** The id of the one category a flat list becomes. */
export declare const FLAT_EMOJI_CATEGORY = "emoji";
/** True when `source` is categories rather than a flat list. */
export declare function isEmojiData(source: EmojiSource): source is EmojiData;
/**
 * `source` as categories. A flat list becomes one unnamed category; a bare glyph takes its name and keywords from `known`
 * (the default set's by default), else its name is the glyph itself.
 */
export declare function emojiDataOf(source: EmojiSource, known?: readonly EmojiItem[]): EmojiData;
/** How many emoji the data holds (a glyph in two categories counts twice). */
export declare function emojiCount(data: EmojiData): number;
/** The quick set's size: up to this many emoji in one category draw no search box, category bar or preview by default. */
export declare const QUICK_EMOJI_LIMIT = 24;
/** Whether `data` is more than a quick set (several categories or more than {@link QUICK_EMOJI_LIMIT} emoji): it then gets search, the category bar and the preview by default. */
export declare function isRichEmojiData(data: EmojiData): boolean;
/** The id of the one category search results become. */
export declare const EMOJI_RESULTS_CATEGORY = "results";
/**
 * The emoji matching `query`, best match first, as one unnamed category (each glyph once, even when it sits in two
 * categories); an empty query returns `data` unchanged, and no match returns no category.
 */
export declare function searchEmojiData(data: EmojiData, query: string): EmojiData;
/** Skin tones a picker offers: 0 is the default (yellow) glyph, 1 to 5 the tones light to dark. */
export declare const EMOJI_SKIN_TONES: readonly [0, 1, 2, 3, 4, 5];
/** A skin tone: 0 (default) to 5 (dark). */
export type EmojiSkinTone = (typeof EMOJI_SKIN_TONES)[number];
/** The glyph `item` shows in skin tone `skin`: its variant when it has skins, else its own glyph. */
export declare function glyphOf(item: EmojiItem, skin: number): string;
/** The tone `glyph` is in for `item`: the index of its skin variant plus one, 0 for the default glyph or no match. */
export declare function skinOf(item: EmojiItem, glyph: string): number;
/** Whether any emoji in `data` has skin-tone variants (the skin-tone selector shows only then). */
export declare function hasEmojiSkins(data: EmojiData): boolean;
/** Every glyph of `data` (each default glyph and each skin variant) to its item, for reading recents back. */
export declare function emojiLookup(data: EmojiData): ReadonlyMap<string, EmojiItem>;
/** How many recently used emoji a picker keeps by default. */
export declare const RECENT_EMOJI_LIMIT = 16;
/** The id of the recently used category. */
export declare const RECENT_EMOJI_CATEGORY = "recent";
/**
 * `recent` after picking `glyph`: it moves (or is added) to the front, any other tone of the same emoji is dropped, and
 * the list is cut to `limit`.
 */
export declare function pushRecentEmoji(recent: readonly string[], glyph: string, lookup: ReadonlyMap<string, EmojiItem>, limit?: number): readonly string[];
/**
 * `data` with the recently used emoji as a first category labelled `label` (none while `recent` is empty). Each glyph is
 * read back to its item (so it is named and toned like the rest); a glyph the data does not hold is named by itself.
 */
export declare function withRecentEmoji(data: EmojiData, recent: readonly string[], label: string): EmojiData;
//#endregion