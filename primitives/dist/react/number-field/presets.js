//#region src/react/number-field/presets.ts
/** Large step = step × this, unless `largeStep` is given (PageUp, Shift+↑). */
const LARGE_STEP_FACTOR = 10;
/** The model parameters for {@link NumberFieldOptions}: commit on blur by default, one percent for a percent, the large step ten steps, the small step a tenth. */
function numberFieldModelOptions({ value, defaultValue = null, onValueChange, locale, format, formatter, min, max, step: stepProp, largeStep, disabled, readOnly, stepOnWheel = false, commitOnInput = false }) {
	const step = stepProp ?? (format?.style === "percent" ? .01 : 1);
	return {
		value,
		defaultValue,
		onValueChange: onValueChange && ((next) => onValueChange(next)),
		locale,
		format,
		formatter,
		min,
		max,
		step,
		smallStep: step / 10,
		largeStep: largeStep ?? step * 10,
		disabled,
		readOnly,
		allowWheelScrub: stepOnWheel,
		commitOnInput,
		allowOutOfRange: commitOnInput,
		clampOnBlur: true,
		snapOnStep: true,
		snapGrid: "step",
		emptyStart: "bound"
	};
}
//#endregion
export { LARGE_STEP_FACTOR, numberFieldModelOptions };
