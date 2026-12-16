import { RICH_TEXT_FORMATS } from "../core/catalog/rich-text.js";
import { labelSlotsOf } from "../fields/field-help.js";
import { CheckboxField, NumberField, SelectField, SwitchField, TextField, TextareaField } from "../fields/fields.js";
import { AddressField, MeasureField, MoneyField, PhoneField } from "../fields/composites.js";
import { ComboboxField, OTPField, PasswordField, RadioGroupField, SecretField, SliderField } from "../fields/fields-extra.js";
import { DateField, DateRangeField } from "../fields/date.js";
import { FileField } from "../fields/file.js";
import { TagsField } from "../fields/tags.js";
import { CheckboxCardsField, CheckboxGroupField, MultiSelectField, RadioCardsField, SegmentedField } from "../fields/choice.js";
import { DateTimeField, TimeField, TimezoneField } from "../fields/time.js";
import { NumberStepperField } from "../fields/stepper.js";
import { MatrixField, PermissionMatrixField } from "../fields/matrix.js";
import { CardExpiryField, CardNumberField } from "../fields/card.js";
import { RecurrenceField } from "../fields/recurrence.js";
import { RichTextField } from "../fields/rich-text.js";
import { LocationField } from "../fields/location.js";
import { ColorField } from "../fields/color.js";
import { WeeklyAvailabilityField } from "../fields/availability.js";
import { SIGNATURE_FORMATS } from "../fields/signature-model.js";
import { SignatureField } from "../fields/signature.js";
import { createWidgetRegistry } from "./registry.js";
import { jsx } from "react/jsx-runtime";
import { MASKING_MODES } from "@kitora/ui/secret-input";
//#region src/auto/widgets.tsx
/** `node.props[key]` when it is a number (presentation props are JSON; widgets narrow what they read). */
function numProp(p, key) {
	const v = p[key];
	return typeof v === "number" ? v : void 0;
}
/** `node.props[key]` when it is a string. */
function strProp(p, key) {
	const v = p[key];
	return typeof v === "string" ? v : void 0;
}
/** `node.props[key]` when it is `true`/`false`. */
function boolProp(p, key) {
	const v = p[key];
	return typeof v === "boolean" ? v : void 0;
}
/** Radio-card columns accepted from JSON (anything else falls back to the field default). */
const CARD_COLUMN_COUNTS = [
	1,
	2,
	3,
	4
];
function cardColumns(p) {
	const n = numProp(p, "columns");
	return CARD_COLUMN_COUNTS.find((c) => c === n);
}
/** `props.descriptionLines` of a cards widget, when it is 1, 2 or 3 (anything else: descriptions wrap in full). */
function cardDescriptionLines(p) {
	const n = numProp(p, "descriptionLines");
	return n === 1 || n === 2 || n === 3 ? n : void 0;
}
/** HTML input types a plain text widget renders, by model type. */
const TEXT_INPUT_TYPES = [
	"text",
	"email",
	"tel",
	"url"
];
function textWidget(type) {
	function TextWidget(w) {
		return /* @__PURE__ */ jsx(TextField, {
			name: w.name,
			type,
			label: w.label,
			...labelSlotsOf(w),
			description: w.description,
			placeholder: w.placeholder,
			span: w.span
		});
	}
	return {
		type,
		component: TextWidget,
		valueType: "string"
	};
}
function PasswordWidget(w) {
	return /* @__PURE__ */ jsx(PasswordField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span,
		new: boolProp(w.props, "new")
	});
}
/** A secret's `masking` accepted from JSON (anything else leaves the provider's default). */
function secretMasking(p) {
	const m = strProp(p, "masking");
	return MASKING_MODES.find((mode) => mode === m);
}
function SecretWidget(w) {
	return /* @__PURE__ */ jsx(SecretField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span,
		pasteButton: boolProp(w.props, "pasteButton"),
		masking: secretMasking(w.props)
	});
}
function NumberWidget(w) {
	return /* @__PURE__ */ jsx(NumberField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span
	});
}
function TextareaWidget(w) {
	return /* @__PURE__ */ jsx(TextareaField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span,
		rows: numProp(w.props, "rows")
	});
}
function SelectWidget(w) {
	return /* @__PURE__ */ jsx(SelectField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span,
		options: w.options
	});
}
function RadioWidget(w) {
	return /* @__PURE__ */ jsx(RadioGroupField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		options: w.options
	});
}
function ComboboxWidget(w) {
	return /* @__PURE__ */ jsx(ComboboxField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		options: w.options.map((o) => ({
			value: o.value,
			label: typeof o.label === "string" ? o.label : o.value
		}))
	});
}
function CheckboxWidget(w) {
	return /* @__PURE__ */ jsx(CheckboxField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		span: w.span
	});
}
function SwitchWidget(w) {
	return /* @__PURE__ */ jsx(SwitchField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		span: w.span
	});
}
function DateWidget(w) {
	return /* @__PURE__ */ jsx(DateField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span
	});
}
function DateRangeWidget(w) {
	return /* @__PURE__ */ jsx(DateRangeField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span
	});
}
function TagsWidget(w) {
	return /* @__PURE__ */ jsx(TagsField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span
	});
}
function FileWidget(w) {
	return /* @__PURE__ */ jsx(FileField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		multiple: w.props.multiple === true
	});
}
function SliderWidget(w) {
	return /* @__PURE__ */ jsx(SliderField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		span: w.span,
		min: numProp(w.props, "min"),
		max: numProp(w.props, "max"),
		step: numProp(w.props, "step")
	});
}
function OtpWidget(w) {
	return /* @__PURE__ */ jsx(OTPField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		span: w.span,
		length: numProp(w.props, "length")
	});
}
function MoneyWidget(w) {
	return /* @__PURE__ */ jsx(MoneyField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w)
	});
}
function PhoneWidget(w) {
	return /* @__PURE__ */ jsx(PhoneField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w)
	});
}
function AddressWidget(w) {
	const locale = w.props.locale;
	return /* @__PURE__ */ jsx(AddressField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		locale: typeof locale === "string" ? locale : void 0
	});
}
function MultiSelectWidget(w) {
	return /* @__PURE__ */ jsx(MultiSelectField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span,
		options: w.options,
		max: numProp(w.props, "max")
	});
}
function CheckboxGroupWidget(w) {
	return /* @__PURE__ */ jsx(CheckboxGroupField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		options: w.options,
		min: numProp(w.props, "min"),
		max: numProp(w.props, "max"),
		inline: boolProp(w.props, "inline")
	});
}
function RadioCardsWidget(w) {
	return /* @__PURE__ */ jsx(RadioCardsField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		options: w.options,
		columns: cardColumns(w.props),
		descriptionLines: cardDescriptionLines(w.props)
	});
}
function CheckboxCardsWidget(w) {
	return /* @__PURE__ */ jsx(CheckboxCardsField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		options: w.options,
		columns: cardColumns(w.props),
		descriptionLines: cardDescriptionLines(w.props)
	});
}
function SegmentedWidget(w) {
	return /* @__PURE__ */ jsx(SegmentedField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		options: w.options
	});
}
function TimeWidget(w) {
	return /* @__PURE__ */ jsx(TimeField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		min: strProp(w.props, "min"),
		max: strProp(w.props, "max"),
		step: numProp(w.props, "step"),
		hour12: boolProp(w.props, "hour12")
	});
}
function DateTimeWidget(w) {
	const kind = strProp(w.props, "valueKind");
	return /* @__PURE__ */ jsx(DateTimeField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		timeZone: strProp(w.props, "timeZone"),
		step: numProp(w.props, "step"),
		valueKind: kind === "instant" ? "instant" : void 0
	});
}
function TimezoneWidget(w) {
	return /* @__PURE__ */ jsx(TimezoneField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span
	});
}
function StepperWidget(w) {
	return /* @__PURE__ */ jsx(NumberStepperField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		min: numProp(w.props, "min"),
		max: numProp(w.props, "max"),
		step: numProp(w.props, "step")
	});
}
/** `node.props[key]` as matrix items (strings or `{ value, label }`); malformed entries are dropped. */
function itemsProp(p, key) {
	const v = p[key];
	if (!Array.isArray(v)) return [];
	return v.flatMap((j) => {
		if (typeof j === "string") return [j];
		if (typeof j === "object" && j !== null && !Array.isArray(j) && typeof j.value === "string") return [{
			value: j.value,
			label: typeof j.label === "string" ? j.label : j.value
		}];
		return [];
	});
}
function requiredRowsProp(p) {
	const v = p.requiredRows;
	return v === "all" ? "all" : typeof v === "number" ? v : void 0;
}
function MatrixWidget(w) {
	return /* @__PURE__ */ jsx(MatrixField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		rows: itemsProp(w.props, "rows"),
		columns: itemsProp(w.props, "columns"),
		multiple: boolProp(w.props, "multiple"),
		requiredRows: requiredRowsProp(w.props)
	});
}
function PermissionMatrixWidget(w) {
	return /* @__PURE__ */ jsx(PermissionMatrixField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		roles: itemsProp(w.props, "roles"),
		resources: itemsProp(w.props, "resources"),
		actions: itemsProp(w.props, "actions")
	});
}
function CardNumberWidget(w) {
	return /* @__PURE__ */ jsx(CardNumberField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span
	});
}
function CardExpiryWidget(w) {
	return /* @__PURE__ */ jsx(CardExpiryField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span
	});
}
function RecurrenceWidget(w) {
	return /* @__PURE__ */ jsx(RecurrenceField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		start: strProp(w.props, "start"),
		timeZone: strProp(w.props, "timeZone")
	});
}
/** `props.format` of a rich-text node when it is a known format. */
function richTextFormat(p) {
	const f = strProp(p, "format");
	return RICH_TEXT_FORMATS.find((x) => x === f);
}
/** `props.format` of a signature node when it is a known format. */
function signatureFormat(p) {
	const f = strProp(p, "format");
	return SIGNATURE_FORMATS.find((x) => x === f);
}
function RichTextWidget(w) {
	return /* @__PURE__ */ jsx(RichTextField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span,
		format: richTextFormat(w.props),
		minLength: numProp(w.props, "minLength"),
		maxLength: numProp(w.props, "maxLength")
	});
}
function LocationWidget(w) {
	return /* @__PURE__ */ jsx(LocationField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		zoom: numProp(w.props, "zoom"),
		emptyZoom: numProp(w.props, "emptyZoom")
	});
}
function ColorWidget(w) {
	return /* @__PURE__ */ jsx(ColorField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		placeholder: w.placeholder,
		span: w.span,
		contrastAgainst: strProp(w.props, "contrastAgainst"),
		minContrast: numProp(w.props, "minContrast")
	});
}
function WeeklyAvailabilityWidget(w) {
	return /* @__PURE__ */ jsx(WeeklyAvailabilityField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		stepMinutes: numProp(w.props, "stepMinutes")
	});
}
function SignatureWidget(w) {
	return /* @__PURE__ */ jsx(SignatureField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		description: w.description,
		span: w.span,
		format: signatureFormat(w.props)
	});
}
function MeasureWidget(w) {
	return /* @__PURE__ */ jsx(MeasureField, {
		name: w.name,
		label: w.label,
		...labelSlotsOf(w),
		units: w.options
	});
}
/**
* Every shipped field, by model type. Types whose field needs code a JSON
* definition cannot carry (`asyncSelect` / `asyncMultiSelect` loaders, `codec`,
* `captcha`'s provider)
* are not here: register them with `extend` and the loader bound.
*/
const defaultWidgets = /* @__PURE__ */ createWidgetRegistry([
	...TEXT_INPUT_TYPES.map(textWidget),
	{
		type: "password",
		component: PasswordWidget,
		valueType: "string"
	},
	{
		type: "secret",
		component: SecretWidget,
		valueType: "string"
	},
	{
		type: "number",
		component: NumberWidget,
		valueType: "number"
	},
	{
		type: "textarea",
		component: TextareaWidget,
		valueType: "string"
	},
	{
		type: "select",
		component: SelectWidget,
		valueType: "string"
	},
	{
		type: "radio",
		component: RadioWidget,
		valueType: "string"
	},
	{
		type: "segmented",
		component: SegmentedWidget,
		valueType: "string"
	},
	{
		type: "combobox",
		component: ComboboxWidget,
		valueType: "string"
	},
	{
		type: "checkbox",
		component: CheckboxWidget,
		valueType: "boolean"
	},
	{
		type: "switch",
		component: SwitchWidget,
		valueType: "boolean"
	},
	{
		type: "date",
		component: DateWidget,
		valueType: "date"
	},
	{
		type: "dateRange",
		component: DateRangeWidget,
		valueType: "object"
	},
	{
		type: "tags",
		component: TagsWidget,
		valueType: "array"
	},
	{
		type: "file",
		component: FileWidget,
		valueType: "array"
	},
	{
		type: "slider",
		component: SliderWidget,
		valueType: "number"
	},
	{
		type: "otp",
		component: OtpWidget,
		valueType: "string"
	},
	{
		type: "money",
		component: MoneyWidget,
		valueType: "object",
		empty: () => MoneyField.empty()
	},
	{
		type: "phone",
		component: PhoneWidget,
		valueType: "object",
		empty: () => PhoneField.empty()
	},
	{
		type: "address",
		component: AddressWidget,
		valueType: "object",
		empty: () => AddressField.empty()
	},
	{
		type: "measure",
		component: MeasureWidget,
		valueType: "object",
		empty: () => MeasureField.empty()
	},
	{
		type: "multiSelect",
		component: MultiSelectWidget,
		valueType: "array"
	},
	{
		type: "checkboxGroup",
		component: CheckboxGroupWidget,
		valueType: "array"
	},
	{
		type: "radioCards",
		component: RadioCardsWidget,
		valueType: "string"
	},
	{
		type: "checkboxCards",
		component: CheckboxCardsWidget,
		valueType: "array"
	},
	{
		type: "time",
		component: TimeWidget,
		valueType: "string"
	},
	{
		type: "datetime",
		component: DateTimeWidget,
		valueType: "string"
	},
	{
		type: "timezone",
		component: TimezoneWidget,
		valueType: "string"
	},
	{
		type: "stepper",
		component: StepperWidget,
		valueType: "number"
	},
	{
		type: "matrix",
		component: MatrixWidget,
		valueType: "object"
	},
	{
		type: "permissionMatrix",
		component: PermissionMatrixWidget,
		valueType: "object"
	},
	{
		type: "cardNumber",
		component: CardNumberWidget,
		valueType: "string"
	},
	{
		type: "cardExpiry",
		component: CardExpiryWidget,
		valueType: "string"
	},
	{
		type: "recurrence",
		component: RecurrenceWidget,
		valueType: "string"
	},
	{
		type: "richText",
		component: RichTextWidget,
		valueType: "object"
	},
	{
		type: "location",
		component: LocationWidget,
		valueType: "object"
	},
	{
		type: "color",
		component: ColorWidget,
		valueType: "string"
	},
	{
		type: "weeklyAvailability",
		component: WeeklyAvailabilityWidget,
		valueType: "object"
	},
	{
		type: "signature",
		component: SignatureWidget,
		valueType: "string"
	}
]);
//#endregion
export { defaultWidgets };
