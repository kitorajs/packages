//#region src/core/log.ts
/** The default levels, least to most severe. Pass your own list to the parser and the viewer to extend it. */
const LOG_LEVELS = [
	{
		name: "trace",
		label: "TRACE",
		aliases: [
			"trc",
			"verbose",
			"10"
		]
	},
	{
		name: "debug",
		label: "DEBUG",
		aliases: ["dbg", "20"]
	},
	{
		name: "info",
		label: "INFO",
		aliases: [
			"inf",
			"information",
			"notice",
			"30"
		]
	},
	{
		name: "warn",
		label: "WARN",
		aliases: [
			"warning",
			"wrn",
			"40"
		]
	},
	{
		name: "error",
		label: "ERROR",
		aliases: ["err", "50"]
	},
	{
		name: "fatal",
		label: "FATAL",
		aliases: [
			"crit",
			"critical",
			"panic",
			"emerg",
			"alert",
			"60"
		]
	}
];
/** The level a line gets when the parser finds none. */
const LOG_FALLBACK_LEVEL = "info";
/** Map a raw level spelling ("WARNING", "Err", 50) onto a known level name, or `undefined`. */
function normalizeLogLevel(raw, levels = LOG_LEVELS) {
	if (typeof raw !== "string" && typeof raw !== "number") return void 0;
	const key = String(raw).trim().toLowerCase();
	if (key === "") return void 0;
	for (const spec of levels) if (spec.name === key || spec.aliases?.includes(key)) return spec.name;
}
/** Narrow an unknown value (e.g. from `JSON.parse`) into a {@link LogJson}; functions and the like become strings. */
function toLogJson(value) {
	if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
	if (Array.isArray(value)) return value.map(toLogJson);
	if (typeof value === "object") {
		const out = {};
		for (const [k, v] of Object.entries(value)) out[k] = toLogJson(v);
		return out;
	}
	return String(value);
}
function isJsonObject(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
/** A field value as one short string (`k=v` text, the detail view's leaf). */
function formatLogJson(value) {
	return typeof value === "string" ? value : JSON.stringify(value);
}
function fieldsText(fields) {
	if (!fields) return "";
	let out = "";
	for (const [k, v] of Object.entries(fields)) out += ` ${k}=${formatLogJson(v)}`;
	return out;
}
/** Build an entry from its parts, computing the searchable `text`. */
function createLogEntry(id, init, levels = LOG_LEVELS) {
	const level = normalizeLogLevel(init.level, levels) ?? (init.level ? init.level.toLowerCase() : "info");
	const text = `${init.source ? `${init.source} ` : ""}${init.message}${fieldsText(init.fields)}`;
	return {
		id,
		time: init.time,
		level,
		source: init.source,
		message: init.message,
		fields: init.fields,
		raw: init.raw ?? `${init.time === void 0 ? "" : `${new Date(init.time).toISOString()} `}${level.toUpperCase()}${init.source ? ` [${init.source}]` : ""} ${init.message}${fieldsText(init.fields)}`,
		json: init.json ?? false,
		text
	};
}
/** JSON keys tried, in order, for an entry's level. */
const LOG_LEVEL_KEYS = [
	"level",
	"lvl",
	"severity",
	"levelname",
	"log.level"
];
/** JSON keys tried, in order, for an entry's message. */
const LOG_MESSAGE_KEYS = [
	"msg",
	"message",
	"text",
	"event"
];
/** JSON keys tried, in order, for an entry's time. */
const LOG_TIME_KEYS = [
	"time",
	"ts",
	"timestamp",
	"@timestamp",
	"t"
];
/** JSON keys tried, in order, for an entry's source (logger or service name). */
const LOG_SOURCE_KEYS = [
	"logger",
	"source",
	"name",
	"service",
	"component",
	"module"
];
/** Epoch numbers below this are read as seconds, not ms (1e12 ms is 2001-09-09). */
const EPOCH_SECONDS_LIMIT = 0xe8d4a51000;
const MS_PER_SECOND = 1e3;
/** Parse a timestamp field: ISO strings, epoch ms, or epoch seconds. */
function parseLogTime(raw) {
	if (typeof raw === "number" && Number.isFinite(raw)) return raw < EPOCH_SECONDS_LIMIT ? raw * MS_PER_SECOND : raw;
	if (typeof raw !== "string" || raw === "") return void 0;
	const ms = Date.parse(raw.replace(",", "."));
	return Number.isNaN(ms) ? void 0 : ms;
}
/** An ISO-ish timestamp at the start of a plain line: `2026-10-16T10:00:00Z`, `2026-10-16 10:00:00.123`, with an optional offset. */
const PLAIN_TIME = /^(\d{4}-\d\d-\d\d[T ]\d\d:\d\d:\d\d(?:[.,]\d+)?(?:Z|[+-]\d\d:?\d\d)?)\s*/;
/** A level word, optionally bracketed or followed by a colon: `INFO`, `[warn]`, `ERROR:`. */
const PLAIN_LEVEL = /^\[?([A-Za-z]+|\d\d)\]?:?(?:\s+|$)/;
/** A bracketed source: `[api]`, `[db.pool]`. */
const PLAIN_SOURCE = /^\[([^\]\s]{1,64})\]:?\s*/;
function pick(obj, keys) {
	for (const key of keys) if (key in obj) return {
		key,
		value: obj[key]
	};
}
/** The default parser: JSON lines (common keys) and plain `TIME LEVEL [source] message` lines. */
function createLogParser(options = {}) {
	const levels = options.levels ?? LOG_LEVELS;
	const levelKeys = options.levelKeys ?? LOG_LEVEL_KEYS;
	const messageKeys = options.messageKeys ?? LOG_MESSAGE_KEYS;
	const timeKeys = options.timeKeys ?? LOG_TIME_KEYS;
	const sourceKeys = options.sourceKeys ?? LOG_SOURCE_KEYS;
	function parseJson(line, id) {
		let parsed;
		try {
			parsed = JSON.parse(line);
		} catch {
			return;
		}
		const value = toLogJson(parsed);
		if (!isJsonObject(value)) return void 0;
		const used = /* @__PURE__ */ new Set();
		const take = (keys) => {
			const hit = pick(value, keys);
			if (hit) used.add(hit.key);
			return hit?.value;
		};
		const levelRaw = take(levelKeys);
		const messageRaw = take(messageKeys);
		const timeRaw = take(timeKeys);
		const sourceRaw = take(sourceKeys);
		const fields = {};
		let hasFields = false;
		for (const [k, v] of Object.entries(value)) {
			if (used.has(k)) continue;
			fields[k] = v;
			hasFields = true;
		}
		const levelName = typeof levelRaw === "string" || typeof levelRaw === "number" ? String(levelRaw) : void 0;
		return createLogEntry(id, {
			time: parseLogTime(timeRaw),
			level: levelName,
			source: typeof sourceRaw === "string" ? sourceRaw : void 0,
			message: messageRaw === void 0 ? "" : formatLogJson(messageRaw),
			fields: hasFields ? fields : void 0,
			raw: line,
			json: true
		}, levels);
	}
	function parsePlain(line, id) {
		let rest = line;
		let time;
		const t = PLAIN_TIME.exec(rest);
		if (t) {
			time = parseLogTime(t[1]);
			rest = rest.slice(t[0].length);
		}
		let level;
		const l = PLAIN_LEVEL.exec(rest);
		if (l) {
			level = normalizeLogLevel(l[1], levels);
			if (level) rest = rest.slice(l[0].length);
		}
		let source;
		const s = PLAIN_SOURCE.exec(rest);
		if (s) {
			source = s[1];
			rest = rest.slice(s[0].length);
		}
		return createLogEntry(id, {
			time,
			level,
			source,
			message: rest,
			raw: line
		}, levels);
	}
	return { parse(line, id) {
		const trimmed = line.trimStart();
		if (trimmed.startsWith("{")) {
			const entry = parseJson(trimmed, id);
			if (entry) return entry;
		}
		return parsePlain(line, id);
	} };
}
/** The parser the viewer uses unless you pass your own. */
const defaultLogParser = createLogParser();
/** Parse a whole text blob (one entry per non-empty line), numbering from `firstId`. */
function parseLogText(text, parser = defaultLogParser, firstId = 0) {
	const out = [];
	let id = firstId;
	for (const line of text.split("\n")) {
		if (line.trim() === "") continue;
		out.push(parser.parse(line.replace(/\r$/, ""), id++));
	}
	return out;
}
/** A filter that hides nothing: every level shown and no text query. */
const EMPTY_LOG_FILTER = {
	hiddenLevels: [],
	text: ""
};
const REGEX_QUERY = /^\/(.+)\/([a-z]*)$/;
const REGEX_SPECIALS = /[.*+?^${}()|[\]\\]/g;
/**
* Compile a filter or search string. `/expr/flags` is a regex (a broken one returns `{ok:false}`);
* anything else is a substring, case-insensitive unless it holds an upper-case letter (smart case).
* The empty string compiles to `regex: undefined`, meaning "match everything".
*/
function compileLogQuery(query) {
	const q = query.trim();
	if (q === "") return {
		ok: true,
		regex: void 0
	};
	const m = REGEX_QUERY.exec(q);
	if (m) try {
		return {
			ok: true,
			regex: new RegExp(m[1], m[2].replace(/[gy]/g, ""))
		};
	} catch (error) {
		return {
			ok: false,
			error: error instanceof Error ? error.message : "Invalid regular expression"
		};
	}
	const smartCase = q !== q.toLowerCase() ? "" : "i";
	return {
		ok: true,
		regex: new RegExp(q.replace(REGEX_SPECIALS, "\\$&"), smartCase)
	};
}
/** Indexes of the entries a filter keeps, in order. A broken regex keeps everything the level filter keeps. */
function filterLogEntries(entries, filter) {
	const query = compileLogQuery(filter.text);
	const regex = query.ok ? query.regex : void 0;
	const hidden = filter.hiddenLevels.length > 0 ? new Set(filter.hiddenLevels) : void 0;
	const out = new Int32Array(entries.length);
	let n = 0;
	for (let i = 0; i < entries.length; i++) {
		const e = entries[i];
		if (hidden?.has(e.level)) continue;
		if (regex && !regex.test(e.text)) continue;
		out[n++] = i;
	}
	return out.slice(0, n);
}
/** Positions (into `visible`) of the visible entries the search query hits. */
function searchLogEntries(entries, visible, query) {
	const compiled = compileLogQuery(query);
	if (!compiled.ok || !compiled.regex) return /* @__PURE__ */ new Int32Array(0);
	const regex = compiled.regex;
	const out = new Int32Array(visible.length);
	let n = 0;
	for (let p = 0; p < visible.length; p++) if (regex.test(entries[visible[p]].text)) out[n++] = p;
	return out.slice(0, n);
}
/** `[start, end)` character ranges of every match of `query` in `text`, for highlighting. Zero-length matches are skipped. */
function logMatchRanges(text, query) {
	const compiled = compileLogQuery(query);
	if (!compiled.ok || !compiled.regex) return [];
	const global = new RegExp(compiled.regex.source, `${compiled.regex.flags}g`);
	const out = [];
	for (const m of text.matchAll(global)) {
		if (m[0].length === 0 || m.index === void 0) continue;
		out.push([m.index, m.index + m[0].length]);
	}
	return out;
}
/** Count entries per level (all entries, ignoring the filter), for the level toggles. */
function countLogLevels(entries) {
	const counts = /* @__PURE__ */ new Map();
	for (const e of entries) counts.set(e.level, (counts.get(e.level) ?? 0) + 1);
	return counts;
}
/** The next search hit position after (or before) `current`, wrapping around; -1 when there are no hits. */
function stepLogHit(hitCount, current, direction) {
	if (hitCount === 0) return -1;
	if (current < 0) return direction === 1 ? 0 : hitCount - 1;
	return (current + direction + hitCount) % hitCount;
}
/** Flatten an entry's fields into pretty, colourable lines (one per leaf or bracket). Empty when it has no fields. */
function logDetailLines(entry) {
	if (!entry.fields) return [];
	const out = [];
	const walk = (key, value, depth) => {
		if (Array.isArray(value)) {
			out.push({
				depth,
				key,
				kind: "array",
				text: "["
			});
			value.forEach((v, i) => walk(String(i), v, depth + 1));
			out.push({
				depth,
				kind: "close",
				text: "]"
			});
		} else if (typeof value === "object" && value !== null) {
			out.push({
				depth,
				key,
				kind: "object",
				text: "{"
			});
			for (const [k, v] of Object.entries(value)) walk(k, v, depth + 1);
			out.push({
				depth,
				kind: "close",
				text: "}"
			});
		} else if (value === null) out.push({
			depth,
			key,
			kind: "null",
			text: "null"
		});
		else if (typeof value === "string") out.push({
			depth,
			key,
			kind: "string",
			text: JSON.stringify(value)
		});
		else if (typeof value === "number") out.push({
			depth,
			key,
			kind: "number",
			text: String(value)
		});
		else out.push({
			depth,
			key,
			kind: "boolean",
			text: String(value)
		});
	};
	for (const [k, v] of Object.entries(entry.fields)) walk(k, v, 0);
	return out;
}
/** Build a layout; `linesOf(row)` returns the row's height in lines (≥ 1). Pass `undefined` for all-single-line rows. */
function createLogLineLayout(rows, linesOf) {
	if (!linesOf) return {
		rows,
		totalLines: rows,
		offsets: void 0
	};
	const offsets = new Int32Array(rows + 1);
	let uniform = true;
	for (let i = 0; i < rows; i++) {
		const h = Math.max(1, Math.floor(linesOf(i)));
		if (h !== 1) uniform = false;
		offsets[i + 1] = offsets[i] + h;
	}
	return uniform ? {
		rows,
		totalLines: rows,
		offsets: void 0
	} : {
		rows,
		totalLines: offsets[rows],
		offsets
	};
}
/** The row covering line slot `line`. */
function logRowAtLine(layout, line) {
	const { offsets, rows } = layout;
	if (rows === 0) return 0;
	if (!offsets) return Math.min(rows - 1, Math.max(0, line));
	let lo = 0;
	let hi = rows - 1;
	while (lo < hi) {
		const mid = lo + hi + 1 >> 1;
		if (offsets[mid] <= line) lo = mid;
		else hi = mid - 1;
	}
	return lo;
}
/** First line slot of `row`. */
function logLineOfRow(layout, row) {
	return layout.offsets ? layout.offsets[Math.min(row, layout.rows)] : row;
}
/** Height of `row` in lines. */
function logRowLines(layout, row) {
	return layout.offsets ? layout.offsets[row + 1] - layout.offsets[row] : 1;
}
/** Lines a message of `length` characters takes when wrapped at `columns` characters (monospace, break-anywhere). */
function logWrappedLines(message, columns) {
	if (columns <= 0) return 1;
	let lines = 0;
	for (const part of message.split("\n")) lines += Math.max(1, Math.ceil(part.length / columns));
	return lines;
}
const pad = (n, width = 2) => String(n).padStart(width, "0");
const MS_PER_MINUTE = 6e4;
const MS_PER_HOUR = 36e5;
/** `HH:MM:SS.mmm` (UTC, so a log reads the same everywhere) or `+M:SS.mmm` since `base`. */
function formatLogTime(time, mode, base = 0) {
	if (time === void 0) return "";
	if (mode === "relative") {
		const delta = time - base;
		const sign = delta < 0 ? "-" : "+";
		const d = Math.abs(delta);
		const h = Math.floor(d / MS_PER_HOUR);
		const m = Math.floor(d % MS_PER_HOUR / MS_PER_MINUTE);
		const s = Math.floor(d % MS_PER_MINUTE / MS_PER_SECOND);
		const ms = Math.floor(d % MS_PER_SECOND);
		return `${sign}${h > 0 ? `${h}:${pad(m)}` : String(m)}:${pad(s)}.${pad(ms, 3)}`;
	}
	const date = new Date(time);
	return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}.${pad(date.getUTCMilliseconds(), 3)}`;
}
/** Entries as plain text, one raw line each (export, copy). */
function logEntriesToText(entries, indexes) {
	if (!indexes) return entries.map((e) => e.raw).join("\n");
	return Array.from(indexes, (i) => entries[i].raw).join("\n");
}
/** How many items {@link createMemoryLogSource} keeps by default. */
const MEMORY_LOG_SOURCE_LIMIT = 1e5;
/** Creates an in-memory log source you push items into; it keeps the newest `limit` items and replays them to late subscribers. */
function createMemoryLogSource(initial = [], limit = MEMORY_LOG_SOURCE_LIMIT) {
	let buffer = initial.slice(-limit);
	const listeners = /* @__PURE__ */ new Set();
	return {
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		snapshot: () => buffer,
		push(...items) {
			if (items.length === 0) return;
			buffer = buffer.concat(items);
			if (buffer.length > limit) buffer = buffer.slice(buffer.length - limit);
			for (const l of listeners) l(items);
		},
		clear() {
			buffer = [];
		}
	};
}
/** A small deterministic PRNG (mulberry32), so generated logs are the same on every run. */
function createLogRandom(seed) {
	let a = seed >>> 0;
	return () => {
		a = a + 1831565813 >>> 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
const FAKE_ROUTES = [
	"/api/users",
	"/api/orders",
	"/api/orders/:id",
	"/api/search",
	"/api/auth/login",
	"/api/invoices",
	"/healthz",
	"/api/projects/:id/members"
];
const FAKE_METHODS = [
	"GET",
	"GET",
	"GET",
	"POST",
	"PUT",
	"DELETE"
];
const FAKE_SOURCES = [
	"api",
	"db.pool",
	"auth",
	"worker",
	"cache",
	"http"
];
const FAKE_USERS = [
	"u_8f2a",
	"u_19bc",
	"u_77d0",
	"u_c3e1",
	"u_0a9f"
];
/** A generator of realistic API-server lines: requests, slow queries, retries, auth failures, the odd panic. */
function createFakeLogGenerator(options = {}) {
	const rand = createLogRandom(options.seed ?? 7);
	let now = options.start ?? Date.UTC(2026, 9, 16, 10, 0, 0);
	const gap = options.gapMs ?? 40;
	const jsonRatio = options.jsonRatio ?? .35;
	const of = (list) => list[Math.floor(rand() * list.length)];
	let reqId = 1e3;
	return () => {
		now += Math.max(1, Math.round(rand() * gap * 2));
		const iso = new Date(now).toISOString();
		const roll = rand();
		const route = of(FAKE_ROUTES);
		const method = of(FAKE_METHODS);
		const ms = Math.round(rand() * rand() * 900) + 2;
		reqId++;
		let level = "info";
		let source = of(FAKE_SOURCES);
		let message;
		let fields = {};
		if (roll < .08) {
			level = "debug";
			message = `cache ${rand() < .7 ? "hit" : "miss"} key=sess:${of(FAKE_USERS)}`;
			source = "cache";
		} else if (roll < .12) {
			level = "trace";
			message = `enter handler ${method} ${route}`;
			source = "http";
		} else if (roll < .2) {
			level = "warn";
			message = `slow query took ${ms + 400}ms`;
			source = "db.pool";
			fields = {
				sql: "SELECT * FROM orders WHERE account_id = $1 ORDER BY created_at DESC",
				rows: Math.round(rand() * 5e3),
				pool: {
					active: 18,
					idle: 2,
					waiting: Math.round(rand() * 6)
				}
			};
		} else if (roll < .245) {
			level = "error";
			message = rand() < .5 ? `upstream payments timed out after 3 retries` : `invalid token for user ${of(FAKE_USERS)}`;
			source = rand() < .5 ? "worker" : "auth";
			fields = {
				request_id: `req_${reqId}`,
				attempt: 3,
				error: {
					code: "ETIMEDOUT",
					retryable: true
				}
			};
		} else if (roll < .248) {
			level = "fatal";
			message = "panic: runtime error: index out of range [3] with length 3";
			source = "worker";
			fields = {
				goroutine: Math.round(rand() * 400),
				stack: [
					"main.(*Queue).pop",
					"main.worker",
					"runtime.goexit"
				]
			};
		} else {
			const status = rand() < .93 ? 200 : rand() < .5 ? 404 : 500;
			if (status === 500) level = "error";
			message = `${method} ${route.replace(":id", String(Math.round(rand() * 9e3)))} ${status} ${ms}ms`;
			source = "http";
			fields = {
				request_id: `req_${reqId}`,
				user: of(FAKE_USERS),
				status,
				duration_ms: ms
			};
		}
		if (rand() < jsonRatio) return JSON.stringify({
			ts: iso,
			level,
			logger: source,
			msg: message,
			...fields
		});
		return `${iso} ${level.toUpperCase()} [${source}] ${message}`;
	};
}
/** `count` generated lines, for the 100k-line case. */
function generateFakeLogLines(count, options = {}) {
	const next = createFakeLogGenerator(options);
	return Array.from({ length: count }, () => next());
}
/** A live source that emits generated lines on a timer while anyone is subscribed. Timestamps track the wall clock. */
function createFakeLogSource(options = {}) {
	const intervalMs = options.intervalMs ?? 400;
	const burst = options.burst ?? 4;
	const rand = createLogRandom((options.seed ?? 7) + 1);
	const listeners = /* @__PURE__ */ new Set();
	let timer;
	let next;
	const tick = () => {
		next ??= createFakeLogGenerator({
			...options,
			start: options.start ?? Date.now(),
			gapMs: options.gapMs ?? intervalMs / burst
		});
		const n = 1 + Math.floor(rand() * burst);
		const batch = [];
		for (let i = 0; i < n; i++) batch.push(next());
		for (const l of listeners) l(batch);
	};
	return { subscribe(listener) {
		listeners.add(listener);
		if (!timer) timer = setInterval(tick, intervalMs);
		return () => {
			listeners.delete(listener);
			if (listeners.size === 0 && timer) {
				clearInterval(timer);
				timer = void 0;
			}
		};
	} };
}
//#endregion
export { EMPTY_LOG_FILTER, LOG_FALLBACK_LEVEL, LOG_LEVELS, LOG_LEVEL_KEYS, LOG_MESSAGE_KEYS, LOG_SOURCE_KEYS, LOG_TIME_KEYS, MEMORY_LOG_SOURCE_LIMIT, compileLogQuery, countLogLevels, createFakeLogGenerator, createFakeLogSource, createLogEntry, createLogLineLayout, createLogParser, createLogRandom, createMemoryLogSource, defaultLogParser, filterLogEntries, formatLogJson, formatLogTime, generateFakeLogLines, logDetailLines, logEntriesToText, logLineOfRow, logMatchRanges, logRowAtLine, logRowLines, logWrappedLines, normalizeLogLevel, parseLogText, parseLogTime, searchLogEntries, stepLogHit, toLogJson };
