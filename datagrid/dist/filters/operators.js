//#region src/filters/operators.ts
/** Value arity: 0 = no value (isNull / isNotNull), 1 = single, 2 = range. */
const operatorArity = {
	eq: 1,
	neq: 1,
	contains: 1,
	notContains: 1,
	startsWith: 1,
	endsWith: 1,
	gt: 1,
	gte: 1,
	lt: 1,
	lte: 1,
	between: 2,
	in: 1,
	notIn: 1,
	isNull: 0,
	isNotNull: 0,
	is: 1,
	isNot: 1
};
/** The display label of each filter operator, as pills and the operator picker show it. */
const operatorLabel = {
	eq: "is",
	neq: "is not",
	contains: "contains",
	notContains: "does not contain",
	startsWith: "starts with",
	endsWith: "ends with",
	gt: ">",
	gte: "≥",
	lt: "<",
	lte: "≤",
	between: "between",
	in: "is any of",
	notIn: "is none of",
	isNull: "is empty",
	isNotNull: "is not empty",
	is: "is",
	isNot: "is not"
};
/** Default operator allowlist per field type, in display order. */
const defaultOperatorsForType = {
	text: [
		"contains",
		"eq",
		"neq",
		"startsWith",
		"endsWith",
		"isNull",
		"isNotNull"
	],
	number: [
		"eq",
		"neq",
		"gt",
		"gte",
		"lt",
		"lte",
		"isNull",
		"isNotNull"
	],
	boolean: ["is"],
	select: [
		"eq",
		"neq",
		"in",
		"notIn"
	],
	"multi-select": ["in", "notIn"],
	relation: [
		"eq",
		"neq",
		"in",
		"notIn"
	],
	"relation-multi": ["in", "notIn"],
	date: [
		"eq",
		"gt",
		"gte",
		"lt",
		"lte"
	],
	"date-range": ["between"]
};
/**
* Smart-default operator picked when adding a new filter. A date starts on
* "≥" ("from this day on"), the common question; its "is" means "on this
* calendar day" (a day range, see `dayBounds`), not the exact instant.
*/
const smartDefaultOperator = {
	text: "contains",
	number: "eq",
	boolean: "is",
	select: "in",
	"multi-select": "in",
	relation: "eq",
	"relation-multi": "in",
	date: "gte",
	"date-range": "between"
};
/**
* The operator a new filter on this field starts with: the type's smart
* default when the field's operator list allows it, else the first operator
* the field allows (a field limited to `['lt']` starts on `<`, never on an
* operator its own picker cannot show).
*/
function defaultOperatorForField(type, override) {
	const allowed = operatorsForField(type, override);
	const smart = smartDefaultOperator[type];
	return allowed.includes(smart) ? smart : allowed[0] ?? smart;
}
/** The operators a field offers: its own `operators` list when non-empty, else the defaults for its type. */
function operatorsForField(type, override) {
	if (override && override.length > 0) return override;
	return defaultOperatorsForType[type];
}
//#endregion
export { defaultOperatorForField, defaultOperatorsForType, operatorArity, operatorLabel, operatorsForField, smartDefaultOperator };
