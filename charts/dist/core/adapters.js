import { ESTIMATE_MEASURE } from "./measure.js";
import { DEFAULT_FORMATS } from "./format.js";
import { DEFAULT_PALETTE } from "./palette.js";
//#region src/core/adapters.ts
/** The kit's defaults: Intl in the reader's locale, the `--dkc-*` palette, the character-count estimate. */
const DEFAULT_ADAPTERS = {
	formats: DEFAULT_FORMATS,
	palette: DEFAULT_PALETTE,
	measure: ESTIMATE_MEASURE
};
/** The defaults with `overrides` on top; `formats` merges per function, so one can swap only `number`. */
function resolveAdapters(overrides = {}, base = DEFAULT_ADAPTERS) {
	return {
		formats: {
			...base.formats,
			...overrides.formats
		},
		palette: overrides.palette ?? base.palette,
		measure: overrides.measure ?? base.measure
	};
}
//#endregion
export { DEFAULT_ADAPTERS, resolveAdapters };
