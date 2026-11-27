import { DASH_STYLES, DEFAULT_STYLE, SHAPE_KINDS, TEXT_ALIGNS, isPathKind } from "./shapes.js";
import { shapesInOrder } from "./doc.js";
import { DEFAULT_CAMERA } from "./camera.js";
//#region src/core/serialize.ts
/** The file format version this build writes. */
const BOARD_FORMAT_VERSION = 1;
/** The `format` tag every saved board file carries. */
const BOARD_FORMAT = "kitora.whiteboard";
/** Serialise the document (and optionally the camera) as a `BoardFile` JSON string. */
function serializeBoard(doc, camera) {
	const file = {
		format: BOARD_FORMAT,
		version: 1,
		shapes: shapesInOrder(doc),
		...camera ? { camera } : {}
	};
	return JSON.stringify(file);
}
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function num(o, k, fallback) {
	const v = o[k];
	return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}
function str(o, k, fallback) {
	const v = o[k];
	return typeof v === "string" ? v : fallback;
}
const oneOf = (values, v, fallback) => values.find((x) => x === v) ?? fallback;
function parseStyle(v) {
	const o = isRecord(v) ? v : {};
	return {
		stroke: str(o, "stroke", DEFAULT_STYLE.stroke),
		fill: str(o, "fill", DEFAULT_STYLE.fill),
		strokeWidth: num(o, "strokeWidth", DEFAULT_STYLE.strokeWidth),
		dash: oneOf(DASH_STYLES, o.dash, DEFAULT_STYLE.dash),
		opacity: num(o, "opacity", DEFAULT_STYLE.opacity),
		fontSize: num(o, "fontSize", DEFAULT_STYLE.fontSize),
		textColor: str(o, "textColor", DEFAULT_STYLE.textColor),
		align: oneOf(TEXT_ALIGNS, o.align, DEFAULT_STYLE.align)
	};
}
function parsePoints(v) {
	if (!Array.isArray(v)) return null;
	const out = [];
	for (const p of v) {
		if (!isRecord(p) || typeof p.x !== "number" || typeof p.y !== "number") return null;
		out.push({
			x: p.x,
			y: p.y
		});
	}
	return out;
}
/** One shape from untrusted JSON, or an error message naming what is wrong. */
function parseShape(v, index) {
	if (!isRecord(v)) return `shape ${index} is not an object`;
	const kind = SHAPE_KINDS.find((k) => k === v.kind);
	if (!kind) return `shape ${index} has unknown kind ${JSON.stringify(v.kind)}`;
	if (typeof v.id !== "string" || v.id === "") return `shape ${index} has no id`;
	const base = {
		id: v.id,
		x: num(v, "x", 0),
		y: num(v, "y", 0),
		w: Math.max(0, num(v, "w", 0)),
		h: Math.max(0, num(v, "h", 0)),
		rotation: num(v, "rotation", 0),
		style: parseStyle(v.style),
		...typeof v.groupId === "string" ? { groupId: v.groupId } : {},
		...v.locked === true ? { locked: true } : {},
		...typeof v.text === "string" ? { text: v.text } : {}
	};
	if (isPathKind(kind)) {
		const points = parsePoints(v.points);
		if (!points || points.length === 0) return `shape ${index} (${kind}) has no points`;
		return {
			...base,
			kind,
			points
		};
	}
	if (kind === "rect" || kind === "ellipse" || kind === "diamond" || kind === "text" || kind === "sticky") return {
		...base,
		kind
	};
	return `shape ${index} has unknown kind ${kind}`;
}
/** Parse a saved board. Never throws: a broken file comes back as `{ ok: false, error }`. */
function parseBoard(json) {
	let data;
	try {
		data = JSON.parse(json);
	} catch {
		return {
			ok: false,
			error: "not valid JSON"
		};
	}
	if (!isRecord(data) || data.format !== "kitora.whiteboard") return {
		ok: false,
		error: "not a whiteboard file"
	};
	const version = num(data, "version", 0);
	if (version > 1) return {
		ok: false,
		error: `file version ${version} is newer than this build (1)`
	};
	if (!Array.isArray(data.shapes)) return {
		ok: false,
		error: "file has no shapes list"
	};
	const shapes = [];
	for (const [i, raw] of data.shapes.entries()) {
		const s = parseShape(raw, i);
		if (typeof s === "string") return {
			ok: false,
			error: s
		};
		shapes.push(s);
	}
	const cam = isRecord(data.camera) ? {
		x: num(data.camera, "x", 0),
		y: num(data.camera, "y", 0),
		zoom: num(data.camera, "zoom", 1)
	} : DEFAULT_CAMERA;
	return {
		ok: true,
		doc: {
			shapes: Object.fromEntries(shapes.map((s) => [s.id, s])),
			order: shapes.map((s) => s.id)
		},
		camera: cam
	};
}
//#endregion
export { BOARD_FORMAT, BOARD_FORMAT_VERSION, parseBoard, parseShape, serializeBoard };
