import { MAXIMIZE_TARGET } from "./vocabulary.js";
import { HALF, bottomOf, rightOf } from "./geometry.js";
//#region src/core/snap.ts
const THIRD = 1 / 3;
const TWO_THIRDS = 2 / 3;
/** The built-in zones: halves, quarters, thirds and two-thirds (W32, W33, W35). */
const DEFAULT_SNAP_ZONES = [
	{
		id: "left",
		rect: {
			x: 0,
			y: 0,
			width: HALF,
			height: 1
		}
	},
	{
		id: "right",
		rect: {
			x: HALF,
			y: 0,
			width: HALF,
			height: 1
		}
	},
	{
		id: "top",
		rect: {
			x: 0,
			y: 0,
			width: 1,
			height: HALF
		}
	},
	{
		id: "bottom",
		rect: {
			x: 0,
			y: HALF,
			width: 1,
			height: HALF
		}
	},
	{
		id: "top-left",
		rect: {
			x: 0,
			y: 0,
			width: HALF,
			height: HALF
		}
	},
	{
		id: "top-right",
		rect: {
			x: HALF,
			y: 0,
			width: HALF,
			height: HALF
		}
	},
	{
		id: "bottom-left",
		rect: {
			x: 0,
			y: HALF,
			width: HALF,
			height: HALF
		}
	},
	{
		id: "bottom-right",
		rect: {
			x: HALF,
			y: HALF,
			width: HALF,
			height: HALF
		}
	},
	{
		id: "left-third",
		rect: {
			x: 0,
			y: 0,
			width: THIRD,
			height: 1
		}
	},
	{
		id: "center-third",
		rect: {
			x: THIRD,
			y: 0,
			width: THIRD,
			height: 1
		}
	},
	{
		id: "right-third",
		rect: {
			x: TWO_THIRDS,
			y: 0,
			width: THIRD,
			height: 1
		}
	},
	{
		id: "left-two-thirds",
		rect: {
			x: 0,
			y: 0,
			width: TWO_THIRDS,
			height: 1
		}
	},
	{
		id: "right-two-thirds",
		rect: {
			x: THIRD,
			y: 0,
			width: TWO_THIRDS,
			height: 1
		}
	}
];
/** The Windows 11 menu's layouts, as data over `DEFAULT_SNAP_ZONES`. */
const DEFAULT_SNAP_LAYOUTS = [
	{
		id: "halves",
		zones: ["left", "right"]
	},
	{
		id: "two-thirds-left",
		zones: ["left-two-thirds", "right-third"]
	},
	{
		id: "two-thirds-right",
		zones: ["left-third", "right-two-thirds"]
	},
	{
		id: "thirds",
		zones: [
			"left-third",
			"center-third",
			"right-third"
		]
	},
	{
		id: "half-and-quarters",
		zones: [
			"left",
			"top-right",
			"bottom-right"
		]
	},
	{
		id: "quarters",
		zones: [
			"top-left",
			"top-right",
			"bottom-left",
			"bottom-right"
		]
	}
];
/** The OS mapping: sides to halves, corners to quarters, the top edge maximises, the bottom edge does nothing. */
const DEFAULT_EDGE_TARGETS = {
	left: "left",
	right: "right",
	top: MAXIMIZE_TARGET,
	bottom: null,
	topLeft: "top-left",
	topRight: "top-right",
	bottomLeft: "bottom-left",
	bottomRight: "bottom-right"
};
/** Defaults close to Windows 11: a pointer touching the edge, a generous corner, a light magnet. */
const DEFAULT_SNAP_OPTIONS = {
	edge: 12,
	corner: 48,
	magnet: 8,
	zones: DEFAULT_SNAP_ZONES,
	targets: DEFAULT_EDGE_TARGETS
};
/** The zone named `id`, or null. */
function findZone(zones, id) {
	return zones.find((z) => z.id === id) ?? null;
}
/** A zone's rect in pixels inside `area`, rounded so neighbouring zones share an edge exactly. */
function zoneRect(zone, area) {
	const left = Math.round(area.left + zone.rect.x * area.width);
	const top = Math.round(area.top + zone.rect.y * area.height);
	const right = Math.round(area.left + (zone.rect.x + zone.rect.width) * area.width);
	const bottom = Math.round(area.top + (zone.rect.y + zone.rect.height) * area.height);
	return {
		left,
		top,
		width: right - left,
		height: bottom - top
	};
}
function toTarget(id, zones) {
	if (id === null) return null;
	if (id === "maximize") return { kind: MAXIMIZE_TARGET };
	return findZone(zones, id) ? {
		kind: "zone",
		zone: id
	} : null;
}
/**
* The snap target for a drag whose pointer is at `pointer` (W32–W34). Near a
* side, the corner bands decide between the half and the quarter (W33 wins
* inside `corner` px of a corner); a pointer past the edge (outside the area)
* counts as on it. A target naming a zone missing from `zones` is no target.
*/
function resolveSnapTarget(pointer, area, options) {
	const t = options.targets;
	const nearLeft = pointer.x <= area.left + options.edge;
	const nearRight = pointer.x >= rightOf(area) - options.edge;
	const nearTop = pointer.y <= area.top + options.edge;
	const nearBottom = pointer.y >= bottomOf(area) - options.edge;
	const topBand = pointer.y <= area.top + options.corner;
	const bottomBand = pointer.y >= bottomOf(area) - options.corner;
	const leftBand = pointer.x <= area.left + options.corner;
	const rightBand = pointer.x >= rightOf(area) - options.corner;
	let id = null;
	if (nearLeft) id = topBand ? t.topLeft : bottomBand ? t.bottomLeft : t.left;
	else if (nearRight) id = topBand ? t.topRight : bottomBand ? t.bottomRight : t.right;
	else if (nearTop) id = leftBand ? t.topLeft : rightBand ? t.topRight : t.top;
	else if (nearBottom) id = leftBand ? t.bottomLeft : rightBand ? t.bottomRight : t.bottom;
	return toTarget(id, options.zones);
}
//#endregion
export { DEFAULT_EDGE_TARGETS, DEFAULT_SNAP_LAYOUTS, DEFAULT_SNAP_OPTIONS, DEFAULT_SNAP_ZONES, findZone, resolveSnapTarget, zoneRect };
