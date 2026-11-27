//#region src/react/style-patches.ts
const ORDER = /* @__PURE__ */ new Set([
	"<",
	"<=",
	">",
	">="
]);
const isGet = (v) => Array.isArray(v) && v[0] === "get" && v.length === 2 && typeof v[1] === "string";
/** The fallback that keeps `a <op> b` false when the property side is missing. */
function falseFallback(op, n, propertyOnLeft) {
	return (op === "<" || op === "<=") === propertyOnLeft ? n + 1 : n - 1;
}
function patch(v) {
	if (!Array.isArray(v)) return v;
	const items = v.map(patch);
	const [op, a, b] = items;
	if (typeof op === "string" && ORDER.has(op) && items.length === 3 && a !== void 0 && b !== void 0) {
		if (isGet(a) && typeof b === "number") return [
			op,
			[
				"coalesce",
				a,
				falseFallback(op, b, true)
			],
			b
		];
		if (typeof a === "number" && isGet(b)) return [
			op,
			a,
			[
				"coalesce",
				b,
				falseFallback(op, a, false)
			]
		];
	}
	return items;
}
/** `style` with every number comparison on a possibly missing property made explicit (see above); other layers untouched. */
function quietMissingNumbers(style) {
	if (!style.layers) return style;
	return {
		...style,
		layers: style.layers.map((layer) => {
			if (typeof layer !== "object" || layer === null || !("filter" in layer)) return layer;
			return {
				...layer,
				filter: patch(layer.filter)
			};
		})
	};
}
//#endregion
export { quietMissingNumbers };
