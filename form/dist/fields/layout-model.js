//#region src/fields/layout-model.ts
const GRID_COLS = {
	base: {
		1: "grid-cols-1",
		2: "grid-cols-2",
		3: "grid-cols-3",
		4: "grid-cols-4",
		5: "grid-cols-5",
		6: "grid-cols-6"
	},
	sm: {
		1: "sm:grid-cols-1",
		2: "sm:grid-cols-2",
		3: "sm:grid-cols-3",
		4: "sm:grid-cols-4",
		5: "sm:grid-cols-5",
		6: "sm:grid-cols-6"
	},
	md: {
		1: "md:grid-cols-1",
		2: "md:grid-cols-2",
		3: "md:grid-cols-3",
		4: "md:grid-cols-4",
		5: "md:grid-cols-5",
		6: "md:grid-cols-6"
	},
	lg: {
		1: "lg:grid-cols-1",
		2: "lg:grid-cols-2",
		3: "lg:grid-cols-3",
		4: "lg:grid-cols-4",
		5: "lg:grid-cols-5",
		6: "lg:grid-cols-6"
	},
	xl: {
		1: "xl:grid-cols-1",
		2: "xl:grid-cols-2",
		3: "xl:grid-cols-3",
		4: "xl:grid-cols-4",
		5: "xl:grid-cols-5",
		6: "xl:grid-cols-6"
	}
};
const COL_SPAN = {
	base: {
		1: "col-span-1",
		2: "col-span-2",
		3: "col-span-3",
		4: "col-span-4",
		5: "col-span-5",
		6: "col-span-6",
		full: "col-span-full"
	},
	sm: {
		1: "sm:col-span-1",
		2: "sm:col-span-2",
		3: "sm:col-span-3",
		4: "sm:col-span-4",
		5: "sm:col-span-5",
		6: "sm:col-span-6",
		full: "sm:col-span-full"
	},
	md: {
		1: "md:col-span-1",
		2: "md:col-span-2",
		3: "md:col-span-3",
		4: "md:col-span-4",
		5: "md:col-span-5",
		6: "md:col-span-6",
		full: "md:col-span-full"
	},
	lg: {
		1: "lg:col-span-1",
		2: "lg:col-span-2",
		3: "lg:col-span-3",
		4: "lg:col-span-4",
		5: "lg:col-span-5",
		6: "lg:col-span-6",
		full: "lg:col-span-full"
	},
	xl: {
		1: "xl:col-span-1",
		2: "xl:col-span-2",
		3: "xl:col-span-3",
		4: "xl:col-span-4",
		5: "xl:col-span-5",
		6: "xl:col-span-6",
		full: "xl:col-span-full"
	}
};
const GAP = {
	0: "gap-0",
	1: "gap-1",
	2: "gap-2",
	3: "gap-3",
	4: "gap-4",
	6: "gap-6",
	8: "gap-8"
};
const BP_ORDER = [
	"base",
	"sm",
	"md",
	"lg",
	"xl"
];
function resolveResponsive(value, lookup) {
	if (typeof value !== "object") return lookup.base[String(value)] ?? "";
	return BP_ORDER.map((bp) => {
		const v = value[bp];
		return v == null ? "" : lookup[bp][String(v)] ?? "";
	}).filter(Boolean).join(" ");
}
/** Tailwind classes for a responsive column count / span / gap. Literal class tables (not template strings) so Tailwind's scanner sees every class. */
const resolveCols = (cols) => resolveResponsive(cols, GRID_COLS);
/** Tailwind `col-span` classes for a responsive {@link Span}. */
const resolveSpan = (span) => resolveResponsive(span, COL_SPAN);
/** The form's field gap as a class: `--form-field-gap` (set per field density), else four theme spacing units (fields/field-config DEFAULT_FIELD_GAP). */
const FIELD_GAP_CLASS = "gap-[var(--form-field-gap,calc(var(--spacing,0.25rem)*4))]";
/** Tailwind `gap` class for a gap step (0, 1, 2, 3, 4, 6 or 8); any other step falls back to `gap-4`. */
const resolveGap = (gap) => GAP[gap] ?? "gap-4";
//#endregion
export { FIELD_GAP_CLASS, resolveCols, resolveGap, resolveSpan };
