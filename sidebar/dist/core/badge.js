import { DOT_TONES } from "./vocabulary.js";
//#region src/core/badge.ts
/** Severity of a dot: its place in `DOT_TONES` (least to most severe); the roll-up keeps the most severe. */
const dotRank = (tone) => DOT_TONES.indexOf(tone);
/** True when the badge would draw nothing. */
function isEmptyBadge(badge) {
	return !badge || !badge.count && !badge.mentions && !badge.unread && !badge.dot && !badge.text;
}
/** Two badges merged: counts and mentions summed, unread or-ed, the more severe dot, the first text. */
function mergeBadges(a, b) {
	const dot = a?.dot && b?.dot ? dotRank(a.dot) >= dotRank(b.dot) ? a.dot : b.dot : a?.dot ?? b?.dot;
	const count = (a?.count ?? 0) + (b?.count ?? 0);
	const mentions = (a?.mentions ?? 0) + (b?.mentions ?? 0);
	const text = a?.text ?? b?.text;
	return {
		...count > 0 ? { count } : {},
		...mentions > 0 ? { mentions } : {},
		...a?.unread || b?.unread ? { unread: true } : {},
		...dot ? { dot } : {},
		...text ? { text } : {}
	};
}
/** The badge of `item` merged with every descendant's (what a collapsed parent shows). */
function rollupItem(item) {
	return (item.children ?? []).reduce((acc, child) => mergeBadges(acc, rollupItem(child)), mergeBadges(void 0, item.badge));
}
/** The badge of a whole section (a collapsed section header, a rail icon for that section). */
function rollupSection(section) {
	return section.items.reduce((acc, item) => mergeBadges(acc, rollupItem(item)), {});
}
/** The English badge messages `badgeText` uses when none are passed. */
const DEFAULT_BADGE_MESSAGES = {
	count: (n) => `${n} ${n === 1 ? "item" : "items"}`,
	mentions: (n) => `${n} ${n === 1 ? "mention" : "mentions"}`,
	unread: "unread"
};
/** The badge as words, for the accessible name ("3 items, 1 mention, unread"); empty for no badge. */
function badgeText(badge, messages = DEFAULT_BADGE_MESSAGES) {
	if (!badge) return "";
	const parts = [];
	if (badge.count) parts.push(messages.count(badge.count));
	if (badge.mentions) parts.push(messages.mentions(badge.mentions));
	if (badge.unread && !badge.mentions) parts.push(messages.unread);
	if (badge.text) parts.push(badge.text);
	return parts.join(", ");
}
/** A count for display: 99+ past `max` (default 99). */
function formatCount(n, max = 99) {
	return n > max ? `${max}+` : String(n);
}
//#endregion
export { DEFAULT_BADGE_MESSAGES, badgeText, formatCount, isEmptyBadge, mergeBadges, rollupItem, rollupSection };
