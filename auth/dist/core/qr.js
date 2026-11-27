//#region src/core/qr.ts
/** The levels in the order of their table rows. */
const QR_ECC_LEVELS = [
	"L",
	"M",
	"Q",
	"H"
];
/** Format-info bits per level (the standard's 2-bit codes, not their table order). */
const ECC_FORMAT_BITS = {
	L: 1,
	M: 0,
	Q: 3,
	H: 2
};
const ECC_CODEWORDS_PER_BLOCK = [
	[
		-1,
		7,
		10,
		15,
		20,
		26,
		18,
		20,
		24,
		30,
		18,
		20,
		24,
		26,
		30,
		22,
		24,
		28,
		30,
		28,
		28,
		28,
		28,
		30,
		30,
		26,
		28,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30
	],
	[
		-1,
		10,
		16,
		26,
		18,
		24,
		16,
		18,
		22,
		22,
		26,
		30,
		22,
		22,
		24,
		24,
		28,
		28,
		26,
		26,
		26,
		26,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28
	],
	[
		-1,
		13,
		22,
		18,
		26,
		18,
		24,
		18,
		22,
		20,
		24,
		28,
		26,
		24,
		20,
		30,
		24,
		28,
		28,
		26,
		30,
		28,
		30,
		30,
		30,
		30,
		28,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30
	],
	[
		-1,
		17,
		28,
		22,
		16,
		22,
		28,
		26,
		26,
		24,
		28,
		24,
		28,
		22,
		24,
		24,
		30,
		28,
		28,
		26,
		28,
		30,
		24,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30
	]
];
const NUM_ERROR_CORRECTION_BLOCKS = [
	[
		-1,
		1,
		1,
		1,
		1,
		1,
		2,
		2,
		2,
		2,
		4,
		4,
		4,
		4,
		4,
		6,
		6,
		6,
		6,
		7,
		8,
		8,
		9,
		9,
		10,
		12,
		12,
		12,
		13,
		14,
		15,
		16,
		17,
		18,
		19,
		19,
		20,
		21,
		22,
		24,
		25
	],
	[
		-1,
		1,
		1,
		1,
		2,
		2,
		4,
		4,
		4,
		5,
		5,
		5,
		8,
		9,
		9,
		10,
		10,
		11,
		13,
		14,
		16,
		17,
		17,
		18,
		20,
		21,
		23,
		25,
		26,
		28,
		29,
		31,
		33,
		35,
		37,
		38,
		40,
		43,
		45,
		47,
		49
	],
	[
		-1,
		1,
		1,
		2,
		2,
		4,
		4,
		6,
		6,
		8,
		8,
		8,
		10,
		12,
		16,
		12,
		17,
		16,
		18,
		21,
		20,
		23,
		23,
		25,
		27,
		29,
		34,
		34,
		35,
		38,
		40,
		43,
		45,
		48,
		51,
		53,
		56,
		59,
		62,
		65,
		68
	],
	[
		-1,
		1,
		1,
		2,
		4,
		4,
		4,
		5,
		6,
		8,
		8,
		11,
		11,
		16,
		16,
		18,
		16,
		19,
		21,
		25,
		25,
		25,
		34,
		30,
		32,
		35,
		37,
		40,
		42,
		45,
		48,
		51,
		54,
		57,
		60,
		63,
		66,
		70,
		74,
		77,
		81
	]
];
const MIN_VERSION = 1;
const MAX_VERSION = 40;
/** Byte mode indicator. */
const MODE_BYTE = 4;
/** Penalty weights from the standard (N1–N4). */
const PENALTY_N1 = 3;
const PENALTY_N2 = 3;
const PENALTY_N3 = 40;
const PENALTY_N4 = 10;
/** Whether the module at (x, y) is dark; out of range reads as light (the quiet zone). */
function qrModule(qr, x, y) {
	if (x < 0 || y < 0 || x >= qr.size || y >= qr.size) return false;
	return qr.modules[y * qr.size + x] === true;
}
/** UTF-8 bytes of a string, without TextEncoder so the core runs anywhere. */
function utf8Bytes(text) {
	const out = [];
	for (const ch of text) {
		const cp = ch.codePointAt(0) ?? 0;
		if (cp < 128) out.push(cp);
		else if (cp < 2048) out.push(192 | cp >> 6, 128 | cp & 63);
		else if (cp < 65536) out.push(224 | cp >> 12, 128 | cp >> 6 & 63, 128 | cp & 63);
		else out.push(240 | cp >> 18, 128 | cp >> 12 & 63, 128 | cp >> 6 & 63, 128 | cp & 63);
	}
	return out;
}
function eccRow(ecc) {
	return QR_ECC_LEVELS.indexOf(ecc);
}
function tableAt(table, ecc, version) {
	return table[eccRow(ecc)]?.[version] ?? 0;
}
/** Data + ECC modules available in a version, after the function patterns. */
function rawDataModules(version) {
	let result = (16 * version + 128) * version + 64;
	if (version >= 2) {
		const numAlign = Math.floor(version / 7) + 2;
		result -= (25 * numAlign - 10) * numAlign - 55;
		if (version >= 7) result -= 36;
	}
	return result;
}
/** Data codewords a version holds at a level. */
function dataCodewords(version, ecc) {
	return Math.floor(rawDataModules(version) / 8) - tableAt(ECC_CODEWORDS_PER_BLOCK, ecc, version) * tableAt(NUM_ERROR_CORRECTION_BLOCKS, ecc, version);
}
/** Bits needed for `count` bytes in byte mode at a version. */
function segmentBits(count, version) {
	return 4 + (version < 10 ? 8 : 16) + count * 8;
}
function gfMultiply(x, y) {
	let z = 0;
	for (let i = 7; i >= 0; i--) {
		z = z << 1 ^ (z >>> 7) * 285;
		z ^= (y >>> i & 1) * x;
	}
	return z & 255;
}
function rsDivisor(degree) {
	const result = Array.from({ length: degree }, () => 0);
	result[degree - 1] = 1;
	let root = 1;
	for (let i = 0; i < degree; i++) {
		for (let j = 0; j < result.length; j++) {
			result[j] = gfMultiply(result[j] ?? 0, root);
			if (j + 1 < result.length) result[j] = (result[j] ?? 0) ^ (result[j + 1] ?? 0);
		}
		root = gfMultiply(root, 2);
	}
	return result;
}
function rsRemainder(data, divisor) {
	const result = divisor.map(() => 0);
	for (const b of data) {
		const factor = b ^ (result.shift() ?? 0);
		result.push(0);
		divisor.forEach((coef, i) => {
			result[i] = (result[i] ?? 0) ^ gfMultiply(coef, factor);
		});
	}
	return result;
}
/** Splits data into blocks, appends each block's ECC, and interleaves them. */
function addEccAndInterleave(data, version, ecc) {
	const numBlocks = tableAt(NUM_ERROR_CORRECTION_BLOCKS, ecc, version);
	const blockEccLen = tableAt(ECC_CODEWORDS_PER_BLOCK, ecc, version);
	const rawCodewords = Math.floor(rawDataModules(version) / 8);
	const numShortBlocks = numBlocks - rawCodewords % numBlocks;
	const shortBlockLen = Math.floor(rawCodewords / numBlocks);
	const divisor = rsDivisor(blockEccLen);
	const blocks = [];
	for (let i = 0, k = 0; i < numBlocks; i++) {
		const datLen = shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1);
		const dat = data.slice(k, k + datLen);
		k += datLen;
		const eccBytes = rsRemainder(dat, divisor);
		if (i < numShortBlocks) dat.push(0);
		blocks.push([...dat, ...eccBytes]);
	}
	const result = [];
	const blockLen = blocks[0]?.length ?? 0;
	for (let i = 0; i < blockLen; i++) blocks.forEach((block, j) => {
		if (i !== shortBlockLen - blockEccLen || j >= numShortBlocks) result.push(block[i] ?? 0);
	});
	return result;
}
var Grid = class {
	size;
	modules;
	isFunction;
	constructor(size) {
		this.size = size;
		this.modules = Array.from({ length: size * size }, () => false);
		this.isFunction = Array.from({ length: size * size }, () => false);
	}
	get(x, y) {
		return this.modules[y * this.size + x] === true;
	}
	set(x, y, dark, fn) {
		if (x < 0 || y < 0 || x >= this.size || y >= this.size) return;
		this.modules[y * this.size + x] = dark;
		if (fn) this.isFunction[y * this.size + x] = true;
	}
	fn(x, y) {
		return this.isFunction[y * this.size + x] === true;
	}
};
function alignmentPositions(version) {
	if (version === 1) return [];
	const numAlign = Math.floor(version / 7) + 2;
	const step = Math.floor((version * 8 + numAlign * 3 + 5) / (numAlign * 4 - 4)) * 2;
	const result = [6];
	for (let pos = version * 4 + 10; result.length < numAlign; pos -= step) result.splice(1, 0, pos);
	return result;
}
function drawFinder(g, cx, cy) {
	for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
		const dist = Math.max(Math.abs(dx), Math.abs(dy));
		g.set(cx + dx, cy + dy, dist !== 2 && dist !== 4, true);
	}
}
function drawAlignment(g, cx, cy) {
	for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) g.set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1, true);
}
function bit(x, i) {
	return (x >>> i & 1) !== 0;
}
function drawFormatBits(g, ecc, mask) {
	const data = ECC_FORMAT_BITS[ecc] << 3 | mask;
	let rem = data;
	for (let i = 0; i < 10; i++) rem = rem << 1 ^ (rem >>> 9) * 1335;
	const bits = (data << 10 | rem) ^ 21522;
	const size = g.size;
	for (let i = 0; i <= 5; i++) g.set(8, i, bit(bits, i), true);
	g.set(8, 7, bit(bits, 6), true);
	g.set(8, 8, bit(bits, 7), true);
	g.set(7, 8, bit(bits, 8), true);
	for (let i = 9; i < 15; i++) g.set(14 - i, 8, bit(bits, i), true);
	for (let i = 0; i < 8; i++) g.set(size - 1 - i, 8, bit(bits, i), true);
	for (let i = 8; i < 15; i++) g.set(8, size - 15 + i, bit(bits, i), true);
	g.set(8, size - 8, true, true);
}
function drawVersion(g, version) {
	if (version < 7) return;
	let rem = version;
	for (let i = 0; i < 12; i++) rem = rem << 1 ^ (rem >>> 11) * 7973;
	const bits = version << 12 | rem;
	for (let i = 0; i < 18; i++) {
		const color = bit(bits, i);
		const a = g.size - 11 + i % 3;
		const b = Math.floor(i / 3);
		g.set(a, b, color, true);
		g.set(b, a, color, true);
	}
}
function drawFunctionPatterns(g, version, ecc) {
	for (let i = 0; i < g.size; i++) {
		g.set(6, i, i % 2 === 0, true);
		g.set(i, 6, i % 2 === 0, true);
	}
	drawFinder(g, 3, 3);
	drawFinder(g, g.size - 4, 3);
	drawFinder(g, 3, g.size - 4);
	const pos = alignmentPositions(version);
	const n = pos.length;
	for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!(i === 0 && j === 0 || i === 0 && j === n - 1 || i === n - 1 && j === 0)) drawAlignment(g, pos[i] ?? 0, pos[j] ?? 0);
	drawFormatBits(g, ecc, 0);
	drawVersion(g, version);
}
function drawCodewords(g, data) {
	let i = 0;
	const size = g.size;
	for (let right = size - 1; right >= 1; right -= 2) {
		if (right === 6) right = 5;
		for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
			const x = right - j;
			const y = (right + 1 & 2) === 0 ? size - 1 - vert : vert;
			if (!g.fn(x, y) && i < data.length * 8) {
				g.set(x, y, bit(data[i >>> 3] ?? 0, 7 - (i & 7)), false);
				i++;
			}
		}
	}
}
function maskApplies(mask, x, y) {
	switch (mask) {
		case 0: return (x + y) % 2 === 0;
		case 1: return y % 2 === 0;
		case 2: return x % 3 === 0;
		case 3: return (x + y) % 3 === 0;
		case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
		case 5: return x * y % 2 + x * y % 3 === 0;
		case 6: return (x * y % 2 + x * y % 3) % 2 === 0;
		default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
	}
}
function applyMask(g, mask) {
	for (let y = 0; y < g.size; y++) for (let x = 0; x < g.size; x++) if (!g.fn(x, y) && maskApplies(mask, x, y)) g.set(x, y, !g.get(x, y), false);
}
/** The standard's penalty score; the mask with the lowest wins. */
function penalty(g) {
	const size = g.size;
	let result = 0;
	const line = (read) => {
		let run = 0;
		let prev = false;
		const history = [
			0,
			0,
			0,
			0,
			0,
			0,
			0
		];
		const push = (len) => {
			history.pop();
			history.unshift(len);
		};
		const finderLike = () => {
			const n = history[1] ?? 0;
			const core = n > 0 && history[2] === n && history[3] === n * 3 && history[4] === n && history[5] === n;
			return (core && (history[0] ?? 0) >= n * 4 && (history[6] ?? 0) >= n ? 1 : 0) + (core && (history[6] ?? 0) >= n * 4 && (history[0] ?? 0) >= n ? 1 : 0);
		};
		for (let i = 0; i < size; i++) {
			const dark = read(i);
			if (dark === prev) {
				run++;
				if (run === 5) result += PENALTY_N1;
				else if (run > 5) result++;
			} else {
				push(run + (history[0] === 0 && !prev ? size : 0));
				if (!prev) result += finderLike() * PENALTY_N3;
				prev = dark;
				run = 1;
			}
		}
		if (prev) {
			push(run);
			run = 0;
		}
		push(run + size);
		result += finderLike() * PENALTY_N3;
	};
	for (let y = 0; y < size; y++) line((x) => g.get(x, y));
	for (let x = 0; x < size; x++) line((y) => g.get(x, y));
	for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) {
		const c = g.get(x, y);
		if (c === g.get(x + 1, y) && c === g.get(x, y + 1) && c === g.get(x + 1, y + 1)) result += PENALTY_N2;
	}
	const dark = g.modules.filter(Boolean).length;
	const total = size * size;
	const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
	return result + Math.max(0, k) * PENALTY_N4;
}
/** Thrown when the data does not fit version 40 at the requested level. */
var QrDataTooLong = class extends Error {
	bytes;
	constructor(bytes) {
		super(`QR data too long: ${bytes} bytes`);
		this.bytes = bytes;
		this.name = "QrDataTooLong";
	}
};
/** Encodes `text` (UTF-8, byte mode) into a QR matrix. */
function encodeQr(text, options = {}) {
	const bytes = utf8Bytes(text);
	let ecc = options.ecc ?? "M";
	let version = Math.max(MIN_VERSION, Math.min(MAX_VERSION, options.minVersion ?? MIN_VERSION));
	for (;; version++) {
		if (version > MAX_VERSION) throw new QrDataTooLong(bytes.length);
		if (segmentBits(bytes.length, version) <= dataCodewords(version, ecc) * 8) break;
	}
	if (options.boostEcc ?? true) {
		for (const level of QR_ECC_LEVELS.slice(eccRow(ecc) + 1)) if (segmentBits(bytes.length, version) <= dataCodewords(version, level) * 8) ecc = level;
	}
	const bits = [];
	const append = (value, len) => {
		for (let i = len - 1; i >= 0; i--) bits.push(value >>> i & 1);
	};
	append(MODE_BYTE, 4);
	append(bytes.length, version < 10 ? 8 : 16);
	for (const b of bytes) append(b, 8);
	const capacity = dataCodewords(version, ecc) * 8;
	append(0, Math.min(4, capacity - bits.length));
	append(0, (8 - bits.length % 8) % 8);
	for (let pad = 236; bits.length < capacity; pad ^= 253) append(pad, 8);
	const data = [];
	for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((acc, b) => acc << 1 | b, 0));
	const size = version * 4 + 17;
	const all = addEccAndInterleave(data, version, ecc);
	let best = null;
	for (let mask = 0; mask < 8; mask++) {
		const g = new Grid(size);
		drawFunctionPatterns(g, version, ecc);
		drawCodewords(g, all);
		applyMask(g, mask);
		drawFormatBits(g, ecc, mask);
		const score = penalty(g);
		if (best === null || score < best.score) best = {
			grid: g,
			mask,
			score
		};
	}
	const chosen = best ?? {
		grid: new Grid(size),
		mask: 0,
		score: 0
	};
	return {
		version,
		ecc,
		mask: chosen.mask,
		size,
		modules: chosen.grid.modules
	};
}
/** An SVG path (`M x y h1 v1 h-1 z` per run) for the dark modules, offset by `margin` modules. */
function qrPath(qr, margin = 0) {
	const parts = [];
	for (let y = 0; y < qr.size; y++) {
		let x = 0;
		while (x < qr.size) {
			if (!qrModule(qr, x, y)) {
				x++;
				continue;
			}
			const start = x;
			while (x < qr.size && qrModule(qr, x, y)) x++;
			parts.push(`M${start + margin} ${y + margin}h${x - start}v1h${start - x}z`);
		}
	}
	return parts.join("");
}
//#endregion
export { QR_ECC_LEVELS, QrDataTooLong, encodeQr, qrModule, qrPath, utf8Bytes };
