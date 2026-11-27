"use client";
import { autoMap, coerceRows, issueIndex, mapRows, mappingIssues, parseCsv, validateRows } from "../core/import.js";
import { useCallback, useMemo, useState } from "react";
//#region src/react/use-import.ts
/** The import wizard's steps, in order. */
const IMPORT_STEPS = [
	"upload",
	"map",
	"review",
	"done"
];
/** Drives an import of rows into `fields`. `finish` returns the typed records and the rows skipped for issues. */
function useImportWizard(fields, adapters = {}) {
	const parse = adapters.parse ?? parseCsv;
	const mapColumns = adapters.mapColumns ?? autoMap;
	const [step, setStep] = useState("upload");
	const [fileName, setFileName] = useState(null);
	const [table, setTable] = useState(null);
	const [mapping, setMapping] = useState([]);
	const [autoMapped, setAutoMapped] = useState([]);
	const [rows, setRows] = useState([]);
	const [removed, setRemoved] = useState(0);
	const [result, setResult] = useState(null);
	const issues = useMemo(() => step === "review" || step === "done" ? validateRows(rows, fields) : [], [
		rows,
		fields,
		step
	]);
	const issueAt = useMemo(() => issueIndex(issues), [issues]);
	return {
		step,
		fileName,
		table,
		mapping,
		autoMapped,
		mappingProblems: useMemo(() => table ? mappingIssues(mapping, fields) : [], [
			table,
			mapping,
			fields
		]),
		rows,
		issues,
		issueAt,
		result,
		load: useCallback((text, name) => {
			const parsed = parse(text);
			const auto = mapColumns(parsed.headers, fields);
			setTable(parsed);
			setFileName(name ?? null);
			setMapping(auto);
			setAutoMapped(auto);
			setResult(null);
			setRemoved(0);
			setStep("map");
		}, [
			fields,
			parse,
			mapColumns
		]),
		finish: useCallback(() => {
			const current = validateRows(rows, fields);
			const { records, skipped } = coerceRows(rows, fields, current);
			const outcome = {
				records,
				skipped: skipped.flatMap((i) => rows[i] ? [rows[i]] : []),
				removed
			};
			setResult(outcome);
			setStep("done");
			return outcome;
		}, [
			rows,
			fields,
			removed
		]),
		setColumn: useCallback((column, fieldId) => setMapping((m) => m.map((id, i) => i === column ? fieldId : id === fieldId && fieldId !== null ? null : id)), []),
		review: useCallback(() => {
			if (!table) return;
			setRows(mapRows(table.rows, mapping));
			setRemoved(0);
			setStep("review");
		}, [table, mapping]),
		editCell: useCallback((row, fieldId, value) => setRows((list) => list.map((r, i) => i === row ? {
			...r,
			values: {
				...r.values,
				[fieldId]: value
			}
		} : r)), []),
		removeRow: useCallback((row) => {
			setRows((list) => list.filter((_, i) => i !== row));
			setRemoved((n) => n + 1);
		}, []),
		back: useCallback(() => setStep((s) => s === "review" ? "map" : s === "map" ? "upload" : s === "done" ? "review" : s), []),
		reset: useCallback(() => {
			setStep("upload");
			setTable(null);
			setFileName(null);
			setMapping([]);
			setRows([]);
			setResult(null);
		}, [])
	};
}
//#endregion
export { IMPORT_STEPS, useImportWizard };
