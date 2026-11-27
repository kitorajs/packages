//#region src/html5/payload.ts
/** The data kinds the bridge brings in (D24 files, D26 text, URLs, HTML). */
const NATIVE_KINDS = [
	"files",
	"text",
	"uri-list",
	"html"
];
/** The `DataTransfer.types` entry for each kind; `Files` is the browser's marker for OS files. */
const NATIVE_TYPE_OF = {
	files: "Files",
	text: "text/plain",
	"uri-list": "text/uri-list",
	html: "text/html"
};
/** Why `filterPayload` refused a file. */
const FILE_REJECT_REASONS = [
	"mime",
	"size",
	"count"
];
/** True when `types` names at least one kind the bridge handles. */
function hasNativeKind(types) {
	return NATIVE_KINDS.some((kind) => types.includes(NATIVE_TYPE_OF[kind]));
}
/** The in-flight view of `dt` (protected mode: types and item MIME types only). */
function infoOf(dt) {
	const types = Array.from(dt.types);
	const items = [];
	for (const item of Array.from(dt.items ?? [])) items.push({
		kind: item.kind === "file" ? "file" : "string",
		type: item.type
	});
	return {
		kinds: NATIVE_KINDS.filter((kind) => types.includes(NATIVE_TYPE_OF[kind])),
		types,
		items
	};
}
/** True when two infos describe the same drag (the bridge re-measures only on a change). */
function sameInfo(a, b) {
	return a.types.length === b.types.length && a.types.every((t, i) => t === b.types[i]) && a.items.length === b.items.length && a.items.every((it, i) => it.kind === b.items[i]?.kind && it.type === b.items[i]?.type);
}
/** `text/uri-list` (RFC 2483): one URI per line, `#` lines are comments. */
function parseUriList(list) {
	return list.split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== "" && !line.startsWith("#"));
}
/**
* `fn()`, or null when it throws. A drop handler must never throw: the bridge
* reads the payload inside `drop`, and a getter that throws on a synthetic or
* restricted `DataTransfer` would abort the whole drop.
*/
function attempt(fn) {
	try {
		return fn();
	} catch {
		return null;
	}
}
/** The file items' entries and handles; must run inside the `drop` event. */
function readEntries(dt) {
	const out = [];
	for (const item of Array.from(dt.items ?? [])) {
		if (item.kind !== "file") continue;
		out.push({
			file: attempt(() => item.getAsFile?.() ?? null),
			entry: attempt(() => item.webkitGetAsEntry?.() ?? null),
			handle: attempt(() => item.getAsFileSystemHandle?.().catch(() => null) ?? null)
		});
	}
	return out;
}
/** True when a drop carries at least one folder (by its entry; a handle-only browser does not exist today). */
function hasDirectoryEntry(entries) {
	return entries.some((e) => e.entry?.isDirectory === true);
}
/** Reads every kind present; call it inside the `drop` event, the only time the data is readable. */
function readPayload(dt) {
	const types = Array.from(dt.types);
	const read = (kind) => {
		if (!types.includes(NATIVE_TYPE_OF[kind])) return null;
		const value = dt.getData(NATIVE_TYPE_OF[kind]);
		return value === "" ? null : value;
	};
	return {
		files: Array.from(dt.files ?? []),
		entries: readEntries(dt),
		text: read("text"),
		uris: parseUriList(read("uri-list") ?? ""),
		html: read("html")
	};
}
/** True when `type` matches one of `patterns` (`image/*` matches every `image/…`). Case-insensitive, parameters ignored. */
function mimeMatches(type, patterns) {
	const base = type.split(";")[0]?.trim().toLowerCase() ?? "";
	return patterns.some((raw) => {
		const pattern = raw.trim().toLowerCase();
		if (pattern === "*" || pattern === "*/*") return true;
		return pattern.endsWith("/*") ? base.startsWith(pattern.slice(0, -1)) : base === pattern;
	});
}
/**
* Whether a target with `filter` takes the drag described by `info`, as far as
* the drag shows it: at least one wanted kind, and when files are the only
* wanted kind, at least one file whose MIME type passes. A file whose type the
* browser hides ("") counts as passing; `filterPayload` decides at drop.
*/
function acceptsInfo(info, filter = {}) {
	const wanted = filter.kinds ?? NATIVE_KINDS;
	const kinds = info.kinds.filter((kind) => wanted.includes(kind));
	if (kinds.length === 0) return false;
	const files = info.items.filter((item) => item.kind === "file");
	if (filter.maxFiles !== void 0 && files.length > filter.maxFiles) return false;
	if (kinds.some((kind) => kind !== "files")) return true;
	if (!filter.mime || files.length === 0) return true;
	return files.some((item) => item.type === "" || mimeMatches(item.type, filter.mime ?? []));
}
/**
* The files, text, URLs and HTML a target with `filter` takes from `payload`;
* refused files carry their reason. `entries` pass through whole when the
* target takes files (a folder has no MIME type or size to filter on; the app
* filters what it reads from it), and are empty otherwise.
*/
function filterPayload(payload, filter = {}) {
	const wanted = filter.kinds ?? NATIVE_KINDS;
	const rejected = [];
	const files = [];
	if (wanted.includes("files")) for (const file of payload.files) if (filter.mime && !mimeMatches(file.type, filter.mime)) rejected.push({
		file,
		reason: "mime"
	});
	else if (filter.maxFileSize !== void 0 && file.size > filter.maxFileSize) rejected.push({
		file,
		reason: "size"
	});
	else if (filter.maxFiles !== void 0 && files.length >= filter.maxFiles) rejected.push({
		file,
		reason: "count"
	});
	else files.push(file);
	return {
		accepted: {
			files,
			entries: wanted.includes("files") ? payload.entries : [],
			text: wanted.includes("text") ? payload.text : null,
			uris: wanted.includes("uri-list") ? payload.uris : [],
			html: wanted.includes("html") ? payload.html : null
		},
		rejected
	};
}
/**
* True when a payload holds nothing (a drop that every filter emptied). A
* folder counts as something (its files are read later); a file entry alone
* does not, since its file was in `files` and the filter may have refused it.
*/
function isEmptyPayload(payload) {
	return payload.files.length === 0 && !hasDirectoryEntry(payload.entries) && payload.text === null && payload.uris.length === 0 && payload.html === null;
}
//#endregion
export { FILE_REJECT_REASONS, NATIVE_KINDS, NATIVE_TYPE_OF, acceptsInfo, filterPayload, hasDirectoryEntry, hasNativeKind, infoOf, isEmptyPayload, mimeMatches, parseUriList, readEntries, readPayload, sameInfo };
