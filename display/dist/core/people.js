//#region src/core/people.ts
/** Presence states an avatar can show; `offline` draws a hollow dot. */
const PRESENCE = [
	"online",
	"away",
	"busy",
	"offline"
];
/** Up to two initials: first and last word (`"Ada Lovelace"` → `AL`), or the first two letters of one word. */
function initials(name) {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	const first = parts[0];
	if (!first) return "?";
	const last = parts.length > 1 ? parts[parts.length - 1] : void 0;
	return (last ? `${first.charAt(0)}${last.charAt(0)}` : first.slice(0, 2)).toUpperCase();
}
/** A stable hue (0–359) from a string, so a person keeps their colour across renders and pages. */
function hueFor(seed) {
	let hash = 0;
	for (let i = 0; i < seed.length; i += 1) hash = hash * 31 + seed.charCodeAt(i) | 0;
	return Math.abs(hash) % 360;
}
/** Splits a list for an avatar group: the first `max` shown, the rest counted in a `+N` chip. `max` below 1 shows one. */
function splitOverflow(items, max) {
	const keep = Math.max(1, Math.floor(max));
	if (items.length <= keep) return {
		visible: items,
		hidden: []
	};
	return {
		visible: items.slice(0, keep),
		hidden: items.slice(keep)
	};
}
const UNITS = [
	["year", 31536e3],
	["month", 2592e3],
	["week", 604800],
	["day", 86400],
	["hour", 3600],
	["minute", 60],
	["second", 1]
];
/** `3 min. ago`, `in 2 days`, `now`; `now` passed in so it is testable and SSR-stable. */
function formatRelative(date, now, locale) {
	const seconds = Math.round((toMs(date) - toMs(now)) / 1e3);
	const abs = Math.abs(seconds);
	if (abs < 45) return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(0, "second");
	const format = new Intl.RelativeTimeFormat(locale, {
		numeric: "auto",
		style: "short"
	});
	for (const [unit, size] of UNITS) if (abs >= size) return format.format(Math.sign(seconds) * Math.round(abs / size), unit);
	return format.format(seconds, "second");
}
const toMs = (d) => typeof d === "number" ? d : d.getTime();
//#endregion
export { PRESENCE, formatRelative, hueFor, initials, splitOverflow };
