//#region src/core/tsv.ts
const NEEDS_QUOTES = /[\t\n\r"]/;
/** Rows of fields → TSV text (no trailing newline). */
function toTsv(rows) {
	return rows.map((row) => row.map((f) => NEEDS_QUOTES.test(f) ? `"${f.replaceAll("\"", "\"\"")}"` : f).join("	")).join("\n");
}
/**
* TSV text → rows of fields. Accepts `\n` and `\r\n`, quoted fields with embedded
* tabs, newlines and doubled quotes, and drops the one trailing newline most apps add.
*/
function parseTsv(text) {
	const src = text.replace(/\r\n?/g, "\n").replace(/\n$/, "");
	const rows = [];
	let row = [];
	let field = "";
	let i = 0;
	let quoted = false;
	let atFieldStart = true;
	while (i < src.length) {
		const ch = src.charAt(i);
		if (quoted) {
			if (ch === "\"") {
				if (src.charAt(i + 1) === "\"") {
					field += "\"";
					i += 2;
					continue;
				}
				quoted = false;
				i++;
				continue;
			}
			field += ch;
			i++;
			continue;
		}
		if (ch === "\"" && atFieldStart) {
			quoted = true;
			atFieldStart = false;
			i++;
			continue;
		}
		if (ch === "	") {
			row.push(field);
			field = "";
			atFieldStart = true;
			i++;
			continue;
		}
		if (ch === "\n") {
			row.push(field);
			rows.push(row);
			row = [];
			field = "";
			atFieldStart = true;
			i++;
			continue;
		}
		field += ch;
		atFieldStart = false;
		i++;
	}
	row.push(field);
	rows.push(row);
	return rows;
}
/** The default clipboard codec: tab-separated values with quoting. */
const tsvCodec = {
	encode: toTsv,
	decode: parseTsv
};
//#endregion
export { parseTsv, toTsv, tsvCodec };
