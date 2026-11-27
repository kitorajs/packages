//#region src/core/catalog.ts
/** Palette groups, in display order. */
const PALETTE_GROUPS = [
	"Input",
	"Choice",
	"Date and time",
	"Advanced",
	"Layout"
];
/** Layout entries are not engine widget types; they make a section or a step. */
const LAYOUT_TYPES = ["$section", "$step"];
const THREE_OPTIONS = [
	{
		value: "one",
		label: "Option one"
	},
	{
		value: "two",
		label: "Option two"
	},
	{
		value: "three",
		label: "Option three"
	}
];
/** The default palette: the engine widgets a JSON definition can carry with no code. */
const DEFAULT_PALETTE = [
	{
		type: "text",
		label: "Text",
		group: "Input",
		hint: "One line of text"
	},
	{
		type: "textarea",
		label: "Paragraph",
		group: "Input",
		hint: "Several lines of text"
	},
	{
		type: "email",
		label: "Email",
		group: "Input",
		seed: { rules: [{ rule: "email" }] }
	},
	{
		type: "number",
		label: "Number",
		group: "Input"
	},
	{
		type: "password",
		label: "Password",
		group: "Input"
	},
	{
		type: "url",
		label: "URL",
		group: "Input",
		seed: { rules: [{ rule: "url" }] }
	},
	{
		type: "phone",
		label: "Phone",
		group: "Input",
		hint: "Country code and number"
	},
	{
		type: "select",
		label: "Dropdown",
		group: "Choice",
		seed: { options: THREE_OPTIONS }
	},
	{
		type: "radio",
		label: "Radio group",
		group: "Choice",
		seed: { options: THREE_OPTIONS }
	},
	{
		type: "segmented",
		label: "Segmented",
		group: "Choice",
		seed: { options: THREE_OPTIONS }
	},
	{
		type: "checkboxGroup",
		label: "Checkboxes",
		group: "Choice",
		seed: { options: THREE_OPTIONS }
	},
	{
		type: "multiSelect",
		label: "Multi-select",
		group: "Choice",
		seed: { options: THREE_OPTIONS }
	},
	{
		type: "radioCards",
		label: "Radio cards",
		group: "Choice",
		seed: { options: THREE_OPTIONS }
	},
	{
		type: "checkbox",
		label: "Checkbox",
		group: "Choice",
		hint: "One yes / no box"
	},
	{
		type: "switch",
		label: "Switch",
		group: "Choice"
	},
	{
		type: "date",
		label: "Date",
		group: "Date and time"
	},
	{
		type: "time",
		label: "Time",
		group: "Date and time"
	},
	{
		type: "datetime",
		label: "Date and time",
		group: "Date and time"
	},
	{
		type: "dateRange",
		label: "Date range",
		group: "Date and time"
	},
	{
		type: "slider",
		label: "Slider",
		group: "Advanced",
		seed: { props: {
			min: 0,
			max: 100,
			step: 1
		} }
	},
	{
		type: "stepper",
		label: "Stepper",
		group: "Advanced"
	},
	{
		type: "tags",
		label: "Tags",
		group: "Advanced"
	},
	{
		type: "money",
		label: "Money",
		group: "Advanced"
	},
	{
		type: "color",
		label: "Color",
		group: "Advanced"
	},
	{
		type: "file",
		label: "File",
		group: "Advanced"
	},
	{
		type: "$section",
		label: "Section",
		group: "Layout",
		hint: "A titled block of fields"
	},
	{
		type: "$step",
		label: "Wizard step",
		group: "Layout",
		hint: "Turns the form into a wizard"
	}
];
/** Whether `type` is a layout entry (`$section` or `$step`) rather than an engine widget type. */
function isLayoutType(type) {
	return type === "$section" || type === "$step";
}
/** Types whose value is picked from `options` (the panel shows the options editor). */
const OPTION_TYPES = /* @__PURE__ */ new Set([
	"select",
	"radio",
	"segmented",
	"checkboxGroup",
	"multiSelect",
	"radioCards",
	"combobox"
]);
/** Types that take several option values (an array default). */
const MULTI_OPTION_TYPES = /* @__PURE__ */ new Set(["checkboxGroup", "multiSelect"]);
/** Types whose value is text (length and pattern rules apply). */
const TEXT_TYPES = /* @__PURE__ */ new Set([
	"text",
	"textarea",
	"email",
	"password",
	"url",
	"tel"
]);
/** Types whose value is a number (min / max / integer rules apply). */
const NUMBER_TYPES = /* @__PURE__ */ new Set([
	"number",
	"slider",
	"stepper"
]);
/** Types whose value is a boolean. */
const BOOLEAN_TYPES = /* @__PURE__ */ new Set(["checkbox", "switch"]);
/** Types with a placeholder. */
const PLACEHOLDER_TYPES = /* @__PURE__ */ new Set([
	"text",
	"textarea",
	"email",
	"password",
	"url",
	"tel",
	"number",
	"select",
	"combobox"
]);
/** The palette entry for a type, or a generic one for a type the palette does not list (an imported third-party widget). */
function entryFor(palette, type) {
	return palette.find((e) => e.type === type) ?? {
		type,
		label: type,
		group: "Advanced"
	};
}
/** A fresh field node for a palette entry, named `name`. */
function newFieldNode(entry, name) {
	return {
		kind: "field",
		name,
		type: entry.type,
		label: entry.label,
		...entry.seed
	};
}
//#endregion
export { BOOLEAN_TYPES, DEFAULT_PALETTE, LAYOUT_TYPES, MULTI_OPTION_TYPES, NUMBER_TYPES, OPTION_TYPES, PALETTE_GROUPS, PLACEHOLDER_TYPES, TEXT_TYPES, entryFor, isLayoutType, newFieldNode };
