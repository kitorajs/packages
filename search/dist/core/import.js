//#region src/core/import.ts
/** The delimiters `detectDelimiter` considers, in tie-break order. */
const CSV_DELIMITERS = [
	",",
	";",
	"	",
	"|"
];
/** Picks the delimiter that splits the first line into the most cells (outside quotes). */
function detectDelimiter(text) {
	const firstLine = [];
	let quoted = false;
	for (const ch of text) {
		if (ch === "\"") quoted = !quoted;
		if (!quoted && (ch === "\n" || ch === "\r")) break;
		if (!quoted) firstLine.push(ch);
	}
	let best = CSV_DELIMITERS[0];
	let bestCount = 0;
	for (const delimiter of CSV_DELIMITERS) {
		const count = firstLine.filter((ch) => ch === delimiter).length;
		if (count > bestCount) {
			best = delimiter;
			bestCount = count;
		}
	}
	return best;
}
/**
* Parses CSV text: quoted cells may hold delimiters, newlines and doubled
* quotes (`""`); CRLF and LF both end rows; a BOM is dropped; blank lines are
* skipped. The first row becomes `headers` (trimmed); short rows are padded so
* every row has one cell per header.
*/
function parseCsv(input, options = {}) {
	const text = input.charCodeAt(0) === 65279 ? input.slice(1) : input;
	const delimiter = options.delimiter ?? detectDelimiter(text);
	const records = [];
	let row = [];
	let cell = "";
	let quoted = false;
	let i = 0;
	const endRow = () => {
		row.push(cell);
		if (row.length > 1 || row[0] !== "") records.push(row);
		row = [];
		cell = "";
	};
	while (i < text.length) {
		const ch = text[i];
		if (quoted) {
			if (ch === "\"" && text[i + 1] === "\"") {
				cell += "\"";
				i += 2;
				continue;
			}
			if (ch === "\"") quoted = false;
			else cell += ch;
			i += 1;
			continue;
		}
		if (ch === "\"" && cell === "") quoted = true;
		else if (ch === delimiter) {
			row.push(cell);
			cell = "";
		} else if (ch === "\r") {
			endRow();
			if (text[i + 1] === "\n") i += 1;
		} else if (ch === "\n") endRow();
		else cell += ch;
		i += 1;
	}
	if (cell !== "" || row.length > 0) endRow();
	const useHeader = options.header ?? true;
	const width = Math.max(0, ...records.map((r) => r.length));
	const headers = useHeader ? (records[0] ?? []).map((h) => h.trim()) : Array.from({ length: width }, (_, n) => `Column ${n + 1}`);
	const body = useHeader ? records.slice(1) : records;
	const columns = Math.max(headers.length, width);
	return {
		headers: Array.from({ length: columns }, (_, n) => headers[n] || `Column ${n + 1}`),
		rows: body.map((r) => Array.from({ length: columns }, (_, n) => r[n] ?? "")),
		delimiter
	};
}
/** The value types an import field can have; each has its own validation and coercion. */
const IMPORT_FIELD_TYPES = [
	"text",
	"number",
	"date",
	"boolean",
	"email",
	"select"
];
function normaliseName(name) {
	return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}
