"use client";
import { createRowIdFactory, duplicateKeyIds, insertRows, isEmptyRow, moveRow, pairsEqual, parseEnv, reconcileRows, removeRow, toPairs, toRows, updateRow } from "../core/key-value.js";
import { useCallback, useMemo, useRef, useState } from "react";
//#region src/react/key-value.ts
/** See the file header. */
function useKeyValueEditor(options) {
	const { value, defaultValue, onValueChange, emptyValue, createId, caseSensitive, trimEmpty, isEmpty, keepOneRow = false } = options;
	const fallbackId = useRef(null);
	fallbackId.current ??= createRowIdFactory();
	const nextIdRef = useRef(fallbackId.current);
	nextIdRef.current = createId ?? fallbackId.current;
	const nextId = useCallback(() => nextIdRef.current(), []);
	const rules = useMemo(() => ({
		caseSensitive,
		trimEmpty,
		isEmpty
	}), [
		caseSensitive,
		trimEmpty,
		isEmpty
	]);
	const withBlank = useCallback((rows) => keepOneRow && rows.length === 0 ? [{
		id: nextId(),
		key: "",
		value: emptyValue
	}] : rows, [
		keepOneRow,
		nextId,
		emptyValue
	]);
	const [rows, setRowsState] = useState(() => withBlank(toRows(value ?? defaultValue ?? [], nextId)));
	/** The pairs last reported to (or received from) the app: the reference for "did the outside change?". */
	const reported = useRef(toPairs(rows, rules));
	let current = rows;
	if (value !== void 0 && !pairsEqual(value, reported.current)) {
		current = withBlank(reconcileRows(rows, value, nextId));
		reported.current = value;
		setRowsState(current);
	}
	const latest = useRef({
		rows: current,
		onValueChange,
		rules
	});
	latest.current = {
		rows: current,
		onValueChange,
		rules
	};
	const commit = useCallback((next) => {
		const { onValueChange: emit, rules: r } = latest.current;
		const shown = withBlank([...next]);
		latest.current = {
			...latest.current,
			rows: shown
		};
		setRowsState(shown);
		const pairs = toPairs(shown, r);
		if (pairsEqual(pairs, reported.current)) return;
		reported.current = pairs;
		emit?.(pairs);
	}, [withBlank]);
	const add = useCallback((pair = {}, index) => {
		const id = nextId();
		commit(insertRows(latest.current.rows, [{
			id,
			key: pair.key ?? "",
			value: pair.value ?? emptyValue
		}], index));
		return id;
	}, [
		commit,
		nextId,
		emptyValue
	]);
	const remove = useCallback((id) => commit(removeRow(latest.current.rows, id)), [commit]);
	const update = useCallback((id, patch) => commit(updateRow(latest.current.rows, id, patch)), [commit]);
	const move = useCallback((from, to) => commit(moveRow(latest.current.rows, from, to)), [commit]);
	const setRows = useCallback((next) => commit(next), [commit]);
	const replace = useCallback((pairs) => commit(toRows(pairs, nextId)), [commit, nextId]);
	const insert = useCallback((pairs, index) => {
		const added = toRows(pairs, nextId);
		commit(insertRows(latest.current.rows, added, index));
		return added.map((r) => r.id);
	}, [commit, nextId]);
	const duplicates = useMemo(() => duplicateKeyIds(current, { caseSensitive }), [current, caseSensitive]);
	const isDuplicate = useCallback((id) => duplicates.has(id), [duplicates]);
	const pairs = useMemo(() => toPairs(current, rules), [current, rules]);
	return {
		rows: current,
		pairs,
		duplicates,
		isDuplicate,
		add,
		remove,
		update,
		move,
		setRows,
		replace,
		insert
	};
}
/**
* Splits pasted `.env` text into rows at `rowId`'s place: the first pair fills
* that row when it is empty (otherwise it is inserted after it) and the rest
* follow. Returns the ids of the rows it wrote, or an empty list when the text
* holds no pairs (the paste then lands in the input as typed text).
*/
function pasteEnvAt(editor, rowId, text) {
	const pairs = parseEnv(text);
	if (pairs.length === 0) return [];
	const index = editor.rows.findIndex((r) => r.id === rowId);
	const row = editor.rows[index];
	if (row === void 0) return editor.insert(pairs);
	if (isEmptyRow(row)) {
		const [first, ...rest] = pairs;
		if (first === void 0) return [];
		editor.update(rowId, first);
		return [rowId, ...editor.insert(rest, index + 1)];
	}
	return editor.insert(pairs, index + 1);
}
//#endregion
export { pasteEnvAt, useKeyValueEditor };
