//#region src/core/lines.ts
/** Parses a line spec (`"1,3-5"`, `"{2-4}"`, or an array of numbers) into a set of 1-based line numbers. Invalid parts are skipped. */
function parseLineRanges(spec) {
	if (spec === void 0) return /* @__PURE__ */ new Set();
	if (typeof spec !== "string") return new Set(spec.filter((n) => Number.isInteger(n) && n > 0));
	const out = /* @__PURE__ */ new Set();
	for (const raw of spec.replace(/[{}\s]/g, "").split(",")) {
		if (!raw) continue;
		const m = /^(\d+)(?:-(\d+))?$/.exec(raw);
		if (!m) continue;
		const from = Number(m[1]);
		const to = m[2] === void 0 ? from : Number(m[2]);
		const [lo, hi] = from <= to ? [from, to] : [to, from];
		for (let n = Math.max(lo, 1); n <= hi; n += 1) out.add(n);
	}
	return out;
}
//#endregion
export { parseLineRanges };
