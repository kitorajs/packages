import { SIDES } from "../core/vocabulary.js";
import { borderOf, floatOf } from "../core/reduce.js";
import { groupsInOrder } from "../core/outline.js";
//#region src/react/commands.ts
/** Closes `ids` one by one through the API, so each close passes `beforeClose` (DK22). */
async function closeEach(api, ids) {
	for (const id of ids) await api.closePanel(id);
}
/** A group whose panels cannot change: its own lock or the whole layout's (DK28, DK80). */
const isGroupLocked = (layout, group) => group.locked === true || layout.locked === true;
/** A panel id's closability inside its group. */
function closable(layout, group, id) {
	return !isGroupLocked(layout, group) && layout.panels[id]?.closable !== false;
}
/** Human names of the border sides, for menu labels. */
const BORDER_NAMES = {
	left: "left side bar",
	right: "right side bar",
	bottom: "bottom panel",
	top: "top panel"
};
/** "Move to group N" for every other unlocked group, and "Move to the … side bar" for each border that takes the panel (DK51, DK91). */
function moveCommands(layout, api, group, panel) {
	const fixed = isGroupLocked(layout, group) || layout.panels[panel]?.draggable === false;
	const toGroups = groupsInOrder(layout).flatMap((g, i) => g.id === group.id || isGroupLocked(layout, g) ? [] : [{
		id: `move-to-${g.id}`,
		label: `Move to group ${i + 1}`,
		disabled: fixed,
		run: () => void api.movePanel(panel, {
			type: "group",
			group: g.id
		})
	}]);
	const isDocument = layout.panels[panel]?.kind === "document";
	const toBorders = SIDES.flatMap((side) => layout.borders?.[side] && !isDocument && borderOf(layout, panel) !== side ? [{
		id: `move-to-border-${side}`,
		label: `Move to the ${BORDER_NAMES[side]}`,
		disabled: fixed,
		run: () => void api.movePanel(panel, {
			type: "border",
			side
		})
	}] : []);
	const [first, ...rest] = [...toGroups, ...toBorders];
	return first ? [{
		...first,
		separatorBefore: true
	}, ...rest] : [];
}
/** Maximise / restore and zen for a group (DK44, DK45). */
function sizeCommands(layout, api, group) {
	const maximised = layout.maximized === group.id;
	const zen = maximised && layout.maximizeMode === "zen";
	const onlyGroup = layout.root === group.id;
	return [{
		id: "maximize",
		label: maximised && !zen ? "Restore group size" : "Maximize group",
		shortcut: "dbl-click",
		disabled: onlyGroup && !maximised,
		run: () => void api.toggleMaximize(group.id)
	}, {
		id: "zen",
		label: zen ? "Leave zen mode" : "Zen mode",
		shortcut: zen ? "Esc" : void 0,
		disabled: group.active === null,
		run: () => void api.toggleMaximize(group.id, "zen")
	}];
}
/** DK46: "Minimise to the … panel" for each border, when the group holds no document (DK91). */
function minimizeCommands(layout, api, group) {
	const hasDocument = group.panels.some((p) => layout.panels[p]?.kind === "document");
	return SIDES.flatMap((side) => layout.borders?.[side] ? [{
		id: `minimize-${side}`,
		label: `Minimise to the ${BORDER_NAMES[side]}`,
		disabled: hasDocument || isGroupLocked(layout, group),
		run: () => void api.dispatch({
			type: "move-group",
			group: group.id,
			to: {
				type: "border",
				side
			}
		})
	}] : []);
}
/** The panel may leave its group (not locked, draggable). */
const movable = (layout, group, panel) => !isGroupLocked(layout, group) && layout.panels[panel]?.draggable !== false;
/** Context-menu commands for tab `panel` of `group` (DK19, DK26). */
function tabCommands(layout, api, group, panel, startRename) {
	const at = group.panels.indexOf(panel);
	const others = group.panels.filter((p) => p !== panel && closable(layout, group, p));
	const right = group.panels.slice(at + 1).filter((p) => closable(layout, group, p));
	const all = group.panels.filter((p) => closable(layout, group, p));
	const canSplit = !isGroupLocked(layout, group) && group.panels.length > 1 && layout.panels[panel]?.draggable !== false;
	const [maximize, zen] = sizeCommands(layout, api, group);
	return [
		{
			id: "close",
			label: "Close",
			shortcut: "Del",
			disabled: !closable(layout, group, panel),
			run: () => void api.closePanel(panel)
		},
		{
			id: "close-others",
			label: "Close others",
			disabled: others.length === 0,
			run: () => void closeEach(api, others)
		},
		{
			id: "close-right",
			label: "Close to the right",
			disabled: right.length === 0,
			run: () => void closeEach(api, right)
		},
		{
			id: "close-all",
			label: "Close all",
			disabled: all.length === 0,
			run: () => void closeEach(api, all)
		},
		{
			id: "split-right",
			label: "Split right",
			separatorBefore: true,
			disabled: !canSplit,
			run: () => void api.split(panel, "right")
		},
		{
			id: "split-down",
			label: "Split down",
			disabled: !canSplit,
			run: () => void api.split(panel, "bottom")
		},
		...moveCommands(layout, api, group, panel),
		{
			id: "float",
			label: "Float in a window",
			separatorBefore: true,
			disabled: !movable(layout, group, panel),
			run: () => void api.float(panel)
		},
		{
			id: "popout",
			label: "Open in a new window",
			disabled: !movable(layout, group, panel),
			run: () => void api.popout(panel)
		},
		{
			id: "keyboard-dock",
			label: "Move with the keyboard…",
			shortcut: "Space",
			disabled: !movable(layout, group, panel),
			run: () => void api.startKeyboardDock(panel)
		},
		...floatOf(layout, group.id) !== null ? [{
			id: "dock-back",
			label: "Dock back",
			run: () => void api.dockFloat(floatOf(layout, group.id) ?? "")
		}] : [],
		...maximize && zen && floatOf(layout, group.id) === null ? [{
			...maximize,
			separatorBefore: true
		}, zen] : [],
		{
			id: "rename",
			label: "Rename",
			shortcut: "F2",
			separatorBefore: true,
			run: () => startRename(panel)
		}
	];
}
/** Header commands for `group` (DK29, DK44): split the active tab right / down, maximise, zen, lock, close the group. */
function groupCommands(layout, api, group) {
	const active = group.active;
	const locked = isGroupLocked(layout, group);
	const canSplit = active !== null && !locked && group.panels.length > 1 && layout.panels[active]?.draggable !== false;
	const all = group.panels.filter((p) => closable(layout, group, p));
	const float = floatOf(layout, group.id);
	return [
		{
			id: "split-right",
			label: "Split right",
			disabled: !canSplit,
			run: () => void (active && api.split(active, "right"))
		},
		{
			id: "split-down",
			label: "Split down",
			disabled: !canSplit,
			run: () => void (active && api.split(active, "bottom"))
		},
		...float !== null ? [{
			id: "dock-back",
			label: "Dock back",
			run: () => void api.dockFloat(float)
		}] : sizeCommands(layout, api, group),
		{
			id: "float-group",
			label: "Float group",
			disabled: locked || float !== null,
			run: () => void api.dispatch({
				type: "move-group",
				group: group.id,
				to: { type: "float" }
			})
		},
		...minimizeCommands(layout, api, group),
		{
			id: "lock",
			label: group.locked ? "Unlock group" : "Lock group",
			separatorBefore: true,
			disabled: layout.locked === true,
			run: () => void api.dispatch({
				type: "set-locked",
				group: group.id,
				locked: !group.locked
			})
		},
		{
			id: "close-group",
			label: "Close group",
			disabled: all.length === 0,
			run: () => void closeEach(api, all)
		}
	];
}
//#endregion
export { BORDER_NAMES, groupCommands, isGroupLocked, tabCommands };
