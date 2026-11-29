"use client";
import { regionName } from "../core/messages.js";
import { fieldNodeFrom } from "../core/model/jsx.js";
import { parseNumberInput } from "../core/number.js";
import { ModelOnlyContext, ModelSuppressContext, useFormStore, useResolvedName } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useField, useIsoLayoutEffect, useModelNode, useValue } from "../react/hooks.js";
import { FormGrid, GROUP_TITLE_CLASS } from "./layout.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf, useResolvedHelp } from "./field-help.js";
import { FieldShell, LegendWithAddon, NativeValue, describedBy, labelIdOf } from "./field-shell.js";
import { OptionSelect } from "./option-select.js";
import { inSection } from "./autocomplete.js";
import { fieldOptions } from "./field-options.js";
import { useOverlaySurface } from "./overlay.js";
import { SheetSelect } from "./sheet-select.js";
import { NumberField, SelectField, TextField } from "./fields.js";
import { applyMask } from "@kitora/primitives/core";
import { useCallback, useContext, useId, useRef, useSyncExternalStore } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Input } from "@kitora/ui/input";
//#region src/fields/composites.tsx
/**
* A composite is ONE node in the model (`type: "address"` at `shipping`), like
* `f.address("shipping")` in a definition. Its sub-inputs bind the object's
* keys but register no nodes of their own (ModelSuppressContext); their
* per-key `required` stays the registration rule. Returns whether the
* composite is active (hidden by `visibleIf` → render nothing).
*
* When the composite's path is UNSET while it is active, it is seeded
* from `empty()` (origin programmatic, baseline too — not dirty), so no form
* has to repeat the empty-object literal. Phantom (model-only) rows never seed.
*/
function useCompositeNode(type, p, empty) {
	const store = useFormStore();
	const path = useResolvedName(p.name);
	const modelOnly = useContext(ModelOnlyContext);
	useModelNode(fieldNodeFrom(p.name, {
		type,
		label: typeof p.label === "string" ? p.label : void 0,
		description: typeof p.description === "string" ? p.description : void 0,
		help: p.help,
		required: p.required,
		visibleIf: p.visibleIf,
		disabledIf: p.disabledIf,
		readOnlyIf: p.readOnlyIf,
		whenHidden: p.whenHidden,
		rules: p.rules,
		warn: p.warn,
		local: p.local
	}));
	const subscribe = useCallback((cb) => store.subscribe(path, cb), [store, path]);
	const getSnapshot = useCallback(() => store.getState(path).active, [store, path]);
	const active = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	const latestEmpty = useRef(empty);
	latestEmpty.current = empty;
	useIsoLayoutEffect(() => {
		if (active && !modelOnly) store.seed(path, latestEmpty.current());
	}, [
		store,
		path,
		active,
		modelOnly
	]);
	return active;
}
const DEFAULT_CURRENCIES = [
	{
		label: "USD",
		value: "USD"
	},
	{
		label: "EUR",
		value: "EUR"
	},
	{
		label: "GBP",
		value: "GBP"
	},
	{
		label: "INR",
		value: "INR"
	}
];
/** Currency of an empty money value when none is given. */
const DEFAULT_CURRENCY = "USD";
/** The empty money value: no amount (never NaN), a currency. */
function emptyMoney(currency = DEFAULT_CURRENCY) {
	return {
		amount: void 0,
		currency
	};
}
/**
* Money: `{ amount: number, currency: string }`. amount + currency side by side;
* in RTL the currency moves to the inline end (left) and the amount stays LTR digits (H22).
*/
function MoneyFieldBase(props) {
	const msg = useMessages();
	const { name, label, required, currencies = DEFAULT_CURRENCIES } = props;
	if (!useCompositeNode("money", props, () => emptyMoney(currencies[0]?.value))) return null;
	if (props.compact) return /* @__PURE__ */ jsx(CompactMoney, {
		name,
		label,
		...labelSlotsOf(props),
		required,
		currencies,
		span: props.span,
		description: props.description
	});
	return /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
		value: true,
		children: /* @__PURE__ */ jsxs(FormGrid, {
			cols: {
				base: 1,
				sm: 3
			},
			children: [/* @__PURE__ */ jsx(NumberField, {
				name: `${name}.amount`,
				label: label ?? msg.t("money.amount"),
				...labelSlotsOf(props),
				required,
				placeholder: "0.00",
				span: { sm: 2 }
			}), /* @__PURE__ */ jsx(SelectField, {
				name: `${name}.currency`,
				label: msg.t("money.currency"),
				options: currencies,
				span: { sm: 1 }
			})]
		})
	});
}
/** Amount as the field's read-only text: the locale's currency format, or the bare number when the code is not ISO 4217. */
function formatMoney(amount, currency, locale) {
	if (amount === void 0) return void 0;
	if (!currency) return String(amount);
	try {
		return new Intl.NumberFormat(locale, {
			style: "currency",
			currency
		}).format(amount);
	} catch {
		return `${amount} ${currency}`;
	}
}
/**
* The compact money control. Its two sub-inputs bind `name.amount` /
* `name.currency` under the composite's ModelSuppressContext like the full
* layout, so validation and posting are identical; only the chrome differs.
* The amount input owns the label and the error; the currency picker is named
* by its own hidden label plus the field's (or the cell's) label.
*/
function CompactMoney({ name, label, required, currencies, span, description, ...slots }) {
	const msg = useMessages();
	const surface = useOverlaySurface();
	const amount = useField(`${name}.amount`, fieldOptions({
		label,
		required
	}, "number"));
	const currency = useField(`${name}.currency`, fieldOptions({}, "select"));
	const shown = typeof amount.value === "number" && Number.isFinite(amount.value) ? amount.value : void 0;
	const code = typeof currency.value === "string" ? currency.value : void 0;
	const currencyLabelId = `${currency.id}-label`;
	const currencyLabelledBy = `${currencyLabelId} ${amount.labelledBy ?? labelIdOf(amount.id)}`;
	const error = amount.error ?? currency.error;
	const disabled = amount.disabled || currency.disabled;
	const postCurrency = /* @__PURE__ */ jsx(NativeValue, {
		name: currency.name,
		value: code
	});
	return /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
		value: true,
		children: /* @__PURE__ */ jsx(FieldShell, {
			hidden: !amount.active,
			readOnly: amount.readOnly,
			htmlFor: amount.id,
			error,
			warning: amount.warning,
			validating: amount.validating,
			label,
			...labelSlotsOf(slots),
			description,
			required: amount.required,
			span,
			readOnlyContent: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ReadOnlyValue, {
				value: formatMoney(shown, code, msg.locale),
				dir: "ltr",
				className: "tabular-nums"
			}), postCurrency] }),
			submitAs: {
				name: amount.name,
				value: shown,
				native: true
			},
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex h-7 min-w-0 items-stretch",
				"data-money-compact": "",
				children: [
					/* @__PURE__ */ jsx(Input, {
						id: amount.id,
						"aria-labelledby": amount.labelledBy,
						name: amount.name,
						type: "number",
						inputMode: "decimal",
						dir: "ltr",
						value: shown ?? "",
						placeholder: "0.00",
						disabled,
						"aria-invalid": error ? true : void 0,
						"aria-describedby": describedBy(amount.id, error, description),
						className: "h-7 min-w-0 flex-1 rounded-e-none text-end tabular-nums",
						onChange: (e) => amount.setValue(parseNumberInput(e.target.value)),
						onBlur: amount.onBlur,
						onFocus: amount.onFocus
					}),
					/* @__PURE__ */ jsx("span", {
						id: currencyLabelId,
						className: "sr-only",
						children: msg.t("money.currency")
					}),
					surface === "sheet" ? /* @__PURE__ */ jsx("div", {
						className: "w-20 shrink-0 [&_button]:h-7 [&_button]:rounded-s-none [&_button]:border-s-0",
						children: /* @__PURE__ */ jsx(SheetSelect, {
							id: currency.id,
							labelledBy: currencyLabelledBy,
							value: code,
							options: currencies,
							onChange: (v) => currency.setValue(v),
							title: msg.t("money.currency"),
							disabled
						})
					}) : /* @__PURE__ */ jsx(OptionSelect, {
						id: currency.id,
						"aria-labelledby": currencyLabelledBy,
						options: currencies,
						value: code,
						onChange: (v) => currency.setValue(v),
						onBlur: currency.onBlur,
						disabled,
						invalid: !!error,
						className: "h-7 w-auto shrink-0 rounded-s-none border-s-0 bg-muted/40 text-[13px] tabular-nums"
					}),
					postCurrency
				]
			})
		})
	});
}
/** The empty measure value: no amount (never NaN), a unit (`""` when none is given). */
function emptyMeasure(unit = "") {
	return {
		value: void 0,
		unit
	};
}
/** Measure: `{ value: number, unit: string }` — weight, dimension, dosage. amount + unit side by side (the money shape, unit-aware). */
function MeasureFieldBase(props) {
	const msg = useMessages();
	const { name, label, required, units, placeholder = "0" } = props;
	if (!useCompositeNode("measure", props, () => emptyMeasure(units[0]?.value))) return null;
	return /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
		value: true,
		children: /* @__PURE__ */ jsxs(FormGrid, {
			cols: {
				base: 1,
				sm: 3
			},
			children: [/* @__PURE__ */ jsx(NumberField, {
				name: `${name}.value`,
				label: label ?? msg.t("unit.value"),
				...labelSlotsOf(props),
				required,
				placeholder,
				span: { sm: 2 }
			}), /* @__PURE__ */ jsx(SelectField, {
				name: `${name}.unit`,
				label: msg.t("unit.unit"),
				options: units,
				span: { sm: 1 }
			})]
		})
	});
}
const DIAL_CODES = [
	{
		label: "🇺🇸 +1",
		value: "+1"
	},
	{
		label: "🇬🇧 +44",
		value: "+44"
	},
	{
		label: "🇮🇳 +91",
		value: "+91"
	},
	{
		label: "🇩🇪 +49",
		value: "+49"
	}
];
/** Dial code of an empty phone value. */
const DEFAULT_DIAL_CODE = "+1";
/** The empty phone value. */
function emptyPhone(country = DEFAULT_DIAL_CODE) {
	return {
		country,
		number: ""
	};
}
/** The mask for a dial code, or none. */
function phoneMaskFor(mask, country) {
	if (mask === void 0 || typeof mask === "string" || typeof mask === "function" || Array.isArray(mask)) return mask;
	return typeof country === "string" ? mask[country] : void 0;
}
/**
* Phone: `{ country: string, number: string }`. Country dial-code + number.
* RTL (H22): the selector sits at the inline START (right in Arabic/Hebrew),
* the number input is left-to-right (`type="tel"` is bidi-isolated).
*
* `mask` (opt-in) formats the number as it is typed, through the
* primitives' `useMask`: one mask (`"(999) 999-9999"`) or one per dial code
* (`{ "+1": "(999) 999-9999", "+44": "9999 999999" }`). The stored number is
* then the raw digits, and the placeholder shows the pattern. Without `mask`
* the number is typed and stored as it is (the default).
*/
function PhoneFieldBase(props) {
	const msg = useMessages();
	const { name, label, required, dialCodes = DIAL_CODES } = props;
	const country = useValue(`${name}.country`);
	const mask = phoneMaskFor(props.mask, country);
	if (!useCompositeNode("phone", props, () => emptyPhone(dialCodes[0]?.value))) return null;
	return /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
		value: true,
		children: /* @__PURE__ */ jsxs(FormGrid, {
			cols: {
				base: 1,
				sm: 3
			},
			children: [/* @__PURE__ */ jsx(SelectField, {
				name: `${name}.country`,
				label: label ?? msg.t("phone.label"),
				...labelSlotsOf(props),
				options: dialCodes,
				span: { sm: 1 }
			}), /* @__PURE__ */ jsx(TextField, {
				name: `${name}.number`,
				label: msg.t("phone.number"),
				type: "tel",
				autoComplete: "tel-national",
				required,
				placeholder: mask ? applyMask("", mask, { showPlaceholder: true }).display : "555 0142",
				mask,
				span: { sm: 2 }
			})]
		})
	});
}
/** ISO 3166 codes of the default country list; names come from `Intl.DisplayNames` in the form's locale. */
const DEFAULT_COUNTRY_CODES = [
	"US",
	"GB",
	"DE",
	"IN",
	"JP"
];
/** Browser autofill token of each address key; `section` prefixes them (`shipping postal-code`). */
const ADDRESS_AUTOCOMPLETE = {
	line1: "address-line1",
	line2: "address-line2",
	city: "address-level2",
	state: "address-level1",
	postalCode: "postal-code"
};
/**
* Per-locale address arrangement (I4). Same canonical value shape
* `{ line1, line2, city, state, postalCode, country }` — only the on-screen
* order, labels, and widths change. A locale omits fields it doesn't use
* (e.g. GB has no state); the canonical key still exists, just isn't shown.
*/
const ADDRESS_LAYOUTS = {
	US: [
		{
			key: "line1",
			label: "address.street",
			span: 6,
			required: true
		},
		{
			key: "line2",
			label: "address.aptSuite",
			span: 6
		},
		{
			key: "city",
			label: "address.city",
			span: 3
		},
		{
			key: "state",
			label: "address.region",
			span: 2
		},
		{
			key: "postalCode",
			label: "address.zip",
			span: 1
		}
	],
	GB: [
		{
			key: "line1",
			label: "address.street",
			span: 6,
			required: true
		},
		{
			key: "line2",
			label: "address.line2",
			span: 6
		},
		{
			key: "city",
			label: "address.town",
			span: 4
		},
		{
			key: "postalCode",
			label: "address.postcode",
			span: 2
		}
	],
	DE: [
		{
			key: "line1",
			label: "address.street",
			span: 6,
			required: true
		},
		{
			key: "line2",
			label: "address.line2",
			span: 6
		},
		{
			key: "postalCode",
			label: "address.postalCode",
			span: 2
		},
		{
			key: "city",
			label: "address.city",
			span: 4
		}
	],
	SA: [
		{
			key: "line1",
			label: "address.street",
			span: 6,
			required: true
		},
		{
			key: "line2",
			label: "address.line2",
			span: 6
		},
		{
			key: "city",
			label: "address.city",
			span: 4
		},
		{
			key: "postalCode",
			label: "address.postalCode",
			span: 2
		}
	],
	JP: [
		{
			key: "postalCode",
			label: "address.postalCode",
			span: 2
		},
		{
			key: "state",
			label: "address.prefecture",
			span: 4
		},
		{
			key: "city",
			label: "address.cityWard",
			span: 6
		},
		{
			key: "line1",
			label: "address.street",
			span: 6,
			required: true
		},
		{
			key: "line2",
			label: "address.building",
			span: 6
		}
	]
};
/**
* Address composite: `{ line1, line2, city, state, postalCode, country }`.
* Field order/labels/widths follow the `locale` (I4) — US default, plus GB/DE/JP.
* The canonical value shape is identical across locales.
*/
function AddressFieldBase(props) {
	const { name, label, required, section } = props;
	const msg = useMessages();
	const countries = props.countries ?? DEFAULT_COUNTRY_CODES.map((code) => ({
		value: code,
		label: regionName(code, msg.locale)
	}));
	const country = useValue(`${name}.country`);
	const locale = props.locale ?? (typeof country === "string" && country in ADDRESS_LAYOUTS ? country : DEFAULT_ADDRESS_LOCALE);
	const layout = ADDRESS_LAYOUTS[locale] ?? ADDRESS_LAYOUTS.US;
	const legendId = useId();
	const resolved = useResolvedHelp({
		name,
		label,
		help: props.help,
		renderHelp: props.renderHelp,
		helpDisplay: props.helpDisplay
	});
	const shown = (n) => n !== void 0 && n !== null && n !== false;
	const addon = resolved.display === "popover" && shown(resolved.node) ? /* @__PURE__ */ jsxs(Fragment, { children: [resolved.node, props.labelAddon] }) : props.labelAddon;
	const hasAddon = shown(addon) || shown(props.labelEnd);
	if (!useCompositeNode("address", props, () => emptyAddress(locale))) return null;
	return /* @__PURE__ */ jsx(ModelSuppressContext.Provider, {
		value: true,
		children: /* @__PURE__ */ jsxs("fieldset", {
			className: "space-y-1.5",
			"aria-labelledby": label && hasAddon ? `${legendId}-text` : void 0,
			children: [
				label ? /* @__PURE__ */ jsx("legend", {
					className: GROUP_TITLE_CLASS,
					children: hasAddon ? /* @__PURE__ */ jsx(LegendWithAddon, {
						textId: `${legendId}-text`,
						addon,
						end: props.labelEnd,
						children: label
					}) : label
				}) : null,
				/* @__PURE__ */ jsxs(FormGrid, {
					cols: {
						base: 1,
						sm: 6
					},
					children: [layout.map((fld) => /* @__PURE__ */ jsx(TextField, {
						name: `${name}.${fld.key}`,
						label: msg.t(fld.label),
						autoComplete: inSection(ADDRESS_AUTOCOMPLETE[fld.key], section),
						required: required && fld.required,
						span: {
							base: "full",
							sm: fld.span
						}
					}, fld.key)), /* @__PURE__ */ jsx(SelectField, {
						name: `${name}.country`,
						label: msg.t("address.country"),
						options: countries,
						span: {
							base: "full",
							sm: 6
						}
					})]
				}),
				resolved.display === "inline" && shown(resolved.node) ? resolved.node : null
			]
		})
	});
}
/** Locale (and so country) of an address when none is given. */
const DEFAULT_ADDRESS_LOCALE = "US";
/** The empty address: every canonical key present (whatever the locale shows), `country` from the locale. */
function emptyAddress(locale = DEFAULT_ADDRESS_LOCALE) {
	return {
		line1: "",
		line2: "",
		city: "",
		state: "",
		postalCode: "",
		country: locale
	};
}
/** An amount + currency composite (`{ amount, currency }`); `MoneyField.empty(currency)` builds its empty value. */
const MoneyField = /* @__PURE__ */ Object.assign(MoneyFieldBase, { empty: emptyMoney });
/** A value + unit composite (`{ value, unit }`) for weights, sizes or doses; `MeasureField.empty(unit)` builds its empty value. */
const MeasureField = /* @__PURE__ */ Object.assign(MeasureFieldBase, { empty: emptyMeasure });
/** A dial code + number composite (`{ country, number }`) with an optional input mask; `PhoneField.empty(code)` builds its empty value. */
const PhoneField = /* @__PURE__ */ Object.assign(PhoneFieldBase, { empty: emptyPhone });
/** A postal address composite whose layout follows the locale or chosen country; `AddressField.empty(locale)` builds its empty value. */
const AddressField = /* @__PURE__ */ Object.assign(AddressFieldBase, { empty: emptyAddress });
//#endregion
export { ADDRESS_LAYOUTS, AddressField, MeasureField, MoneyField, PhoneField };
