import { EN_TRANSLATOR } from "../core/messages.js";
import { parseColor } from "../core/catalog/color.js";
//#region src/fields/color-swatches.ts
/** The default presets with the catalog key of each name: Tailwind's 500 steps, a neutral range a brand picker usually starts from. */
const DEFAULT_SWATCH_KEYS = [
	{
		value: "#ef4444",
		key: "color.red"
	},
	{
		value: "#f97316",
		key: "color.orange"
	},
	{
		value: "#eab308",
		key: "color.yellow"
	},
	{
		value: "#22c55e",
		key: "color.green"
	},
	{
		value: "#14b8a6",
		key: "color.teal"
	},
	{
		value: "#3b82f6",
		key: "color.blue"
	},
	{
		value: "#6366f1",
		key: "color.indigo"
	},
	{
		value: "#a855f7",
		key: "color.purple"
	},
	{
		value: "#ec4899",
		key: "color.pink"
	},
	{
		value: "#64748b",
		key: "color.slate"
	},
	{
		value: "#0f172a",
		key: "color.ink"
	}
];
/** The default presets named in `messages`' locale (ColorField uses its form's translator). */
function defaultSwatches(messages = EN_TRANSLATOR) {
	return DEFAULT_SWATCH_KEYS.map((s) => ({
		value: s.value,
		label: messages.t(s.key)
	}));
}
/** The default presets with English names (see {@link defaultSwatches} for another locale). */
const DEFAULT_SWATCHES = defaultSwatches();
/** Swatches normalized to canonical hex; entries that do not parse are dropped (a typo in a preset list must not crash the field). */
function swatchList(swatches) {
	return swatches.flatMap((s) => {
		const raw = typeof s === "string" ? { value: s } : s;
		const value = parseColor(raw.value);
		return value ? [{
			...raw,
			value
		}] : [];
	});
}
//#endregion
export { DEFAULT_SWATCHES, DEFAULT_SWATCH_KEYS, defaultSwatches, swatchList };
