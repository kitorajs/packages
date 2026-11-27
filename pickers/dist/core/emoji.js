import { rankItems } from "@kitora/collections/core";
//#region src/core/emoji.ts
/** The quick-pick set the picker shows by default (the chat kit's reaction set), as glyphs. */
const DEFAULT_EMOJIS = [
	"👍",
	"❤️",
	"😂",
	"🎉",
	"🙏",
	"👀",
	"🔥",
	"✅",
	"😮",
	"😢",
	"🚀",
	"💯",
	"🤔",
	"👏",
	"🙌",
	"⭐",
	"✨",
	"😅",
	"🫡",
	"☕",
	"🐛",
	"📌",
	"➕",
	"❗"
];
/** English names and keywords of {@link DEFAULT_EMOJIS}, keyed by glyph (the record type makes every glyph name itself). */
const DEFAULT_NAMES = {
	"👍": {
		name: "thumbs up",
		keywords: [
			"like",
			"yes",
			"approve",
			"+1",
			"agree"
		]
	},
	"❤️": {
		name: "red heart",
		keywords: [
			"love",
			"like",
			"heart"
		]
	},
	"😂": {
		name: "face with tears of joy",
		keywords: [
			"laugh",
			"lol",
			"funny",
			"joy"
		]
	},
	"🎉": {
		name: "party popper",
		keywords: [
			"celebrate",
			"tada",
			"congratulations",
			"party"
		]
	},
	"🙏": {
		name: "folded hands",
		keywords: [
			"please",
			"thanks",
			"thank you",
			"pray"
		]
	},
	"👀": {
		name: "eyes",
		keywords: [
			"look",
			"watching",
			"see",
			"review"
		]
	},
	"🔥": {
		name: "fire",
		keywords: [
			"hot",
			"lit",
			"flame"
		]
	},
	"✅": {
		name: "check mark button",
		keywords: [
			"done",
			"yes",
			"ok",
			"tick",
			"complete"
		]
	},
	"😮": {
		name: "face with open mouth",
		keywords: [
			"wow",
			"surprise",
			"shock"
		]
	},
	"😢": {
		name: "crying face",
		keywords: [
			"sad",
			"tear",
			"cry"
		]
	},
	"🚀": {
		name: "rocket",
		keywords: [
			"ship",
			"launch",
			"fast",
			"release"
		]
	},
	"💯": {
		name: "hundred points",
		keywords: [
			"100",
			"perfect",
			"score",
			"full"
		]
	},
	"🤔": {
		name: "thinking face",
		keywords: [
			"hmm",
			"think",
			"consider",
			"unsure"
		]
	},
	"👏": {
		name: "clapping hands",
		keywords: [
			"applause",
			"bravo",
			"clap",
			"well done"
		]
	},
	"🙌": {
		name: "raising hands",
		keywords: [
			"hooray",
			"celebrate",
			"praise",
			"yay"
		]
	},
	"⭐": {
		name: "star",
		keywords: [
			"favourite",
			"favorite",
			"great"
		]
	},
	"✨": {
		name: "sparkles",
		keywords: [
			"shiny",
			"new",
			"magic",
			"sparkle"
		]
	},
	"😅": {
		name: "grinning face with sweat",
		keywords: [
			"phew",
			"relief",
			"nervous"
		]
	},
	"🫡": {
		name: "saluting face",
		keywords: [
			"salute",
			"respect",
			"yes sir",
			"ok"
		]
	},
	"☕": {
		name: "hot beverage",
		keywords: [
			"coffee",
			"tea",
			"break"
		]
	},
	"🐛": {
		name: "bug",
		keywords: [
			"insect",
			"issue",
			"defect"
		]
	},
	"📌": {
		name: "pushpin",
		keywords: [
			"pin",
			"important",
			"note"
		]
	},
	"➕": {
		name: "plus",
		keywords: [
			"add",
			"more",
			"plus one"
		]
	},
	"❗": {
		name: "red exclamation mark",
		keywords: [
			"important",
			"alert",
			"warning",
			"exclamation"
		]
	}
};
/** {@link DEFAULT_EMOJIS} as items: the same 24 glyphs, in order, with English names and keywords. */
const DEFAULT_EMOJI_ITEMS = /* @__PURE__ */ DEFAULT_EMOJIS.map((emoji) => ({
	emoji,
	...DEFAULT_NAMES[emoji]
}));
/** The id of the one category a flat list becomes. */
const FLAT_EMOJI_CATEGORY = "emoji";
/** True when `source` is categories rather than a flat list. */
function isEmojiData(source) {
	const first = source[0];
	return first !== void 0 && typeof first === "object" && "emojis" in first;
}
/**
* `source` as categories. A flat list becomes one unnamed category; a bare glyph takes its name and keywords from `known`
* (the default set's by default), else its name is the glyph itself.
*/
function emojiDataOf(source, known = DEFAULT_EMOJI_ITEMS) {
	if (isEmojiData(source)) return source;
	const byGlyph = new Map(known.map((item) => [item.emoji, item]));
	const items = source.map((entry) => typeof entry === "string" ? byGlyph.get(entry) ?? {
		emoji: entry,
		name: entry
	} : entry);
	return [{
		id: FLAT_EMOJI_CATEGORY,
		label: "",
		emojis: items
	}];
}
/** How many emoji the data holds (a glyph in two categories counts twice). */
function emojiCount(data) {
	return data.reduce((sum, category) => sum + category.emojis.length, 0);
}
/** The quick set's size: up to this many emoji in one category draw no search box, category bar or preview by default. */
const QUICK_EMOJI_LIMIT = 24;
/** Whether `data` is more than a quick set (several categories or more than {@link QUICK_EMOJI_LIMIT} emoji): it then gets search, the category bar and the preview by default. */
function isRichEmojiData(data) {
	return data.length > 1 || emojiCount(data) > 24;
}
/** The id of the one category search results become. */
const EMOJI_RESULTS_CATEGORY = "results";
/**
* The emoji matching `query`, best match first, as one unnamed category (each glyph once, even when it sits in two
* categories); an empty query returns `data` unchanged, and no match returns no category.
*/
function searchEmojiData(data, query) {
	if (query.trim() === "") return data;
	const seen = /* @__PURE__ */ new Set();
	const rows = [];
	for (const category of data) for (const item of category.emojis) {
		if (seen.has(item.emoji)) continue;
		seen.add(item.emoji);
		rows.push({
			title: item.name,
			keywords: item.keywords,
			item
		});
	}
	const hits = rankItems(rows, query).map((row) => row.item);
	return hits.length === 0 ? [] : [{
		id: EMOJI_RESULTS_CATEGORY,
		label: "",
		emojis: hits
	}];
}
/** Skin tones a picker offers: 0 is the default (yellow) glyph, 1 to 5 the tones light to dark. */
const EMOJI_SKIN_TONES = [
	0,
	1,
	2,
	3,
	4,
	5
];
/** The glyph `item` shows in skin tone `skin`: its variant when it has skins, else its own glyph. */
function glyphOf(item, skin) {
	return skin > 0 ? item.skins?.[skin - 1] ?? item.emoji : item.emoji;
}
/** The tone `glyph` is in for `item`: the index of its skin variant plus one, 0 for the default glyph or no match. */
function skinOf(item, glyph) {
	return (item.skins?.indexOf(glyph) ?? -1) + 1;
}
/** Whether any emoji in `data` has skin-tone variants (the skin-tone selector shows only then). */
function hasEmojiSkins(data) {
	return data.some((category) => category.emojis.some((item) => (item.skins?.length ?? 0) > 0));
}
/** Every glyph of `data` (each default glyph and each skin variant) to its item, for reading recents back. */
function emojiLookup(data) {
	const map = /* @__PURE__ */ new Map();
	for (const category of data) for (const item of category.emojis) {
		if (!map.has(item.emoji)) map.set(item.emoji, item);
		for (const skin of item.skins ?? []) if (!map.has(skin)) map.set(skin, item);
	}
	return map;
}
/** How many recently used emoji a picker keeps by default. */
const RECENT_EMOJI_LIMIT = 16;
/** The id of the recently used category. */
const RECENT_EMOJI_CATEGORY = "recent";
/**
* `recent` after picking `glyph`: it moves (or is added) to the front, any other tone of the same emoji is dropped, and
* the list is cut to `limit`.
*/
function pushRecentEmoji(recent, glyph, lookup, limit = 16) {
	const item = lookup.get(glyph);
	const same = (other) => other === glyph || item !== void 0 && lookup.get(other) === item;
	return [glyph, ...recent.filter((other) => !same(other))].slice(0, Math.max(0, limit));
}
/**
* `data` with the recently used emoji as a first category labelled `label` (none while `recent` is empty). Each glyph is
* read back to its item (so it is named and toned like the rest); a glyph the data does not hold is named by itself.
*/
function withRecentEmoji(data, recent, label) {
	if (recent.length === 0) return data;
	const lookup = emojiLookup(data);
	const items = recent.map((glyph) => lookup.get(glyph) ?? {
		emoji: glyph,
		name: glyph
	});
	return [{
		id: RECENT_EMOJI_CATEGORY,
		label,
		emojis: items
	}, ...data];
}
//#endregion
export { DEFAULT_EMOJIS, DEFAULT_EMOJI_ITEMS, EMOJI_RESULTS_CATEGORY, EMOJI_SKIN_TONES, FLAT_EMOJI_CATEGORY, QUICK_EMOJI_LIMIT, RECENT_EMOJI_CATEGORY, RECENT_EMOJI_LIMIT, emojiCount, emojiDataOf, emojiLookup, glyphOf, hasEmojiSkins, isEmojiData, isRichEmojiData, pushRecentEmoji, searchEmojiData, skinOf, withRecentEmoji };
