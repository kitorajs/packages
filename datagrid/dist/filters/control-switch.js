"use client";
import { BooleanControl } from "./controls/boolean-control.js";
import { DateControl } from "./controls/date-control.js";
import { DateRangeControl } from "./controls/date-range-control.js";
import { MultiSelectControl } from "./controls/multi-select-control.js";
import { NumberControl } from "./controls/number-control.js";
import { RelationControl, RelationMultiControl } from "./controls/relation-control.js";
import { SelectControl } from "./controls/select-control.js";
import { TextControl } from "./controls/text-control.js";
import { jsx } from "react/jsx-runtime";
//#region src/filters/control-switch.tsx
const isMultiOperator = (op) => op === "in" || op === "notIn";
/**
* Renders the right control for the field's type. Used by FilterPicker
* (new filter flow) and FilterValuePopover (pill edit).
*/
function ControlSwitch({ field, operator, value, onChange, onCommit, onLabelsChange }) {
	switch (field.type) {
		case "text": return /* @__PURE__ */ jsx(TextControl, {
			autoFocus: true,
			operator,
			value: value ?? "",
			onChange: (v) => onChange(v),
			onCommit: (v) => onCommit(v)
		});
		case "number": return /* @__PURE__ */ jsx(NumberControl, {
			autoFocus: true,
			operator,
			value: value ?? "",
			onChange: (v) => onChange(v),
			onCommit: (v) => onCommit(v)
		});
		case "boolean": return /* @__PURE__ */ jsx(BooleanControl, {
			operator,
			value,
			onChange: (v) => onChange(v),
			onCommit: (v) => onCommit(v),
			trueLabel: field.trueLabel,
			falseLabel: field.falseLabel
		});
		case "select":
			if (isMultiOperator(operator)) return /* @__PURE__ */ jsx(MultiSelectControl, {
				operator,
				value: value ?? [],
				onChange: (v) => onChange(v),
				onCommit: (v) => onCommit(v),
				options: field.options
			});
			return /* @__PURE__ */ jsx(SelectControl, {
				operator,
				value,
				onChange: (v) => onChange(v),
				onCommit: (v) => onCommit(v),
				options: field.options
			});
		case "multi-select": return /* @__PURE__ */ jsx(MultiSelectControl, {
			operator,
			value: value ?? [],
			onChange: (v) => onChange(v),
			onCommit: (v) => onCommit(v),
			options: field.options
		});
		case "relation":
			if (isMultiOperator(operator)) return /* @__PURE__ */ jsx(RelationMultiControl, {
				operator,
				value: value ?? [],
				onChange: (v) => onChange(v),
				onCommit: (v) => onCommit(v),
				loadOptions: field.loadOptions,
				searchPlaceholder: field.searchPlaceholder,
				onLabelsChange
			});
			return /* @__PURE__ */ jsx(RelationControl, {
				operator,
				value,
				onChange: (v) => onChange(v),
				onCommit: (v) => onCommit(v),
				loadOptions: field.loadOptions,
				searchPlaceholder: field.searchPlaceholder,
				onLabelsChange
			});
		case "relation-multi": return /* @__PURE__ */ jsx(RelationMultiControl, {
			operator,
			value: value ?? [],
			onChange: (v) => onChange(v),
			onCommit: (v) => onCommit(v),
			loadOptions: field.loadOptions,
			searchPlaceholder: field.searchPlaceholder,
			onLabelsChange
		});
		case "date": return /* @__PURE__ */ jsx(DateControl, {
			operator,
			value,
			onChange: (v) => onChange(v),
			onCommit: (v) => onCommit(v)
		});
		case "date-range": return /* @__PURE__ */ jsx(DateRangeControl, {
			operator,
			value,
			onChange: (v) => onChange(v),
			onCommit: (v) => onCommit(v),
			showPresets: field.showPresets
		});
	}
}
/** Default value to seed when adding a new filter. select / relation default
*  to single (undefined); paired with `in` / `notIn` they default to []. */
function defaultValueForType(type, operator) {
	switch (type) {
		case "text":
		case "number": return "";
		case "multi-select":
		case "relation-multi": return [];
		case "select":
		case "relation": return operator && isMultiOperator(operator) ? [] : void 0;
		default: return;
	}
}
/** True when this field type / operator pair needs an explicit Apply button. */
function needsApplyButton(type, operator) {
	if (type === "text" || type === "number" || type === "multi-select" || type === "relation-multi" || type === "date-range") return true;
	if ((type === "select" || type === "relation") && operator && isMultiOperator(operator)) return true;
	return false;
}
//#endregion
export { ControlSwitch, defaultValueForType, needsApplyButton };
