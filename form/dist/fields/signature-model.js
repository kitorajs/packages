//#region src/fields/signature-model.ts
/** Pad size in pad units (= CSS pixels at full width); stroke points are stored in these units. */
const SIGNATURE_PAD_WIDTH = 420;
/** Pad height in pad units. */
const SIGNATURE_PAD_HEIGHT = 120;
/** Pen width in pad units. */
const SIGNATURE_STROKE_WIDTH = 2;
/** Stored formats. Canonical list. */
const SIGNATURE_FORMATS = ["png", "strokes"];
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const isPoint = (v) => isRecord(v) && typeof v.x === "number" && typeof v.y === "number";
/** Is `v` a stroke list (the `strokes` format)? Malformed input is rejected, never half-read. */
function isSignatureStrokes(v) {
	return Array.isArray(v) && v.every((s) => isRecord(s) && Array.isArray(s.points) && s.points.every(isPoint));
}
//#endregion
export { SIGNATURE_FORMATS, SIGNATURE_PAD_HEIGHT, SIGNATURE_PAD_WIDTH, SIGNATURE_STROKE_WIDTH, isSignatureStrokes };
