//#region src/core/format.ts
/** A badge count: the number, or `max+` past `max` (default 99); 0 and below draw nothing (empty string). */
function formatBadgeCount(count, max = 99) {
	if (!Number.isFinite(count) || count <= 0) return "";
	return count > max ? `${max}+` : String(Math.floor(count));
}
/** Initials for an avatar: the first letters of the first two words. */
function initialsOf(name) {
	return name.split(/\s+/).filter((part) => part !== "").slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
}
/** Status bar tones; the styled item draws a dot per tone. */
const STATUS_TONES = [
	"neutral",
	"success",
	"warning",
	"danger",
	"info"
];
/** Consecutive runs of entries sharing a `group` heading, in order (the settings nav's groups). */
function groupSections(sections) {
	const runs = [];
	for (const section of sections) {
		const last = runs[runs.length - 1];
		if (last && last.group === section.group) last.items.push(section);
		else runs.push({
			group: section.group,
			items: [section]
		});
	}
	return runs;
}
//#endregion
export { STATUS_TONES, formatBadgeCount, groupSections, initialsOf };
