"use client";
import { allFields } from "../core/tree.js";
import { PALETTE_GROUPS } from "../core/catalog.js";
import { clickPlacement } from "../core/dnd.js";
import { useBuilder } from "./context.js";
import { useCallback, useMemo, useState } from "react";
//#region src/react/hooks.ts
/** Click-to-add: adds a palette entry where `clickPlacement` puts it (after or into the selection). */
function useAddEntry() {
	const { doc, state, dispatch, palette } = useBuilder();
	return useCallback((entryType) => {
		const at = clickPlacement(doc, palette, state.selectedId, entryType);
		if (at) dispatch({
			type: "add",
			entryType,
			containerId: at.containerId,
			index: at.index
		});
	}, [
		doc,
		state.selectedId,
		dispatch,
		palette
	]);
}
/** The palette's filter state: the query, its setter, and the groups that still have entries. */
function usePaletteSearch() {
	const { palette } = useBuilder();
	const [query, setQuery] = useState("");
	const groups = useMemo(() => {
		const q = query.trim().toLowerCase();
		const shown = q ? palette.filter((e) => e.label.toLowerCase().includes(q) || e.type.toLowerCase().includes(q)) : palette;
		return PALETTE_GROUPS.map((group) => ({
			group,
			entries: shown.filter((e) => e.group === group)
		})).filter((g) => g.entries.length > 0);
	}, [palette, query]);
	return {
		query,
		setQuery,
		groups,
		empty: groups.length === 0
	};
}
/** The toolbar's numbers: field and problem counts, undo / redo availability. */
function useBuilderStatus() {
	const { doc, problems, canUndo, canRedo } = useBuilder();
	return {
		fieldCount: allFields(doc).length,
		problemCount: problems.length,
		canUndo,
		canRedo
	};
}
/**
* Save and load the builder's document through a `BuilderStorage` adapter,
* encoded with the builder's codec. Load goes through the codec's check and is
* one undo step. Pass the builder from `useFormBuilder` (or `useBuilder()`
* inside a provider).
*/
function useBuilderStorage(storage, builder) {
	const [status, setStatus] = useState({ state: "idle" });
	const { codec, doc, dispatch, importOptions, newId } = builder;
	return {
		save: useCallback(async () => {
			setStatus({
				state: "busy",
				op: "save"
			});
			try {
				await storage.save(codec.encode(doc).text);
				setStatus({
					state: "done",
					op: "save",
					at: /* @__PURE__ */ new Date()
				});
			} catch (e) {
				setStatus({
					state: "error",
					message: e instanceof Error ? e.message : String(e)
				});
			}
		}, [
			storage,
			codec,
			doc
		]),
		load: useCallback(async () => {
			setStatus({
				state: "busy",
				op: "load"
			});
			try {
				const text = await storage.load();
				if (text === null) return setStatus({ state: "empty" });
				const result = codec.decode(text, importOptions, newId);
				if (!result.ok) return setStatus({
					state: "error",
					message: result.error
				});
				dispatch({
					type: "replace",
					doc: result.doc
				});
				setStatus({
					state: "done",
					op: "load",
					at: /* @__PURE__ */ new Date()
				});
			} catch (e) {
				setStatus({
					state: "error",
					message: e instanceof Error ? e.message : String(e)
				});
			}
		}, [
			storage,
			codec,
			importOptions,
			newId,
			dispatch
		]),
		status
	};
}
//#endregion
export { useAddEntry, useBuilderStatus, useBuilderStorage, usePaletteSearch };
