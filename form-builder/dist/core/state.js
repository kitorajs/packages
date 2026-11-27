import { isContainer } from "./types.js";
import { duplicateItem, fieldNames, findItem, insertItem, moveItem, removeItem, renameField, uniqueName, uniqueStepId, updateItem, wrapInStep } from "./tree.js";
import { entryFor, newFieldNode } from "./catalog.js";
import { commit, createHistory, redo, reset, undo } from "./history.js";
//#region src/core/state.ts
/** Edit the canvas, or try the form as a user would. */
const BUILDER_MODES = ["edit", "preview"];
/** The state for a fresh builder on `doc`: no history, nothing selected, edit mode. */
function initialState(doc) {
	return {
		history: createHistory(doc),
		selectedId: null,
		mode: "edit"
	};
}
/** The new item a palette entry makes, named / numbered uniquely in `doc`. */
function itemFromEntry(doc, entry, newId) {
	if (entry.type === "$section") return {
		id: newId(),
		kind: "section",
		node: {
			kind: "section",
			title: "Section",
			cols: 1
		},
		children: []
	};
	if (entry.type === "$step") {
		const n = doc.items.filter((i) => i.kind === "step").length + 1;
		return {
			id: newId(),
			kind: "step",
			node: {
				kind: "step",
				id: uniqueStepId(doc, `step${n}`),
				label: `Step ${n}`
			},
			children: []
		};
	}
	return {
		id: newId(),
		kind: "field",
		node: newFieldNode(entry, uniqueName(fieldNames(doc), entry.label))
	};
}
/** Ordered ids of every item (depth first), for keyboard selection. */
function flatIds(items) {
	return items.flatMap((i) => [i.id, ...isContainer(i) ? flatIds(i.children) : []]);
}
/** The builder's reducer: applies `action` to `state`, recording document changes in the history. Framework-free; React wraps it in `useReducer`. */
function builderReducer(config, state, action) {
	const doc = state.history.present;
	const set = (next, selectedId = state.selectedId, mergeKey) => ({
		...state,
		history: commit(state.history, next, mergeKey),
		selectedId
	});
	switch (action.type) {
		case "add": {
			const item = itemFromEntry(doc, entryFor(config.palette, action.entryType), config.newId);
			if (item.kind === "step" && action.containerId === "root" && doc.items.length > 0 && !doc.items.some((i) => i.kind === "step")) return set(wrapInStep(doc, item), item.id);
			const next = insertItem(doc, item, action.containerId, action.index);
			return next === doc ? state : set(next, item.id);
		}
		case "move": return set(moveItem(doc, action.id, action.containerId, action.index), action.id);
		case "remove": {
			if (!findItem(doc, action.id)) return state;
			const at = flatIds(doc.items).indexOf(action.id);
			const next = removeItem(doc, action.id);
			const left = flatIds(next.items);
			const neighbour = left.length === 0 ? null : left[Math.min(at, left.length - 1)] ?? null;
			return set(next, state.selectedId === action.id ? neighbour : state.selectedId);
		}
		case "rename": return set(renameField(doc, action.id, action.name), state.selectedId, `rename:${action.id}`);
		case "duplicate": {
			const { doc: next, copyId } = duplicateItem(doc, action.id, config.newId);
			return set(next, copyId);
		}
		case "editField": return set(updateItem(doc, action.id, (i) => i.kind === "field" ? {
			...i,
			node: action.edit(i.node)
		} : i), state.selectedId, action.mergeKey);
		case "editContainer": return set(updateItem(doc, action.id, (i) => isContainer(i) ? action.edit(i) : i), state.selectedId, action.mergeKey);
		case "select": return {
			...state,
			selectedId: action.id
		};
		case "selectSibling": {
			const ids = flatIds(doc.items);
			if (ids.length === 0) return state;
			const at = state.selectedId === null ? -1 : ids.indexOf(state.selectedId);
			const nextAt = at === -1 ? action.delta === 1 ? 0 : ids.length - 1 : Math.max(0, Math.min(ids.length - 1, at + action.delta));
			return {
				...state,
				selectedId: ids[nextAt]
			};
		}
		case "mode": return {
			...state,
			mode: action.mode
		};
		case "replace": return {
			...state,
			history: reset(state.history, action.doc),
			selectedId: null
		};
		case "undo": return withLiveSelection({
			...state,
			history: undo(state.history)
		});
		case "redo": return withLiveSelection({
			...state,
			history: redo(state.history)
		});
	}
}
/** Drop a selection that undo / redo removed from the document. */
function withLiveSelection(state) {
	if (state.selectedId === null || findItem(state.history.present, state.selectedId)) return state;
	return {
		...state,
		selectedId: null
	};
}
//#endregion
export { BUILDER_MODES, builderReducer, initialState, itemFromEntry };
