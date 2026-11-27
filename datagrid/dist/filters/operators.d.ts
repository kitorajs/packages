import { FilterFieldType, FilterOperator } from "../types.js";
//#region src/filters/operators.d.ts
/** Value arity: 0 = no value (isNull / isNotNull), 1 = single, 2 = range. */
export declare const operatorArity: Record<FilterOperator, 0 | 1 | 2>;
/** The display label of each filter operator, as pills and the operator picker show it. */
export declare const operatorLabel: Record<FilterOperator, string>;
/** Default operator allowlist per field type, in display order. */
export declare const defaultOperatorsForType: Record<FilterFieldType, FilterOperator[]>;
/**
 * Smart-default operator picked when adding a new filter. A date starts on
 * "≥" ("from this day on"), the common question; its "is" means "on this
 * calendar day" (a day range, see `dayBounds`), not the exact instant.
 */
export declare const smartDefaultOperator: Record<FilterFieldType, FilterOperator>;
/**
 * The operator a new filter on this field starts with: the type's smart
 * default when the field's operator list allows it, else the first operator
 * the field allows (a field limited to `['lt']` starts on `<`, never on an
 * operator its own picker cannot show).
 */
export declare function defaultOperatorForField(type: FilterFieldType, override?: FilterOperator[]): FilterOperator;
/** The operators a field offers: its own `operators` list when non-empty, else the defaults for its type. */
export declare function operatorsForField(type: FilterFieldType, override?: FilterOperator[]): FilterOperator[];
//#endregion