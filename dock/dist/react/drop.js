import { DEFAULT_FLOAT_BOUNDS, borderOf, floatOf, groupOf, reduce } from "../core/reduce.js";
import { hitZone, previewRect, rootZone } from "../core/hit-test.js";
import { mirrorSide } from "../core/keyboard-dock.js";
//#region src/react/drop.ts
/** The dnd `type` of a dragged tab or border view. */
const PANEL_DRAG_TYPE = "dock-panel";
/** The dnd `type` of a dragged group (by its strip, DK17). */
const GROUP_DRAG_TYPE = "dock-group";
/** Every dock drag type: what the dock's targets accept. */
const DOCK_DRAG_TYPES = [PANEL_DRAG_TYPE, GROUP_DRAG_TYPE];
const GROUP_SUFFIX = "::group";
const BODY_SUFFIX = "::body";
const STRIP_SUFFIX = "::strip";
const BORDER_PREFIX = "border::";
const BORDER_DROP_SUFFIX = "::drop";
/** Width of the insertion marker in a strip or a bar, px (DK34). */
const MARKER_PX = 2;
/** Draggable id of a group's strip. */
const groupDragId = (group) => `${group}${GROUP_SUFFIX}`;
/** Drop target id of a group's body. */
const bodyTargetId = (group) => `${group}${BODY_SUFFIX}`;
/** Drop target id of a strip's empty area (a drop there appends to the group). */
const stripTargetId = (group) => `${group}${STRIP_SUFFIX}`;
/** The sortable container of a border's bar. */
const borderContainerId = (side) => `${BORDER_PREFIX}${side}`;
/** Drop target id of a border's bar end and open view. */
const borderTargetId = (side) => `${BORDER_PREFIX}${side}${BORDER_DROP_SUFFIX}`;
/** The default rule (DK91): documents stay out of borders; a group goes to a border only when it holds no document. */
const defaultAccept = (source, target, layout) => {
	if (target.type !== "border") return true;
	if (source.kind === "panel") return source.panel.kind !== "document";
	return (source.kind === "group" ? [source.group] : source.groups).every((g) => g.panels.every((p) => layout.panels[p]?.kind !== "document"));
};
/** The dragged thing for a dnd source id, or null when it is not this dock's. */
function dragSourceOf(layout, id) {
	if (id.endsWith(GROUP_SUFFIX)) {
		const group = layout.nodes[id.slice(0, -7)];
		return group?.kind === "group" ? {
			kind: "group",
			group
		} : null;
	}
	const panel = layout.panels[id];
	return panel ? {
		kind: "panel",
		panel
	} : null;
}
/** A vertical insertion marker at the left (`before`) or right edge of `r`, or a horizontal one for a column of views. */
function marker(r, after, vertical) {
	if (vertical) return {
		left: r.left,
		width: r.width,
		top: (after ? r.top + r.height : r.top) - MARKER_PX / 2,
		height: MARKER_PX
	};
	return {
		top: r.top,
		height: r.height,
		left: (after ? r.left + r.width : r.left) - MARKER_PX / 2,
		width: MARKER_PX
	};
}
/** The landing target before validation: the zone, the target and the preview. */
function locate(input) {
	const { layout, source, over, position, pointer, geometry, rectOf } = input;
	if (over === null) return null;
	const logical = (side) => input.rtl ? mirrorSide(side) : side;
	const sourcePanel = source?.kind === "panel" ? source.panel.id : null;
	const after = position === "after";
	const tabGroup = groupOf(layout, over);
	const viewSide = tabGroup ? null : borderOf(layout, over);
	if (tabGroup || viewSide) {
		const rect = rectOf({
			kind: "item",
			panel: over
		});
		if (!rect) return null;
		const list = (tabGroup ? tabGroup.panels : layout.borders?.[viewSide ?? "left"]?.panels ?? []).filter((p) => p !== sourcePanel);
		const index = Math.max(0, list.indexOf(over)) + (after ? 1 : 0);
		if (tabGroup) {
			const vertical = tabGroup.tabPosition === "left" || tabGroup.tabPosition === "right";
			return {
				zone: "tab-strip",
				target: {
					type: "group",
					group: tabGroup.id,
					index
				},
				preview: marker(rect, after, vertical)
			};
		}
		const side = viewSide ?? "left";
		return {
			zone: "border",
			target: {
				type: "border",
				side,
				index
			},
			preview: marker(rect, after, side === "left" || side === "right")
		};
	}
	if (over.startsWith(BORDER_PREFIX) && over.endsWith(BORDER_DROP_SUFFIX)) {
		const side = over.slice(8, -6);
		const border = side === "left" || side === "right" || side === "top" || side === "bottom" ? side : null;
		if (!border) return null;
		const rect = rectOf({
			kind: "border",
			side: border
		});
		return rect ? {
			zone: "border",
			target: {
				type: "border",
				side: border
			},
			preview: rect
		} : null;
	}
	const isBody = over.endsWith(BODY_SUFFIX);
	const isStrip = over.endsWith(STRIP_SUFFIX);
	if (!isBody && !isStrip) return null;
	const groupId = over.slice(0, -(isBody ? BODY_SUFFIX : STRIP_SUFFIX).length);
	const group = layout.nodes[groupId];
	if (group?.kind !== "group") return null;
	const main = floatOf(layout, group.id) === null ? rectOf({ kind: "main" }) : null;
	const rootSide = main ? rootZone(main, pointer, geometry) : null;
	if (main && rootSide) return {
		zone: `root-${rootSide}`,
		target: {
			type: "root",
			side: logical(rootSide),
			size: geometry.rootShare
		},
		preview: previewRect(main, rootSide, geometry.rootShare)
	};
	if (isStrip) {
		const rect = rectOf({
			kind: "strip",
			group: group.id
		});
		if (!rect) return null;
		const count = group.panels.filter((p) => p !== sourcePanel).length;
		const vertical = group.tabPosition === "left" || group.tabPosition === "right";
		return {
			zone: "tab-strip",
			target: {
				type: "group",
				group: group.id,
				index: count
			},
			preview: marker(rect, false, vertical)
		};
	}
	const body = rectOf({
		kind: "body",
		group: group.id
	});
	const zone = body ? hitZone(body, pointer, geometry, !group.locked) : null;
	if (!body || !zone) return null;
	if (zone === "center") return {
		zone,
		target: {
			type: "group",
			group: group.id
		},
		preview: body
	};
	return {
		zone,
		target: {
			type: "split",
			node: group.id,
			side: logical(zone),
			size: geometry.splitShare
		},
		preview: previewRect(body, zone, geometry.splitShare)
	};
}
/** The action that drops `source` at `target`: an add for an outside drag, a move for a tab or group, a dock for a float. */
function dropAction(source, target) {
	if (source === null) return {
		type: "add-panel",
		panel: {
			id: EXTERNAL_PANEL_ID,
			component: ""
		},
		to: target
	};
	if (source.kind === "panel") return {
		type: "move-panel",
		panel: source.panel.id,
		to: target
	};
	if (source.kind === "group") return {
		type: "move-group",
		group: source.group.id,
		to: target
	};
	return {
		type: "dock",
		float: source.float,
		to: target
	};
}
/**
* DK41: a tab or group dropped outside the dock (`dock`, the dock's rect) opens
* in a new floating window under the pointer, kept inside the dock's area;
* null for a float or an outside drag, when the pointer is inside the dock, or
* when the move would change nothing.
*/
function floatDropAt(layout, source, pointer, dock, accept) {
	if (source === null || source.kind === "float") return null;
	if (pointer.x >= dock.left && pointer.x <= dock.left + dock.width && pointer.y >= dock.top && pointer.y <= dock.top + dock.height) return null;
	const width = Math.min(DEFAULT_FLOAT_BOUNDS.width, dock.width);
	const height = Math.min(DEFAULT_FLOAT_BOUNDS.height, dock.height);
	const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
	const left = clamp(pointer.x - width / 2, dock.left, dock.left + dock.width - width);
	const top = clamp(pointer.y - 12, dock.top, dock.top + dock.height - height);
	const target = {
		type: "float",
		bounds: {
			left: left - dock.left,
			top: top - dock.top,
			width,
			height
		}
	};
	if (!accept(source, target, layout)) return null;
	const action = dropAction(source, target);
	if (reduce(layout, action) === layout) return null;
	return {
		zone: "float",
		target,
		action,
		preview: {
			left,
			top,
			width,
			height
		}
	};
}
/** Id of the stand-in panel an outside drag is validated with (an add that the reducer can try). */
const EXTERNAL_PANEL_ID = "\0dock-external";
/** The stand-in an outside drag is checked as: an unknown tool-less panel, so `accept` sees a panel source. */
const EXTERNAL_SOURCE = {
	kind: "panel",
	panel: {
		id: EXTERNAL_PANEL_ID,
		component: "",
		title: ""
	}
};
/** The drop at the pointer, or null when there is none or it would change nothing. */
function resolveDrop(input) {
	const found = locate(input);
	if (!found) return null;
	const { layout, accept } = input;
	const source = input.source ?? EXTERNAL_SOURCE;
	const { target } = found;
	if (source.kind === "panel" && target.type === "group" && target.index === void 0 && groupOf(layout, source.panel.id)?.id === target.group) return null;
	if (!accept(source, target, layout)) return null;
	const action = dropAction(input.source, target);
	if (reduce(layout, action) === layout) return null;
	return {
		...found,
		action
	};
}
/** The dock target under an element during a native (outside) drag: a tab or view with its half, a strip end, a body or a border (DK38). */
function overFromElement(el, pointer) {
	const hit = el?.closest("[data-dock-tab], [data-dock-border-tab], [data-dock-strip-tail], [data-dock-group-body], [data-dock-border-drop]");
	if (!hit) return null;
	const panel = hit.getAttribute("data-dock-tab") ?? hit.getAttribute("data-dock-border-tab");
	if (panel !== null) {
		const r = hit.getBoundingClientRect();
		return {
			over: panel,
			position: (hit.hasAttribute("data-dock-border-tab") || hit.closest("[aria-orientation=\"vertical\"]") !== null ? pointer.y > r.top + r.height / 2 : pointer.x > r.left + r.width / 2) ? "after" : "before"
		};
	}
	const strip = hit.getAttribute("data-dock-strip-tail");
	if (strip) return {
		over: stripTargetId(strip),
		position: null
	};
	const body = hit.getAttribute("data-dock-group-body");
	if (body) return {
		over: bodyTargetId(body),
		position: null
	};
	const border = hit.getAttribute("data-dock-border-drop");
	return border === "left" || border === "right" || border === "top" || border === "bottom" ? {
		over: borderTargetId(border),
		position: null
	} : null;
}
//#endregion
export { DOCK_DRAG_TYPES, EXTERNAL_PANEL_ID, GROUP_DRAG_TYPE, PANEL_DRAG_TYPE, bodyTargetId, borderContainerId, borderTargetId, defaultAccept, dragSourceOf, dropAction, floatDropAt, groupDragId, overFromElement, resolveDrop, stripTargetId };
