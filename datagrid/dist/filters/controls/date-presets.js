//#region src/filters/controls/date-presets.ts
const startOfDay = (d) => {
	const x = new Date(d);
	x.setHours(0, 0, 0, 0);
	return x;
};
const endOfDay = (d) => {
	const x = new Date(d);
	x.setHours(23, 59, 59, 999);
	return x;
};
const addDays = (d, n) => {
	const x = new Date(d);
	x.setDate(x.getDate() + n);
	return x;
};
const startOfMonth = (d) => startOfDay(new Date(d.getFullYear(), d.getMonth(), 1));
const startOfQuarter = (d) => {
	const q = Math.floor(d.getMonth() / 3);
	return startOfDay(new Date(d.getFullYear(), q * 3, 1));
};
const startOfYear = (d) => startOfDay(new Date(d.getFullYear(), 0, 1));
/** The built-in date-range presets, from Today to Year to date. */
const datePresets = [
	{
		id: "today",
		label: "Today",
		range: () => {
			const now = /* @__PURE__ */ new Date();
			return {
				from: startOfDay(now),
				to: endOfDay(now)
			};
		}
	},
	{
		id: "yesterday",
		label: "Yesterday",
		range: () => {
			const y = addDays(/* @__PURE__ */ new Date(), -1);
			return {
				from: startOfDay(y),
				to: endOfDay(y)
			};
		}
	},
	{
		id: "last_7d",
		label: "Last 7 days",
		range: () => {
			const now = /* @__PURE__ */ new Date();
			return {
				from: startOfDay(addDays(now, -6)),
				to: endOfDay(now)
			};
		}
	},
	{
		id: "last_30d",
		label: "Last 30 days",
		range: () => {
			const now = /* @__PURE__ */ new Date();
			return {
				from: startOfDay(addDays(now, -29)),
				to: endOfDay(now)
			};
		}
	},
	{
		id: "mtd",
		label: "Month to date",
		range: () => ({
			from: startOfMonth(/* @__PURE__ */ new Date()),
			to: endOfDay(/* @__PURE__ */ new Date())
		})
	},
	{
		id: "qtd",
		label: "Quarter to date",
		range: () => ({
			from: startOfQuarter(/* @__PURE__ */ new Date()),
			to: endOfDay(/* @__PURE__ */ new Date())
		})
	},
	{
		id: "ytd",
		label: "Year to date",
		range: () => ({
			from: startOfYear(/* @__PURE__ */ new Date()),
			to: endOfDay(/* @__PURE__ */ new Date())
		})
	}
];
/** Finds a built-in preset by its id. */
function getPresetById(id) {
	return datePresets.find((p) => p.id === id);
}
/** Turns a date range and optional preset id into a stored ISO range value. */
function rangeToValue(range, presetId) {
	return {
		from: range.from.toISOString(),
		to: range.to.toISOString(),
		preset: presetId
	};
}
/** Turns a stored ISO range value back into dates; missing ends are undefined. */
function valueToRange(value) {
	return {
		from: value?.from ? new Date(value.from) : void 0,
		to: value?.to ? new Date(value.to) : void 0
	};
}
/** The pill label for a range: the preset's name, or "from – to" dates; empty when either end is missing. */
function formatRangeLabel(value) {
	if (!value?.from || !value.to) return "";
	if (value.preset) {
		const p = getPresetById(value.preset);
		if (p) return p.label;
	}
	const fmt = (iso) => new Date(iso).toLocaleDateString(void 0, {
		month: "short",
		day: "numeric",
		year: "numeric"
	});
	return `${fmt(value.from)} – ${fmt(value.to)}`;
}
//#endregion
export { datePresets, formatRangeLabel, getPresetById, rangeToValue, valueToRange };
