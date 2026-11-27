"use client";
import { exportSvg } from "../core/export.js";
import { parseBoard, serializeBoard } from "../core/serialize.js";
import { browserBoardFiles } from "../dom/files.js";
import { useWhiteboard } from "./context.js";
import { useMemo } from "react";
//#region src/react/actions.ts
/** PNG exports render at 2× so they stay sharp on retina screens. */
const PNG_SCALE = 2;
/** Downloaded PNGs get a white page: a transparent board image reads as black in most viewers. */
const PNG_BACKGROUND = "#ffffff";
/**
* The file actions for `store`. `describe` swaps how shapes become SVG in exports (pair it with the
* canvas renderers); `files` swaps where files go and come from (default: the browser).
*/
function boardActions(store, measurer, describe, files = browserBoardFiles) {
	const svgOf = (o = {}) => {
		const sel = store.getState().selection;
		return exportSvg(store.doc(), {
			measurer,
			...describe ? { describe } : {},
			...o.background ? { background: o.background } : {},
			...o.selectionOnly && sel.size > 0 ? { ids: sel } : {}
		});
	};
	const loadJson = (json) => {
		const parsed = parseBoard(json);
		if (!parsed.ok) return parsed.error;
		store.setDoc(parsed.doc, {
			record: true,
			camera: parsed.camera
		});
		store.select([]);
		return null;
	};
	return {
		toSvg: svgOf,
		toPng: (o = {}) => files.rasterize(svgOf(o), {
			scale: o.scale ?? PNG_SCALE,
			...o.background ? { background: o.background } : {}
		}),
		downloadSvg: (filename = "board.svg") => files.save(new Blob([svgOf()], { type: "image/svg+xml" }), filename),
		downloadPng: async (filename = "board.png") => files.save(await files.rasterize(svgOf({ background: PNG_BACKGROUND }), { scale: PNG_SCALE }), filename),
		toJson: () => serializeBoard(store.doc(), store.getState().camera),
		loadJson,
		downloadJson: (filename = "board.json") => files.save(new Blob([serializeBoard(store.doc(), store.getState().camera)], { type: "application/json" }), filename),
		async openJson() {
			const file = await files.pick("application/json,.json");
			return file ? loadJson(await file.text()) : null;
		},
		save: (storage, key) => storage.save(key, serializeBoard(store.doc(), store.getState().camera)),
		async load(storage, key) {
			const json = await storage.load(key);
			return json === null ? "empty" : loadJson(json);
		}
	};
}
/** File actions for the board in context, through the root's `files` adapter unless one is given here. */
function useBoardActions(describe, files) {
	const { store, measurer, files: rootFiles } = useWhiteboard();
	const io = files ?? rootFiles;
	return useMemo(() => boardActions(store, measurer, describe, io), [
		store,
		measurer,
		describe,
		io
	]);
}
//#endregion
export { boardActions, useBoardActions };
