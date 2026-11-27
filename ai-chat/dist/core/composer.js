//#region src/core/composer.ts
/**
* The slash query under the caret, or null when there is none. A command is
* typed at the very start of the message (`/sum|`) and ends at the first space,
* so `/summarize this` past the space is plain text again.
*/
function slashQuery(text, caret) {
	if (!text.startsWith("/")) return null;
	const head = text.slice(1, caret);
	return /^[\w-]*$/.test(head) && caret >= 1 ? head : null;
}
/** Commands matching `query`: name prefix first, then name or description containing it; stable within each tier. */
function matchCommands(commands, query) {
	const q = query.toLowerCase();
	if (q === "") return [...commands];
	const prefix = commands.filter((c) => c.name.toLowerCase().startsWith(q));
	const contains = commands.filter((c) => !prefix.includes(c) && (c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)));
	return [...prefix, ...contains];
}
/** The text after the composer picks `command`: the command, a space, and whatever followed the old query. */
function applyCommand(text, command) {
	const space = text.indexOf(" ");
	const tail = space === -1 ? "" : text.slice(space + 1);
	return `/${command.name} ${tail}`;
}
/** "1.2 MB", "340 KB", "12 B": short sizes for attachment chips. */
function formatBytes(bytes) {
	if (bytes < 1024) return `${bytes} B`;
	const units = [
		"KB",
		"MB",
		"GB"
	];
	let value = bytes / 1024;
	let unit = 0;
	while (value >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit++;
	}
	return `${value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[unit] ?? "GB"}`;
}
/** The largest attachment, in bytes, when `maxBytes` is not set (20 MB). */
const DEFAULT_MAX_ATTACHMENT_BYTES = 20971520;
/** The most attachments per message when `maxFiles` is not set. */
const DEFAULT_MAX_ATTACHMENTS = 10;
function mimeMatches(mime, pattern) {
	return pattern.endsWith("/*") ? mime.startsWith(pattern.slice(0, -1)) : mime === pattern;
}
/** Why a file is refused, or null when it is fine; `existing` is how many are already attached. */
function rejectAttachment(file, existing, rules = {}) {
	const maxFiles = rules.maxFiles ?? 10;
	const maxBytes = rules.maxBytes ?? 20971520;
	if (existing >= maxFiles) return `At most ${maxFiles} files per message`;
	if (file.size > maxBytes) return `${file.name} is larger than ${formatBytes(maxBytes)}`;
	if (rules.accept && rules.accept.length > 0 && !rules.accept.some((p) => mimeMatches(file.type, p))) return `${file.name}: this file type is not accepted`;
	return null;
}
//#endregion
export { DEFAULT_MAX_ATTACHMENTS, DEFAULT_MAX_ATTACHMENT_BYTES, applyCommand, formatBytes, matchCommands, rejectAttachment, slashQuery };
