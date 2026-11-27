//#region src/core/format.ts
const BYTE_UNITS = [
	"B",
	"KB",
	"MB",
	"GB",
	"TB"
];
/** Binary step between units (1 KB = 1024 B), the convention file managers use. */
const BYTE_STEP = 1024;
/** `1536` → `"1.5 KB"`. Whole bytes stay whole; larger units keep one decimal under 10. */
function formatBytes(bytes) {
	if (!Number.isFinite(bytes) || bytes < 0) return "—";
	let value = bytes;
	let unit = 0;
	while (value >= BYTE_STEP && unit < BYTE_UNITS.length - 1) {
		value /= BYTE_STEP;
		unit += 1;
	}
	if (unit === 0) return `${value} B`;
	return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${BYTE_UNITS[unit]}`;
}
/** Seconds → `m:ss`, or `h:mm:ss` past an hour. Non-finite input (a live stream) → `--:--`. */
function formatDuration(seconds) {
	if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
	const total = Math.floor(seconds);
	const h = Math.floor(total / 3600);
	const m = Math.floor(total % 3600 / 60);
	const s = total % 60;
	const ss = String(s).padStart(2, "0");
	return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}
/** Bytes per second → `"1.2 MB/s"`. */
function formatRate(bytesPerSecond) {
	return `${formatBytes(bytesPerSecond)}/s`;
}
/** The lower-cased extension without the dot (`"Report.PDF"` → `"pdf"`), or `""`. */
function extensionOf(name) {
	const dot = name.lastIndexOf(".");
	return dot > 0 && dot < name.length - 1 ? name.slice(dot + 1).toLowerCase() : "";
}
/** The kit's formatters: binary units, `m:ss`, `"<size>/s"`. */
const DEFAULT_FORMATTERS = {
	bytes: formatBytes,
	duration: formatDuration,
	rate: formatRate
};
//#endregion
export { DEFAULT_FORMATTERS, extensionOf, formatBytes, formatDuration, formatRate };
