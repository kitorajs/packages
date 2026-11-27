import { highlightLines } from "./highlight.js";
import { formatCompact, formatRatio } from "./numbers.js";
import { DEFAULT_DATE_OPTIONS, formatBytes, formatDate, formatNumber } from "./format.js";
import { formatRelative, hueFor } from "./people.js";
//#region src/core/adapters.ts
/** The kit's own regex highlighter (core/highlight): no dependency, 16 languages, answers at once. */
const builtinHighlighter = { highlight: highlightLines };
/** Whether a highlighter's answer is still pending (a promise) rather than lines. */
function isPendingHighlight(result) {
	return typeof result.then === "function";
}
/**
* The lines to draw now for `code`: the highlighter's answer when it has one, else its fallback (the built-in highlighter
* by default). For code outside React (a server render, a test); components use the react entry's `useHighlight`,
* which also swaps in the exact lines when a pending answer resolves.
*/
function highlightNow(highlighter, code, language) {
	const result = highlighter.highlight(code, language);
	return isPendingHighlight(result) ? (highlighter.fallback ?? highlightLines)(code, language) : result;
}
/** The default formatters, on `Intl` in `locale` (the runtime's when omitted) and `options.timeZone` (the system's when omitted). */
function intlFormatters(locale, options = {}) {
	const { timeZone } = options;
	const dateTime = new Intl.DateTimeFormat(locale, {
		dateStyle: "medium",
		timeStyle: "short",
		timeZone
	});
	return {
		relativeTime: (date, now, override) => formatRelative(date, now, override ?? locale),
		dateTime: (date) => dateTime.format(date),
		ratio: (ratio) => formatRatio(ratio, locale),
		compact: (value) => formatCompact(value, locale),
		number: (value, options, override) => formatNumber(value, override ?? locale, options),
		bytes: (bytes, options, override) => formatBytes(bytes, override ?? locale, options),
		date: (date, options, override) => formatDate(date, override ?? locale, timeZone === void 0 ? options : {
			...options ?? DEFAULT_DATE_OPTIONS,
			timeZone: options?.timeZone ?? timeZone
		})
	};
}
/** Lightness and saturation of the default palette's background and text, tuned for contrast on both themes. */
const HUE_BG = {
	saturation: 70,
	lightness: 88
};
const HUE_FG = {
	saturation: 55,
	lightness: 28
};
/** The default: a stable hue per name (`hueFor`), pastel background and dark text. */
const hueAvatarPalette = { colorsFor: (name) => {
	const hue = hueFor(name);
	return {
		background: `hsl(${hue} ${HUE_BG.saturation}% ${HUE_BG.lightness}%)`,
		foreground: `hsl(${hue} ${HUE_FG.saturation}% ${HUE_FG.lightness}%)`
	};
} };
/**
* The exact lines for `code`, waiting for the engine if it is loading: for a server render or a build step that hands
* finished tokens to a component (`CodeBlock tokens`), so the page ships no highlighter at all.
*/
async function highlightExact(highlighter, code, language) {
	return await highlighter.highlight(code, language);
}
//#endregion
export { builtinHighlighter, highlightExact, highlightNow, hueAvatarPalette, intlFormatters, isPendingHighlight };
