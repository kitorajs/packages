//#region src/core/diff.ts
/**
* Myers' cost cap: past this many edits on one sub-problem the bisection gives up and reports the
* rest as delete + insert. Keeps a diff of two unrelated 100k-line files bounded (~D² work) instead
* of quadratic in the file size, at the price of a coarser (still correct) script for that region.
*/
const DIFF_MAX_EDIT_COST = 4096;
/** Our default `DiffAlgorithm`: Myers' O(ND) bisection (linear space), prefix/suffix trimmed per sub-problem. */
function createMyersDiff(options = {}) {
	const maxCost = options.maxCost ?? 4096;
	return {
		name: "myers",
		diff(a, b) {
			const out = [];
			myersRange(a, 0, a.length, b, 0, b.length, maxCost, out);
			return mergeChanges(out);
		}
	};
}
/** The shared default instance. */
const myersDiff = createMyersDiff();
function push(out, op, aStart, aEnd, bStart, bEnd) {
	if (aEnd > aStart || bEnd > bStart) out.push({
		op,
		aStart,
		aEnd,
		bStart,
		bEnd
	});
}
function myersRange(a, aLo, aHi, b, bLo, bHi, maxCost, out) {
	let pre = 0;
	while (aLo + pre < aHi && bLo + pre < bHi && a[aLo + pre] === b[bLo + pre]) pre++;
	push(out, "equal", aLo, aLo + pre, bLo, bLo + pre);
	aLo += pre;
	bLo += pre;
	let suf = 0;
	while (aHi - suf > aLo && bHi - suf > bLo && a[aHi - suf - 1] === b[bHi - suf - 1]) suf++;
	const sufA = aHi - suf;
	const sufB = bHi - suf;
	aHi = sufA;
	bHi = sufB;
	if (aLo === aHi) push(out, "insert", aLo, aLo, bLo, bHi);
	else if (bLo === bHi) push(out, "delete", aLo, aHi, bLo, bLo);
	else {
		const split = bisect(a, aLo, aHi, b, bLo, bHi, maxCost);
		if (split) {
			myersRange(a, aLo, aLo + split.x, b, bLo, bLo + split.y, maxCost, out);
			myersRange(a, aLo + split.x, aHi, b, bLo + split.y, bHi, maxCost, out);
		} else {
			push(out, "delete", aLo, aHi, bLo, bLo);
			push(out, "insert", aHi, aHi, bLo, bHi);
		}
	}
	push(out, "equal", sufA, sufA + suf, sufB, sufB + suf);
}
/** Myers' middle snake: the split point of an optimal path, or null when none is found within `maxCost`. */
function bisect(a, aLo, aHi, b, bLo, bHi, maxCost) {
	const n = aHi - aLo;
	const m = bHi - bLo;
	const maxD = Math.ceil((n + m) / 2);
	const offset = maxD;
	const length = 2 * maxD + 2;
	const v1 = new Int32Array(length).fill(-1);
	const v2 = new Int32Array(length).fill(-1);
	v1[offset + 1] = 0;
	v2[offset + 1] = 0;
	const delta = n - m;
	const front = delta % 2 !== 0;
	let k1start = 0;
	let k1end = 0;
	let k2start = 0;
	let k2end = 0;
	const limit = Math.min(maxD, maxCost);
	for (let d = 0; d < limit; d++) {
		for (let k1 = -d + k1start; k1 <= d - k1end; k1 += 2) {
			const k1o = offset + k1;
			let x1 = k1 === -d || k1 !== d && v1[k1o - 1] < v1[k1o + 1] ? v1[k1o + 1] : v1[k1o - 1] + 1;
			let y1 = x1 - k1;
			while (x1 < n && y1 < m && a[aLo + x1] === b[bLo + y1]) {
				x1++;
				y1++;
			}
			v1[k1o] = x1;
			if (x1 > n) k1end += 2;
			else if (y1 > m) k1start += 2;
			else if (front) {
				const k2o = offset + delta - k1;
				if (k2o >= 0 && k2o < length && v2[k2o] !== -1 && x1 >= n - v2[k2o]) return {
					x: x1,
					y: y1
				};
			}
		}
		for (let k2 = -d + k2start; k2 <= d - k2end; k2 += 2) {
			const k2o = offset + k2;
			let x2 = k2 === -d || k2 !== d && v2[k2o - 1] < v2[k2o + 1] ? v2[k2o + 1] : v2[k2o - 1] + 1;
			let y2 = x2 - k2;
			while (x2 < n && y2 < m && a[aHi - x2 - 1] === b[bHi - y2 - 1]) {
				x2++;
				y2++;
			}
			v2[k2o] = x2;
			if (x2 > n) k2end += 2;
			else if (y2 > m) k2start += 2;
			else if (!front) {
				const k1o = offset + delta - k2;
				if (k1o >= 0 && k1o < length && v1[k1o] !== -1) {
					const x1 = v1[k1o];
					const y1 = offset + x1 - k1o;
					if (x1 >= n - x2) return {
						x: x1,
						y: y1
					};
				}
			}
		}
	}
	return null;
}
/** Joins adjacent runs of the same op and orders a delete before its neighbouring insert. */
function mergeChanges(changes) {
	const out = [];
	for (const c of changes) {
		const last = out[out.length - 1];
		if (last && last.op === c.op && last.aEnd === c.aStart && last.bEnd === c.bStart) out[out.length - 1] = {
			...last,
			aEnd: c.aEnd,
			bEnd: c.bEnd
		};
		else out.push(c);
	}
	for (let i = 0; i + 1 < out.length; i++) {
		const x = out[i];
		const y = out[i + 1];
		if (x.op === "insert" && y.op === "delete") {
			out[i] = {
				op: "delete",
				aStart: y.aStart,
				aEnd: y.aEnd,
				bStart: x.bStart,
				bEnd: x.bStart
			};
			out[i + 1] = {
				op: "insert",
				aStart: y.aEnd,
				aEnd: y.aEnd,
				bStart: x.bStart,
				bEnd: x.bEnd
			};
		}
	}
	return out;
}
/** Maps equal strings to equal small integers, shared across both sides of one diff. */
function internSequences(a, b, key = (s) => s) {
	const ids = /* @__PURE__ */ new Map();
	const intern = (s) => {
		const k = key(s);
		let id = ids.get(k);
		if (id === void 0) {
			id = ids.size;
			ids.set(k, id);
		}
		return id;
	};
	return {
		a: a.map(intern),
		b: b.map(intern)
	};
}
/** Splits text into lines; a single trailing newline does not add an empty last line. */
function splitDiffLines(text) {
	if (text === "") return [];
	const lines = text.split(/\r?\n/);
	if (lines[lines.length - 1] === "") lines.pop();
	return lines;
}
const now = () => typeof performance === "undefined" ? Date.now() : performance.now();
/** Diffs two texts line by line. */
function diffLines(oldText, newText, options = {}) {
	const t0 = now();
	const oldLines = typeof oldText === "string" ? splitDiffLines(oldText) : oldText;
	const newLines = typeof newText === "string" ? splitDiffLines(newText) : newText;
	const ids = internSequences(oldLines, newLines, options.lineKey);
	const changes = (options.algorithm ?? myersDiff).diff(ids.a, ids.b);
	let added = 0;
	let removed = 0;
	let blocks = 0;
	let inBlock = false;
	for (const c of changes) if (c.op === "equal") inBlock = false;
	else {
		if (!inBlock) blocks++;
		inBlock = true;
		added += c.bEnd - c.bStart;
		removed += c.aEnd - c.aStart;
	}
	return {
		oldLines,
		newLines,
		changes,
		stats: {
			added,
			removed,
			blocks
		},
		ms: now() - t0
	};
}
/** Default tokenizer: runs of word characters, runs of whitespace, and single punctuation marks. */
const wordDiffTokenizer = {
	name: "words",
	tokenize: (text) => text.match(/[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu) ?? []
};
/** Lines longer than this skip the word diff (cost guard for minified files). */
const DIFF_WORDS_MAX_LINE = 2e3;
/** Below this similarity a pair is a rewrite, and highlighting scattered words would be noise. */
const DIFF_WORDS_MIN_SIMILARITY = .3;
function appendSegment(list, text, changed) {
	if (text === "") return;
	const last = list[list.length - 1];
	if (last && last.changed === changed) list[list.length - 1] = {
		text: last.text + text,
		changed
	};
	else list.push({
		text,
		changed
	});
}
/** Word-level diff of one old/new line pair. Falls back to "whole line changed" for rewrites and huge lines. */
function diffWords(oldText, newText, options = {}) {
	const whole = {
		old: oldText ? [{
			text: oldText,
			changed: true
		}] : [],
		new: newText ? [{
			text: newText,
			changed: true
		}] : [],
		similarity: 0
	};
	if (oldText.length > 2e3 || newText.length > 2e3) return whole;
	const tokenizer = options.tokenizer ?? wordDiffTokenizer;
	const a = tokenizer.tokenize(oldText);
	const b = tokenizer.tokenize(newText);
	const ids = internSequences(a, b);
	const changes = (options.algorithm ?? myersDiff).diff(ids.a, ids.b);
	const oldSegs = [];
	const newSegs = [];
	let same = 0;
	for (const c of changes) {
		const aText = a.slice(c.aStart, c.aEnd).join("");
		const bText = b.slice(c.bStart, c.bEnd).join("");
		if (c.op === "equal") {
			same += aText.length * 2;
			appendSegment(oldSegs, aText, false);
			appendSegment(newSegs, bText, false);
		} else {
			appendSegment(oldSegs, aText, true);
			appendSegment(newSegs, bText, true);
		}
	}
	const total = oldText.length + newText.length;
	const similarity = total === 0 ? 1 : same / total;
	if (similarity < .3) return {
		...whole,
		similarity
	};
	return {
		old: oldSegs,
		new: newSegs,
		similarity
	};
}
/** Default lines of context kept around each change. */
const DIFF_DEFAULT_CONTEXT = 3;
/** An unchanged run is collapsed only when it would hide at least this many lines (hiding 1 line saves nothing). */
const DIFF_MIN_GAP = 2;
function buildDiffRows(result, options) {
	const context = Math.max(0, options.context ?? 3);
	const expanded = options.expanded ?? /* @__PURE__ */ new Set();
	const isOpen = (id) => expanded === "all" || expanded.has(id);
	const { oldLines, newLines, changes } = result;
	const parts = [];
	let current = [];
	const flush = () => {
		if (current.length) parts.push({
			kind: "lines",
			lines: current
		});
		current = [];
	};
	const addEqual = (c, from, to) => {
		for (let i = from; i < to; i++) {
			const ai = c.aStart + i;
			const bi = c.bStart + i;
			current.push({
				type: "context",
				oldNo: ai + 1,
				newNo: bi + 1,
				text: newLines[bi],
				pair: null
			});
		}
	};
	const hasChanges = changes.some((c) => c.op !== "equal");
	for (let ci = 0; ci < changes.length; ci++) {
		const c = changes[ci];
		if (c.op === "equal") {
			const len = c.aEnd - c.aStart;
			const lead = ci === 0 ? 0 : context;
			const trail = ci === changes.length - 1 ? 0 : context;
			const hidden = len - lead - trail;
			const gapId = `g${c.aStart}`;
			if (!hasChanges || hidden < 2 || isOpen(gapId)) addEqual(c, 0, len);
			else {
				addEqual(c, 0, lead);
				flush();
				parts.push({
					kind: "gap",
					key: gapId,
					gapId,
					oldStart: c.aStart + lead + 1,
					newStart: c.bStart + lead + 1,
					count: hidden
				});
				addEqual(c, len - trail, len);
			}
			continue;
		}
		const dels = [];
		const adds = [];
		let cj = ci;
		for (; cj < changes.length && changes[cj].op !== "equal"; cj++) {
			const d = changes[cj];
			for (let i = d.aStart; i < d.aEnd; i++) dels.push({
				type: "del",
				oldNo: i + 1,
				newNo: null,
				text: oldLines[i],
				pair: null
			});
			for (let i = d.bStart; i < d.bEnd; i++) adds.push({
				type: "add",
				oldNo: null,
				newNo: i + 1,
				text: newLines[i],
				pair: null
			});
		}
		ci = cj - 1;
		const pairs = Math.min(dels.length, adds.length);
		for (let i = 0; i < pairs; i++) {
			const del = dels[i];
			const add = adds[i];
			dels[i] = {
				...del,
				pair: add.text
			};
			adds[i] = {
				...add,
				pair: del.text
			};
		}
		current.push(...dels, ...adds);
	}
	flush();
	const rows = [];
	for (const part of parts) {
		if (part.kind === "gap") {
			rows.push(part);
			continue;
		}
		const lines = part.lines;
		const firstOld = lines.find((l) => l.oldNo !== null)?.oldNo ?? 0;
		const firstNew = lines.find((l) => l.newNo !== null)?.newNo ?? 0;
		const oldCount = lines.filter((l) => l.oldNo !== null).length;
		const newCount = lines.filter((l) => l.newNo !== null).length;
		const oldStart = oldCount ? firstOld : Math.max(0, firstNew - 1);
		const newStart = newCount ? firstNew : Math.max(0, firstOld - 1);
		if (hasChanges) {
			const header = `@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`;
			rows.push({
				kind: "hunk",
				key: `h${oldStart}:${newStart}`,
				header,
				oldStart,
				oldCount,
				newStart,
				newCount
			});
		}
		if (options.mode === "unified") for (const line of lines) rows.push({
			kind: "line",
			key: `l${line.oldNo ?? ""}:${line.newNo ?? ""}`,
			line
		});
		else pushSplitPairs(rows, lines);
	}
	return rows;
}
/** Lays one segment out side by side: context on both sides; a block's deletes left, inserts right, paired top-down. */
function pushSplitPairs(rows, lines) {
	let i = 0;
	while (i < lines.length) {
		const line = lines[i];
		if (line.type === "context") {
			rows.push({
				kind: "pair",
				key: `p${line.oldNo}:${line.newNo}`,
				left: line,
				right: line
			});
			i++;
			continue;
		}
		const dels = [];
		const adds = [];
		while (i < lines.length && lines[i].type === "del") dels.push(lines[i++]);
		while (i < lines.length && lines[i].type === "add") adds.push(lines[i++]);
		const n = Math.max(dels.length, adds.length);
		for (let k = 0; k < n; k++) {
			const left = dels[k] ?? null;
			const right = adds[k] ?? null;
			rows.push({
				kind: "pair",
				key: `p${left?.oldNo ?? ""}:${right?.newNo ?? ""}`,
				left,
				right
			});
		}
	}
}
/** Every gap id in a diff (for "expand all" bookkeeping). */
function diffGapIds(rows) {
	return rows.flatMap((r) => r.kind === "gap" ? [r.gapId] : []);
}
/** Renders a classic unified-diff patch text (for copy / download). */
function formatUnifiedPatch(result, options = {}) {
	const rows = buildDiffRows(result, {
		mode: "unified",
		context: options.context
	});
	const out = [`--- ${options.oldName ?? "a"}`, `+++ ${options.newName ?? "b"}`];
	for (const row of rows) if (row.kind === "hunk") out.push(row.header);
	else if (row.kind === "line") out.push(`${row.line.type === "add" ? "+" : row.line.type === "del" ? "-" : " "}${row.line.text}`);
	return `${out.join("\n")}\n`;
}
//#endregion
export { DIFF_DEFAULT_CONTEXT, DIFF_MAX_EDIT_COST, DIFF_MIN_GAP, DIFF_WORDS_MAX_LINE, DIFF_WORDS_MIN_SIMILARITY, buildDiffRows, createMyersDiff, diffGapIds, diffLines, diffWords, formatUnifiedPatch, internSequences, myersDiff, splitDiffLines, wordDiffTokenizer };
