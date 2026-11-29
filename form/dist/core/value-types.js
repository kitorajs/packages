//#region src/core/value-types.ts
/** Kinds of value a field node holds. Canonical list for registries and decoders. */
const VALUE_KINDS = [
	"string",
	"number",
	"boolean",
	"date",
	"object",
	"array",
	"unknown"
];
/** Value kind of every shipped widget type. A type missing here decodes as text. */
const FIELD_VALUE_KINDS = {
	text: "string",
	email: "string",
	password: "string",
	secret: "string",
	tel: "string",
	url: "string",
	textarea: "string",
	select: "string",
	radio: "string",
	segmented: "string",
	combobox: "string",
	asyncSelect: "string",
	otp: "string",
	codec: "string",
	merge: "string",
	connection: "string",
	number: "number",
	slider: "number",
	checkbox: "boolean",
	switch: "boolean",
	date: "date",
	dateRange: "object",
	money: "object",
	phone: "object",
	address: "object",
	measure: "object",
	localized: "object",
	tags: "array",
	file: "array",
	keyValue: "array",
	multiSelect: "array",
	checkboxGroup: "array",
	asyncMultiSelect: "array",
	radioCards: "string",
	checkboxCards: "array",
	time: "string",
	datetime: "string",
	timezone: "string",
	cardNumber: "string",
	cardExpiry: "string",
	recurrence: "string",
	stepper: "number",
	matrix: "object",
	permissionMatrix: "object",
	richText: "object",
	location: "object",
	color: "string",
	captcha: "string",
	weeklyAvailability: "object",
	signature: "string"
};
/**
* Kinds of the leaves INSIDE an object/array-valued widget that are not text
* (`price.amount` is a number, `files.0.size` too); every other leaf is text.
* Keyed by widget type, then by the leaf's last key.
*/
const FIELD_LEAF_KINDS = {
	money: { amount: "number" },
	measure: { value: "number" },
	file: { size: "number" },
	richText: {
		level: "number",
		start: "number"
	},
	location: {
		lat: "number",
		lng: "number"
	},
	signature: {
		x: "number",
		y: "number"
	}
};
//#endregion
export { FIELD_LEAF_KINDS, FIELD_VALUE_KINDS, VALUE_KINDS };
