//#region src/core/state.ts
/** Default expanded width, px (between Linear's 220 and ClickUp's 280). */
const DEFAULT_WIDTH_PX = 260;
/** Narrowest expanded width a drag may leave, px. */
const MIN_WIDTH_PX = 200;
/** Widest expanded width, px. */
const MAX_WIDTH_PX = 480;
/** Icon rail width, px (Slack's and VS Code's rails are 48–72). */
const RAIL_WIDTH_PX = 56;
/** Mini rail with tiny labels under the icons, px (Material's navigation rail, S3). */
const RAIL_LABELS_WIDTH_PX = 72;
/** Recents kept (S33). */
const RECENTS_MAX = 8;
/** The state a fresh sidebar starts from: expanded at the default width, nothing open, hidden or recent. */
const INITIAL_SIDEBAR_STATE = {
	collapsed: false,
	mobileOpen: false,
	width: 260,
	expanded: [],
	collapsedSections: [],
	showAll: [],
	hiddenSections: [],
	panel: null,
	recents: []
};
/** `list` with `id` present or absent; the same array when nothing changes (so selectors bail out). */
function setMember(list, id, present) {
	if (list.includes(id) === present) return list;
	return present ? [...list, id] : list.filter((x) => x !== id);
}
/** `id` moved to the front of `list`, capped at `max` (S33). */
function pushRecent(list, id, max = 8) {
	if (list[0] === id) return list;
	return [id, ...list.filter((x) => x !== id)].slice(0, max);
}
/** Clamps a width to the expanded limits. */
function clampWidth(width, min = 200, max = 480) {
	return Math.round(Math.max(min, Math.min(max, width)));
}
/** The pure transition; unchanged state comes back as the same object. */
function reduceSidebar(state, action) {
	switch (action.type) {
		case "toggle": return {
			...state,
			collapsed: !state.collapsed
		};
		case "set-collapsed": return state.collapsed === action.collapsed ? state : {
			...state,
			collapsed: action.collapsed
		};
		case "set-mobile-open": return state.mobileOpen === action.open ? state : {
			...state,
			mobileOpen: action.open
		};
		case "set-width": {
			const width = clampWidth(action.width);
			return width === state.width ? state : {
				...state,
				width
			};
		}
		case "toggle-node": {
			const open = action.open ?? !state.expanded.includes(action.id);
			const expanded = setMember(state.expanded, action.id, open);
			return expanded === state.expanded ? state : {
				...state,
				expanded
			};
		}
		case "expand-many": {
			const add = action.ids.filter((id) => !state.expanded.includes(id));
			return add.length === 0 ? state : {
				...state,
				expanded: [...state.expanded, ...add]
			};
		}
		case "collapse-all": return state.expanded.length === 0 ? state : {
			...state,
			expanded: []
		};
		case "toggle-section": {
			const open = action.open ?? state.collapsedSections.includes(action.id);
			const collapsedSections = setMember(state.collapsedSections, action.id, !open);
			return collapsedSections === state.collapsedSections ? state : {
				...state,
				collapsedSections
			};
		}
		case "toggle-show-all": return {
			...state,
			showAll: setMember(state.showAll, action.id, !state.showAll.includes(action.id))
		};
		case "set-section-hidden": {
			const hiddenSections = setMember(state.hiddenSections, action.id, action.hidden);
			return hiddenSections === state.hiddenSections ? state : {
				...state,
				hiddenSections
			};
		}
		case "set-panel": return state.panel === action.panel ? state : {
			...state,
			panel: action.panel
		};
		case "visit": {
			const recents = pushRecent(state.recents, action.id);
			return recents === state.recents ? state : {
				...state,
				recents
			};
		}
		case "replace": return action.state;
	}
}
/** A store starting at `initial`; `onChange` sees every new state (persistence hooks in here). */
function createSidebarStore(initial = INITIAL_SIDEBAR_STATE, onChange) {
	let state = initial;
	const listeners = /* @__PURE__ */ new Set();
	return {
		getState: () => state,
		dispatch(action) {
			const next = reduceSidebar(state, action);
			if (next === state) return;
			state = next;
			onChange?.(state, action);
			for (const listener of listeners) listener();
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
//#endregion
export { DEFAULT_WIDTH_PX, INITIAL_SIDEBAR_STATE, MAX_WIDTH_PX, MIN_WIDTH_PX, RAIL_LABELS_WIDTH_PX, RAIL_WIDTH_PX, RECENTS_MAX, clampWidth, createSidebarStore, pushRecent, reduceSidebar };
