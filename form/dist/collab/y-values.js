import { UNSAFE_PATH_SEGMENTS, deepEqual, isSafePath } from "../core/path.js";
import * as Y from "yjs";
//#region src/collab/y-values.ts
/** Wildcard segment in a {@link TextOption} pattern. */
const ANY_SEGMENT = "*";
/** Build a {@link TextPolicy} from the `text` option (no option = no string is text). */
function textPolicy(option) {
	if (!option) return () => false;
	if (typeof option === "function") return option;
	const patterns = option.map((p) => p.split("."));
	return (path) => {
		const segs = path.split(".");
		return patterns.some((pat) => pat.length === segs.length && pat.every((s, i) => s === "*" || s === segs[i]));
	};
}
const join = (prefix, key) => prefix ? `${prefix}.${key}` : String(key);
/** A plain object literal (not an array, Date, File, Map or class instance). */
function isPlainObject(x) {
	if (typeof x !== "object" || x === null || Array.isArray(x)) return false;
	const proto = Object.getPrototypeOf(x);
	return proto === Object.prototype || proto === null;
}
/** Can Yjs carry this value as an atomic register? */
const isAtom = (v) => v === null || typeof v === "string" || typeof v === "boolean" || typeof v === "number" && Number.isFinite(v);
/** Convert a value to a fresh shared slot, or `undefined` when it cannot be shared (reported in `ctx.local`). */
function toY(value, path, ctx) {
	if (ctx.exclude(path)) {
		ctx.local.add(path);
		return;
	}
	if (typeof value === "string" && ctx.text(path)) return new Y.Text(value);
	if (isAtom(value)) return value;
	if (Array.isArray(value)) {
		const arr = new Y.Array();
		const items = [];
		value.forEach((v, i) => {
			items.push(toY(v, join(path, i), ctx) ?? null);
		});
		arr.push(items);
		return arr;
	}
	if (isPlainObject(value)) {
		const map = new Y.Map();
		for (const [k, v] of Object.entries(value)) {
			if (UNSAFE_PATH_SEGMENTS.has(k)) continue;
			const slot = toY(v, join(path, k), ctx);
			if (slot !== void 0) map.set(k, slot);
		}
		return map;
	}
	ctx.local.add(path);
}
/** Length of the common prefix of two strings, never splitting a surrogate pair. */
function commonPrefix(a, b) {
	const max = Math.min(a.length, b.length);
	let i = 0;
	while (i < max && a.charCodeAt(i) === b.charCodeAt(i)) i++;
	if (i > 0 && i < max && isHighSurrogate(a.charCodeAt(i - 1))) i--;
	return i;
}
/** Length of the common suffix of two strings beyond `prefix`, never splitting a surrogate pair. */
function commonSuffix(a, b, prefix) {
	const max = Math.min(a.length, b.length) - prefix;
	let i = 0;
	while (i < max && a.charCodeAt(a.length - 1 - i) === b.charCodeAt(b.length - 1 - i)) i++;
	if (i > 0 && i < max && isLowSurrogate(a.charCodeAt(a.length - i))) i--;
	return i;
}
const isHighSurrogate = (c) => c >= 55296 && c <= 56319;
const isLowSurrogate = (c) => c >= 56320 && c <= 57343;
/** Rewrite a Y.Text to `next` with one delete + one insert at the changed span (the minimal edit for a typed burst). */
function syncText(text, next) {
	const cur = text.toString();
	if (cur === next) return;
	const start = commonPrefix(cur, next);
	const end = commonSuffix(cur, next, start);
	const removed = cur.length - start - end;
	if (removed > 0) text.delete(start, removed);
	const inserted = next.slice(start, next.length - end);
	if (inserted) text.insert(start, inserted);
}
/** Plain JSON of a slot (Y.Text → string), for comparing what the doc holds with a local value. */
function slotJSON(slot) {
	if (slot instanceof Y.Text) return slot.toString();
	if (slot instanceof Y.Array) return slot.toArray().map(slotJSON);
	if (slot instanceof Y.Map) return readMap(slot);
	return slot;
}
/**
* Write `next` into the slot that currently holds `cur`. Same-kind slots are
* diffed in place (text, array, map); otherwise `replace` swaps in a fresh slot.
* An unchanged atom writes nothing (no empty Yjs update, nothing to undo).
*/
function syncSlot(cur, next, path, ctx, replace) {
	if (ctx.exclude(path)) {
		ctx.local.add(path);
		return;
	}
	if (typeof next === "string" && cur instanceof Y.Text) return syncText(cur, next);
	if (Array.isArray(next) && cur instanceof Y.Array) return syncArray(cur, next, path, ctx);
	if (isPlainObject(next) && cur instanceof Y.Map) return syncMap(cur, next, path, ctx);
	if (isAtom(next) && !(typeof next === "string" && ctx.text(path)) && cur === next) return;
	const slot = toY(next, path, ctx);
	if (slot !== void 0) replace(slot);
}
/**
* Diff an array: the unchanged head and tail stay; a middle of equal length is
* synced element by element (an edit inside one row merges with an edit in
* another); otherwise the middle is deleted and the new items inserted.
*/
function syncArray(arr, next, path, ctx) {
	const cur = arr.toArray();
	const curJSON = cur.map(slotJSON);
	const max = Math.min(cur.length, next.length);
	let head = 0;
	while (head < max && deepEqual(curJSON[head], next[head])) head++;
	let tail = 0;
	while (tail < max - head && deepEqual(curJSON[cur.length - 1 - tail], next[next.length - 1 - tail])) tail++;
	const curMid = cur.length - head - tail;
	const nextMid = next.length - head - tail;
	if (curMid === nextMid) {
		for (let i = head; i < head + curMid; i++) syncSlot(cur[i], next[i], join(path, i), ctx, (slot) => {
			arr.delete(i, 1);
			arr.insert(i, [slot]);
		});
		return;
	}
	if (curMid > 0) arr.delete(head, curMid);
	const items = next.slice(head, head + nextMid).map((v, i) => toY(v, join(path, head + i), ctx) ?? null);
	if (items.length > 0) arr.insert(head, items);
}
/** Diff a map key by key: removed keys are deleted, changed keys synced in place. */
function syncMap(map, next, path, ctx) {
	for (const k of Array.from(map.keys())) if (next[k] === void 0 || !Object.hasOwn(next, k)) map.delete(k);
	for (const [k, v] of Object.entries(next)) {
		if (UNSAFE_PATH_SEGMENTS.has(k)) continue;
		syncSlot(map.get(k), v, join(path, k), ctx, (slot) => map.set(k, slot));
	}
}
/**
* Read a Y.Map as a plain object. Walks the types itself instead of `toJSON()`
* because the doc is written by OTHER people: a key such as `__proto__` from a
* peer must not reach the store as a prototype write.
*/
function readMap(map) {
	const out = {};
	for (const [k, v] of map.entries()) {
		if (UNSAFE_PATH_SEGMENTS.has(k) || !isSafePath(k)) continue;
		out[k] = slotJSON(v);
	}
	return out;
}
/**
* Report into `ctx.local` every path of `value` that cannot enter the doc
* (excluded, or not representable) without writing anything. A client that
* has only ever PULLED still has to keep its own sensitive values.
*/
function collectLocal(value, path, ctx) {
	if (path !== "" && ctx.exclude(path)) {
		ctx.local.add(path);
		return;
	}
	if (isAtom(value)) return;
	if (Array.isArray(value)) return value.forEach((v, i) => collectLocal(v, join(path, i), ctx));
	if (isPlainObject(value)) {
		for (const [k, v] of Object.entries(value)) if (!UNSAFE_PATH_SEGMENTS.has(k)) collectLocal(v, join(path, k), ctx);
		return;
	}
	if (path !== "") ctx.local.add(path);
}
//#endregion
export { ANY_SEGMENT, collectLocal, isPlainObject, readMap, slotJSON, syncArray, syncMap, syncSlot, syncText, textPolicy, toY };
