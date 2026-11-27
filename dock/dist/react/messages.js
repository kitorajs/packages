import { borderOf, floatOf, groupOf } from "../core/reduce.js";
import { allGroups } from "../core/outline.js";
//#region src/react/messages.ts
const SIDE_WORD = {
	left: "left",
	right: "right",
	top: "top",
	bottom: "bottom"
};
const BORDER_WORD = {
	left: "the left side bar",
	right: "the right side bar",
	top: "the top panel",
	bottom: "the bottom panel"
};
/** The English announcement texts. */
const DEFAULT_DOCK_MESSAGES = {
	moved: (title, where) => `${title} moved ${where}`,
	closed: (title) => `${title} closed`,
	groupMoved: (where) => `Group moved ${where}`,
	maximized: (title) => `${title} maximised; press the restore button or Escape in zen mode to restore`,
	restored: () => "Layout restored",
	floated: (title) => `${title} floated into a window`,
	poppedOut: (title) => `${title} popped out into a new browser window`,
	popoutBlocked: (title) => `The browser blocked the new window, so ${title} floats in the page instead`,
	dockedBack: (title) => `${title} docked back`,
	grabbed: (title) => `${title} picked up. Arrow keys choose where it goes, Tab moves between groups, Enter drops, Escape cancels`,
	over: (where) => where,
	cannotDrop: (where) => `${where}: cannot drop here`,
	cancelled: (title) => `${title} put back`,
	inGroup: (n) => `into group ${n}`,
	besideGroup: (n, side) => `to a new group on the ${SIDE_WORD[side]} of group ${n}`,
	dockEdge: (side) => `to the ${SIDE_WORD[side]} edge of the dock`,
	inBorder: (side) => `to ${BORDER_WORD[side]}`,
	inFloat: () => "into a floating window",
	inPopout: () => "into a new browser window"
};
/** Group number (1-based, main area then floats) of `id`, or 0. */
const groupNumber = (layout, id) => allGroups(layout).findIndex((g) => g.id === id) + 1;
/** The place phrase for a target, read against `layout` (the layout the target was aimed at). */
function wherePhrase(layout, to, m) {
	switch (to.type) {
		case "group": return m.inGroup(groupNumber(layout, to.group));
		case "split": {
			const n = groupNumber(layout, to.node);
			return n > 0 ? m.besideGroup(n, to.side) : m.dockEdge(to.side);
		}
		case "root": return m.dockEdge(to.side);
		case "border": return m.inBorder(to.side);
		case "float": return to.popout ? m.inPopout() : m.inFloat();
	}
}
/** Where panel `panel` sits in `layout`, as a place phrase. */
function placeOf(layout, panel, m) {
	const side = borderOf(layout, panel);
	if (side) return m.inBorder(side);
	const group = groupOf(layout, panel);
	if (!group) return "";
	const float = floatOf(layout, group.id);
	if (float !== null) return layout.floats?.[float]?.popout ? m.inPopout() : m.inFloat();
	return m.inGroup(groupNumber(layout, group.id));
}
/** The announcement for an applied action, or null when it is not a structural change. */
function describeAction(action, before, after, m = DEFAULT_DOCK_MESSAGES) {
	const title = (id) => before.panels[id]?.title ?? after.panels[id]?.title ?? id;
	switch (action.type) {
		case "move-panel":
		case "split": return m.moved(title(action.panel), placeOf(after, action.panel, m));
		case "close-panel": return m.closed(title(action.panel));
		case "move-group": return m.groupMoved(wherePhrase(before, action.to, m));
		case "maximize": {
			const node = after.nodes[action.node];
			const active = node?.kind === "group" && node.active ? title(node.active) : "Group";
			return m.maximized(active);
		}
		case "restore-size": return m.restored();
		case "float": return m.floated(title(action.panel));
		case "popout": return m.poppedOut(title(action.panel));
		case "dock": {
			const float = before.floats?.[action.float];
			const first = float ? allGroups(before).find((g) => g.id === float.root || floatOf(before, g.id) === action.float) : void 0;
			return m.dockedBack(first?.active ? title(first.active) : "Window");
		}
		default: return null;
	}
}
//#endregion
export { DEFAULT_DOCK_MESSAGES, describeAction, wherePhrase };