/**
* Maps each header to the best unclaimed field: exact name / id / alias match
* first, then a header that contains a field name (or the reverse). Each field
* is claimed at most once; unmatched columns map to null.
*/
function autoMap(headers, fields) {
	const names = fields.map((field) => ({
		id: field.id,
		names: [
			field.id,
			field.label,
			...field.aliases ?? []
		].map(normaliseName).filter(Boolean)
	}));
	const mapping = headers.map(() => null);
	const claimed = /* @__PURE__ */ new Set();
	const pass = (matches) => {
		headers.forEach((header, column) => {
			if (mapping[column] !== null) return;
			const h = normaliseName(header);
			if (!h) return;
			const hit = names.find((field) => !claimed.has(field.id) && field.names.some((name) => matches(h, name)));
			if (hit) {
				mapping[column] = hit.id;
				claimed.add(hit.id);
			}
		});
	};
	pass((h, name) => h === name);
	pass((h, name) => name.length >= 3 && (h.includes(name) || name.includes(h)));
	return mapping;
}
/** Problems with a mapping itself: required fields with no column, and fields fed by two columns. */
function mappingIssues(mapping, fields) {
	const issues = [];
	for (const field of fields) {
		const columns = mapping.filter((id) => id === field.id).length;
		if (field.required && columns === 0) issues.push(`"${field.label}" is required but no column is mapped to it`);
		if (columns > 1) issues.push(`"${field.label}" is mapped from ${columns} columns`);
	}
	return issues;
}
/** Applies a mapping to raw rows. `firstLine` is the source line of `rows[0]` (2 when a header row came first). */
function mapRows(rows, mapping, firstLine = 2) {
	return rows.map((row, n) => {
		const values = {};
		mapping.forEach((fieldId, column) => {
			if (fieldId) values[fieldId] = (row[column] ?? "").trim();
		});
		return {
			line: firstLine + n,
			values
		};
	});
}
const TRUE_WORDS = [
	"true",
	"yes",
	"y",
	"1"
];
const FALSE_WORDS = [
	"false",
	"no",
	"n",
	"0"
];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Parses "1,234.50", "$12", "-3" etc.; NaN when it is not a number. */
function parseNumber(raw) {
	const cleaned = raw.replace(/[\s,$€£]/g, "");
	return cleaned === "" || !/^[-+]?\d*\.?\d+(e[-+]?\d+)?$/i.test(cleaned) ? NaN : Number(cleaned);
}
/** Parses an ISO date (`2026-03-04`) or a month-name date (`Mar 4, 2026`) into `YYYY-MM-DD`; numeric slash dates are rejected as ambiguous (03/04 is March or April). Null when invalid. */
function parseDate(raw) {
	const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(raw);
	const parts = iso ? [
		Number(iso[1]),
		Number(iso[2]),
		Number(iso[3])
	] : null;
	if (parts) {
		const [y = 0, m = 0, d = 0] = parts;
		const date = new Date(Date.UTC(y, m - 1, d));
		return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? date.toISOString().slice(0, 10) : null;
	}
	if (!/[a-z]/i.test(raw)) return null;
	const time = Date.parse(`${raw} UTC`);
	return Number.isNaN(time) ? null : new Date(time).toISOString().slice(0, 10);
}
/** Converts one cell to its field's type, or returns an error message. Empty cells are null (required is checked separately). */
function coerceCell(raw, field) {
	const value = raw.trim();
	if (value === "") return field.required ? {
		ok: false,
		message: "Required"
	} : {
		ok: true,
		value: null
	};
	let result;
	switch (field.type) {
		case "number": {
			const n = parseNumber(value);
			if (Number.isNaN(n)) return {
				ok: false,
				message: `"${value}" is not a number`
			};
			result = n;
			break;
		}
		case "date": {
			const day = parseDate(value);
			if (!day) return {
				ok: false,
				message: `"${value}" is not a date (use YYYY-MM-DD)`
			};
			result = day;
			break;
		}
		case "boolean": {
			const word = value.toLowerCase();
			if (TRUE_WORDS.some((w) => w === word)) result = true;
			else if (FALSE_WORDS.some((w) => w === word)) result = false;
			else return {
				ok: false,
				message: `"${value}" is not yes/no`
			};
			break;
		}
		case "email":
			if (!EMAIL_PATTERN.test(value)) return {
				ok: false,
				message: `"${value}" is not an email address`
			};
			result = value.toLowerCase();
			break;
		case "select": {
			const option = field.options?.find((o) => o.toLowerCase() === value.toLowerCase());
			if (!option) return {
				ok: false,
				message: `"${value}" is not one of ${(field.options ?? []).join(", ")}`
			};
			result = option;
			break;
		}
		case "text": result = value;
	}
	const custom = field.validate?.(value);
	return custom ? {
		ok: false,
		message: custom
	} : {
		ok: true,
		value: result
	};
}
/** Every bad cell across the rows: type errors, missing required values and duplicates of unique fields. */
function validateRows(rows, fields) {
	const issues = [];
	const seen = /* @__PURE__ */ new Map();
	rows.forEach((row, index) => {
		for (const field of fields) {
			if (!(field.id in row.values) && !field.required) continue;
			const raw = row.values[field.id] ?? "";
			const cell = coerceCell(raw, field);
			if (!cell.ok) {
				issues.push({
					row: index,
					field: field.id,
					message: cell.message
				});
				continue;
			}
			if (field.unique && raw.trim() !== "") {
				const key = raw.trim().toLowerCase();
				const values = seen.get(field.id) ?? /* @__PURE__ */ new Map();
				seen.set(field.id, values);
				const first = values.get(key);
				if (first !== void 0) issues.push({
					row: index,
					field: field.id,
					message: `Duplicate of line ${rows[first]?.line ?? first + 1}`
				});
				else values.set(key, index);
			}
		}
	});
	return issues;
}
/** Issues indexed by `row:field` for O(1) lookup while rendering a grid. */
function issueIndex(issues) {
	return new Map(issues.map((issue) => [`${issue.row}:${issue.field}`, issue.message]));
}
/** Typed records for the rows with no issues (the rest are reported as skipped). */
function coerceRows(rows, fields, issues) {
	const bad = new Set(issues.map((issue) => issue.row));
	const records = [];
	const skipped = [];
	rows.forEach((row, index) => {
		if (bad.has(index)) {
			skipped.push(index);
			return;
		}
		const record = {};
		for (const field of fields) {
			const cell = coerceCell(row.values[field.id] ?? "", field);
			record[field.id] = cell.ok ? cell.value : null;
		}
		records.push(record);
	});
	return {
		records,
		skipped
	};
}
/** Quotes a cell when it holds the delimiter, a quote or a newline (doubling inner quotes). */
function csvCell(value, delimiter) {
	return value.includes(delimiter) || /["\r\n]/.test(value) ? `"${value.replace(/"/g, "\"\"")}"` : value;
}
/** Writes rows back to CSV (the inverse of `parseCsv`), e.g. to download the rows that failed. */
function toCsv(headers, rows, delimiter = ",") {
	return [headers, ...rows].map((row) => row.map((cell) => csvCell(cell, delimiter)).join(delimiter)).join("\n");
}
//#endregion
export { CSV_DELIMITERS, IMPORT_FIELD_TYPES, autoMap, coerceCell, coerceRows, detectDelimiter, issueIndex, mapRows, mappingIssues, parseCsv, parseDate, parseNumber, toCsv, validateRows };
