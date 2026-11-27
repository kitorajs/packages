//#region src/core/text.ts
/** Average glyph width as a share of the font size, for the system sans stack. */
const AVERAGE_GLYPH = .55;
/** A DOM-free estimate: good enough for tests and server rendering, replaced in the browser. */
const estimateMeasurer = { measure: (text, fontSize) => text.length * fontSize * AVERAGE_GLYPH };
/** Line height as a multiple of the font size. */
const LINE_HEIGHT = 1.3;
/**
* Wrap `text` into lines no wider than `maxWidth`. Hard newlines always break; a word longer than the
* line is split by characters. `maxWidth` of Infinity only breaks on newlines (free text).
*/
function wrapText(text, maxWidth, fontSize, measurer = estimateMeasurer) {
	const out = [];
	for (const paragraph of text.split("\n")) {
		if (!Number.isFinite(maxWidth)) {
			out.push(paragraph);
			continue;
		}
		let line = "";
		for (const word of paragraph.split(/\s+/).filter(Boolean)) {
			const candidate = line ? `${line} ${word}` : word;
			if (measurer.measure(candidate, fontSize) <= maxWidth) {
				line = candidate;
				continue;
			}
			if (line) out.push(line);
			line = "";
			let chunk = "";
			for (const ch of word) {
				if (chunk && measurer.measure(chunk + ch, fontSize) > maxWidth) {
					out.push(chunk);
					chunk = "";
				}
				chunk += ch;
			}
			line = chunk;
		}
		out.push(line);
	}
	return out;
}
/** The width and height a block of free text takes (the text tool sizes its box with it). */
function measureBlock(text, fontSize, measurer = estimateMeasurer) {
	const lines = text.split("\n");
	const w = Math.max(fontSize, ...lines.map((l) => measurer.measure(l, fontSize)));
	return {
		w: Math.ceil(w + 4),
		h: Math.ceil(lines.length * fontSize * LINE_HEIGHT + 4)
	};
}
//#endregion
export { LINE_HEIGHT, estimateMeasurer, measureBlock, wrapText };
