//#region src/toolbar/csv.ts
/** Properly quote a CSV cell — wraps in `"…"` and doubles internal quotes
*  whenever the value contains `"`, `,`, `\r`, or `\n`. */
function csvEscape(v) {
	const s = v === null || v === void 0 ? "" : String(v);
	return /["\r\n,]/.test(s) ? `"${s.replace(/"/g, "\"\"")}"` : s;
}
/** Serialize rows into a CSV string. Header row first. */
function rowsToCsv(rows, fields) {
	const header = fields.map((f) => csvEscape(f[0])).join(",");
	const body = rows.map((r) => fields.map(([, get]) => csvEscape(get(r))).join(",")).join("\n");
	return body ? `${header}\n${body}\n` : `${header}\n`;
}
/** Trigger a browser download of the given CSV string. SSR-safe (no-op). */
function downloadCsvString(filename, csv) {
	if (typeof document === "undefined") return;
	const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
/** One-shot helper: serialize + download. */
function downloadCsv(filename, rows, fields) {
	downloadCsvString(filename, rowsToCsv(rows, fields));
}
/** Project rows through `fields` into plain `Record<header, value>` and stringify. */
function rowsToJson(rows, fields, indent = 2) {
	const projected = rows.map((row) => {
		const obj = {};
		for (const [header, get] of fields) obj[header] = get(row);
		return obj;
	});
	return JSON.stringify(projected, null, indent);
}
function downloadBlob(filename, blob) {
	if (typeof document === "undefined") return;
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
/** Downloads the rows as a JSON array of objects keyed by each field's header. */
function downloadJson(filename, rows, fields) {
	downloadBlob(filename, new Blob([rowsToJson(rows, fields)], { type: "application/json;charset=utf-8;" }));
}
function mdEscape(v) {
	return (v === null || v === void 0 ? "" : String(v)).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}
/** GitHub-flavored markdown table. */
function rowsToMarkdown(rows, fields) {
	const headers = fields.map(([h]) => mdEscape(h));
	const sep = fields.map(() => "---");
	const body = rows.map((r) => fields.map(([, get]) => mdEscape(get(r))).join(" | "));
	return [
		`| ${headers.join(" | ")} |`,
		`| ${sep.join(" | ")} |`,
		...body.map((line) => `| ${line} |`)
	].join("\n");
}
/** Downloads the rows as a Markdown table with one column per field. */
function downloadMarkdown(filename, rows, fields) {
	downloadBlob(filename, new Blob([rowsToMarkdown(rows, fields)], { type: "text/markdown;charset=utf-8;" }));
}
//#endregion
export { csvEscape, downloadCsv, downloadCsvString, downloadJson, downloadMarkdown, rowsToCsv, rowsToJson, rowsToMarkdown };
