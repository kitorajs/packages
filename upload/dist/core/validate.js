import { extensionOf, formatBytes } from "./format.js";
//#region src/core/validate.ts
/** Why a file was refused. A closed set, so a host can translate or branch on it. */
const REJECT_CODES = [
	"file-too-large",
	"file-too-small",
	"file-invalid-type",
	"too-many-files"
];
/** Parses the accept grammar into lower-cased tokens. */
function parseAccept(accept) {
	if (!accept) return [];
	return accept.split(",").map((t) => t.trim().toLowerCase()).filter((t) => t.length > 0);
}
/**
* True when `file` matches the accept string. Tokens are `.ext`, `type/*` or an
* exact MIME type. A file with an empty `type` (the browser could not tell)
* can still match by extension.
*/
function acceptMatches(file, accept) {
	const tokens = parseAccept(accept);
	if (tokens.length === 0) return true;
	const mime = file.type.toLowerCase();
	const ext = extensionOf(file.name);
	return tokens.some((token) => {
		if (token.startsWith(".")) return ext !== "" && token.slice(1) === ext;
		if (token.endsWith("/*")) return mime.startsWith(token.slice(0, -1));
		return mime === token;
	});
}
/** A short human label for the accept string (`"images, .pdf"`), for hints and errors. */
function describeAccept(accept) {
	return parseAccept(accept).map((t) => t.endsWith("/*") ? `${t.slice(0, -2)}s` : t).join(", ");
}
/** Every per-file rule `file` breaks (the count rule is batch-level, see {@link validateBatch}). */
function validateFile(file, rules) {
	const errors = [];
	if (!acceptMatches(file, rules.accept)) errors.push({
		code: "file-invalid-type",
		message: `Type not allowed (accepts ${describeAccept(rules.accept)})`
	});
	if (rules.maxSize !== void 0 && file.size > rules.maxSize) errors.push({
		code: "file-too-large",
		message: `Too large: ${formatBytes(file.size)} (max ${formatBytes(rules.maxSize)})`
	});
	if (rules.minSize !== void 0 && file.size < rules.minSize) errors.push({
		code: "file-too-small",
		message: file.size === 0 ? "File is empty" : `Too small: ${formatBytes(file.size)} (min ${formatBytes(rules.minSize)})`
	});
	return errors;
}
/**
* Splits an incoming batch into accepted and rejected files. `held` is how many
* files are already in the queue, so `maxFiles` counts the total; once full,
* every further valid file is refused with `too-many-files` (files keep their
* order, so the first ones dropped win the slots).
*/
function validateBatch(files, rules, held = 0) {
	const accepted = [];
	const rejected = [];
	for (const file of files) {
		const errors = validateFile(file, rules);
		if (errors.length > 0) {
			rejected.push({
				file,
				errors
			});
			continue;
		}
		if (rules.maxFiles !== void 0 && held + accepted.length >= rules.maxFiles) {
			rejected.push({
				file,
				errors: [{
					code: "too-many-files",
					message: `Limit is ${rules.maxFiles} file${rules.maxFiles === 1 ? "" : "s"}`
				}]
			});
			continue;
		}
		accepted.push(file);
	}
	return {
		accepted,
		rejected
	};
}
/** The broad kind of a file, for icons, previews and library filters. */
const FILE_KINDS = [
	"image",
	"video",
	"audio",
	"pdf",
	"archive",
	"text",
	"other"
];
const IMAGE_EXT = /* @__PURE__ */ new Set([
	"png",
	"jpg",
	"jpeg",
	"gif",
	"webp",
	"avif",
	"svg",
	"bmp",
	"ico",
	"heic",
	"heif",
	"tif",
	"tiff"
]);
const VIDEO_EXT = /* @__PURE__ */ new Set([
	"mp4",
	"m4v",
	"webm",
	"mov",
	"mkv",
	"avi",
	"ogv"
]);
const AUDIO_EXT = /* @__PURE__ */ new Set([
	"mp3",
	"wav",
	"ogg",
	"oga",
	"flac",
	"m4a",
	"aac",
	"opus"
]);
const ARCHIVE_EXT = /* @__PURE__ */ new Set([
	"zip",
	"tar",
	"gz",
	"tgz",
	"rar",
	"7z"
]);
const TEXT_EXT = /* @__PURE__ */ new Set([
	"txt",
	"md",
	"csv",
	"json",
	"log",
	"ts",
	"tsx",
	"js",
	"html",
	"css",
	"xml",
	"yml",
	"yaml"
]);
/** Classifies a file by MIME type, falling back to its extension. */
function fileKind(file) {
	const mime = file.type.toLowerCase();
	const ext = extensionOf(file.name);
	if (mime.startsWith("image/")) return "image";
	if (mime.startsWith("video/")) return "video";
	if (mime.startsWith("audio/")) return "audio";
	if (mime === "" && IMAGE_EXT.has(ext)) return "image";
	if (mime === "" && VIDEO_EXT.has(ext)) return "video";
	if (mime === "" && AUDIO_EXT.has(ext)) return "audio";
	if (mime === "application/pdf" || ext === "pdf") return "pdf";
	if (ARCHIVE_EXT.has(ext) || mime.includes("zip")) return "archive";
	if (mime.startsWith("text/") || TEXT_EXT.has(ext)) return "text";
	return "other";
}
//#endregion
export { FILE_KINDS, REJECT_CODES, acceptMatches, describeAccept, fileKind, parseAccept, validateBatch, validateFile };
