"use client";
import { CARD_EXPIRY_MASK, cardBrandLabel, cardCvcMask, cardNumberMask, digitsOnly, maskedCard } from "../core/card.js";
import { EMPTY_ADDRESS, formatAddressLine } from "../core/order.js";
import { CARD_CVC_ATTRS, CARD_EXPIRY_ATTRS, CARD_NUMBER_ATTRS } from "../dom/card-input.js";
import { useControllableState } from "../react/controllable.js";
import { useCardField } from "../react/use-card-field.js";
import { useCheckout } from "../react/use-checkout.js";
import { FieldRow, INPUT_CLASS, MoneyText } from "./shared.js";
import { LineThumb, TotalsTable } from "./cart.js";
import { createContext, useContext, useId } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { ArrowLeft, Check, CircleCheck, CreditCard, Lock, Truck } from "lucide-react";
import { mergeProps, useDefaultLocale, useDefaultTimeZone, useMask } from "@kitora/primitives/react";
import { Button } from "@kitora/ui/button";
import { Input } from "@kitora/ui/input";
import { TruncatedText } from "@kitora/ui/truncate";
import { Select } from "@kitora/collections/ui";
//#region src/ui/checkout.tsx
const CheckoutContext = /* @__PURE__ */ createContext(null);
/** The `CheckoutApi` shared by the nearest `Checkout.Root`; throws outside one. Use it in your own checkout parts. */
function useCheckoutContext() {
	const api = useContext(CheckoutContext);
	if (!api) throw new Error("Checkout parts must sit inside <Checkout.Root>");
	return api;
}
/** Step labels; pass your own for other words or locales. */
const STEP_LABELS = {
	address: "Address",
	shipping: "Shipping",
	payment: "Payment",
	review: "Review",
	confirmation: "Done"
};
function CheckoutFrame({ api, children, className }) {
	return /* @__PURE__ */ jsx(CheckoutContext.Provider, {
		value: api,
		children: /* @__PURE__ */ jsx("div", {
			"data-step": api.step,
			"data-busy": api.busy ?? void 0,
			className: cn("flex flex-col gap-4", className),
			children
		})
	});
}
function OwnedCheckoutRoot({ children, className, ...options }) {
	const api = useCheckout(options);
	return /* @__PURE__ */ jsx(CheckoutFrame, {
		api,
		className,
		children
	});
}
/** The checkout root: shares a `CheckoutApi` with the parts inside, from the `checkout` you pass or from its own `useCheckout`. */
function Root(props) {
	if (props.checkout) return /* @__PURE__ */ jsx(CheckoutFrame, {
		api: props.checkout,
		className: props.className,
		children: props.children
	});
	return /* @__PURE__ */ jsx(OwnedCheckoutRoot, { ...props });
}
/** The step nav of a checkout: one button per step, disabled until every step before it is complete. */
function Steps({ labels = STEP_LABELS, className }) {
	const { steps, step, canEnter, go, order } = useCheckoutContext();
	const current = steps.indexOf(step);
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "Checkout steps",
		className,
		children: /* @__PURE__ */ jsx("ol", {
			className: "flex items-center gap-1 text-[12px]",
			children: steps.map((s, i) => {
				const done = i < current || order !== null && s !== "confirmation" || order !== null && s === "confirmation";
				const active = s === step;
				return /* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-1",
					children: [i > 0 ? /* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: cn("h-px w-4 sm:w-6", i <= current ? "bg-primary" : "bg-border")
					}) : null, /* @__PURE__ */ jsxs("button", {
						type: "button",
						disabled: !canEnter(s) || active,
						"aria-current": active ? "step" : void 0,
						"data-state": active ? "active" : done ? "done" : "todo",
						onClick: () => go(s),
						className: cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "bg-primary text-primary-foreground" : done ? "text-foreground hover:bg-muted" : "text-muted-foreground", "disabled:cursor-default"),
						children: [/* @__PURE__ */ jsx("span", {
							className: cn("grid size-4 place-items-center rounded-full text-[10px] tabular-nums", active ? "bg-primary-foreground/20" : done ? "bg-primary text-primary-foreground" : "border"),
							children: done && !active ? /* @__PURE__ */ jsx(Check, { className: "size-2.5" }) : i + 1
						}), /* @__PURE__ */ jsx("span", {
							className: "hidden sm:inline",
							children: labels[s]
						})]
					})]
				}, s);
			})
		})
	});
}
/** A short country list for the address form; pass your own through `countries`. */
const DEFAULT_COUNTRIES = [
	{
		code: "US",
		name: "United States"
	},
	{
		code: "CA",
		name: "Canada"
	},
	{
		code: "GB",
		name: "United Kingdom"
	},
	{
		code: "DE",
		name: "Germany"
	},
	{
		code: "FR",
		name: "France"
	},
	{
		code: "IN",
		name: "India"
	},
	{
		code: "JP",
		name: "Japan"
	},
	{
		code: "AU",
		name: "Australia"
	}
];
const ADDRESS_LABELS = {
	name: "Full name",
	email: "Email",
	line1: "Address",
	line2: "Apartment, suite (optional)",
	city: "City",
	region: "State / region",
	postalCode: "ZIP / postal code",
	country: "Country",
	phone: "Phone (optional)"
};
const ADDRESS_AUTOCOMPLETE = {
	name: "name",
	email: "email",
	line1: "address-line1",
	line2: "address-line2",
	city: "address-level2",
	region: "address-level1",
	postalCode: "postal-code",
	country: "country",
	phone: "tel"
};
/** The address form fields, controlled or not. Use alone or through `Checkout.Address`. */
function AddressFields({ value: valueProp, defaultValue, onChange, errors = {}, countries = DEFAULT_COUNTRIES, className }) {
	const [value, setValue] = useControllableState({
		value: valueProp,
		defaultValue: defaultValue ?? EMPTY_ADDRESS,
		onChange
	});
	const base = useId();
	const field = (name, extra) => {
		const id = `${base}-${name}`;
		const error = errors[name];
		return /* @__PURE__ */ jsx(FieldRow, {
			label: ADDRESS_LABELS[name],
			htmlFor: id,
			error,
			className: extra?.className,
			children: /* @__PURE__ */ jsx(Input, {
				id,
				type: extra?.type ?? "text",
				autoComplete: ADDRESS_AUTOCOMPLETE[name],
				value: value[name] ?? "",
				"aria-invalid": error ? true : void 0,
				"aria-describedby": error ? `${id}-error` : void 0,
				onChange: (e) => setValue({
					...value,
					[name]: e.target.value
				}),
				className: INPUT_CLASS
			})
		});
	};
	const countryId = `${base}-country`;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("grid grid-cols-6 gap-x-2 gap-y-2.5", className),
		children: [
			field("name", { className: "col-span-6 sm:col-span-3" }),
			field("email", {
				className: "col-span-6 sm:col-span-3",
				type: "email"
			}),
			field("line1", { className: "col-span-6" }),
			field("line2", { className: "col-span-6" }),
			field("city", { className: "col-span-6 sm:col-span-2" }),
			field("region", { className: "col-span-3 sm:col-span-2" }),
			field("postalCode", { className: "col-span-3 sm:col-span-2" }),
			/* @__PURE__ */ jsx(FieldRow, {
				label: ADDRESS_LABELS.country,
				htmlFor: countryId,
				error: errors.country,
				className: "col-span-6 sm:col-span-3",
				children: /* @__PURE__ */ jsx(Select.Root, {
					id: countryId,
					items: countries.map((c) => ({
						id: c.code,
						label: c.name
					})),
					value: value.country,
					onChange: (code) => setValue({
						...value,
						country: countries.find((c) => c.code === code)?.code ?? value.country
					}),
					placeholder: value.country,
					"aria-label": ADDRESS_LABELS.country,
					"aria-describedby": errors.country ? `${countryId}-error` : void 0,
					invalid: Boolean(errors.country),
					children: ({ rows }) => /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Select.Trigger, {
						className: "w-full text-[13px]",
						children: [/* @__PURE__ */ jsx(Select.Value, {}), /* @__PURE__ */ jsx(Select.Icon, {})]
					}), /* @__PURE__ */ jsx(Select.Popup, { children: /* @__PURE__ */ jsx(Select.Options, { rows }) })] })
				})
			}),
			field("phone", {
				className: "col-span-6 sm:col-span-3",
				type: "tel"
			})
		]
	});
}
/** Shipping choices as a radiogroup of cards, controlled or not. */
function ShippingOptions({ options, value: valueProp, defaultValue, onChange, className, classNames, renderOption }) {
	const [value, setValue] = useControllableState({
		value: valueProp,
		defaultValue: defaultValue ?? null,
		onChange: (id) => id !== null && onChange?.(id)
	});
	const name = useId();
	return /* @__PURE__ */ jsx("div", {
		role: "radiogroup",
		"aria-label": "Shipping method",
		className: cn("flex flex-col gap-1.5", className, classNames?.root),
		children: options.map((o) => {
			const checked = o.id === value;
			return /* @__PURE__ */ jsxs("label", {
				"data-checked": checked || void 0,
				className: cn("flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 transition-colors hover:bg-muted/50 has-focus-visible:ring-2 has-focus-visible:ring-ring", checked && "border-primary bg-primary/5", classNames?.option),
				children: [/* @__PURE__ */ jsx("input", {
					type: "radio",
					name,
					value: o.id,
					checked,
					onChange: () => setValue(o.id),
					className: "size-3.5 accent-primary"
				}), renderOption ? renderOption(o, checked) : /* @__PURE__ */ jsx(DefaultShippingOption, {
					option: o,
					priceClassName: classNames?.price
				})]
			}, o.id);
		})
	});
}
function DefaultShippingOption({ option: o, priceClassName }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(Truck, {
			className: "size-4 shrink-0 text-muted-foreground",
			"aria-hidden": true
		}),
		/* @__PURE__ */ jsxs("span", {
			className: "min-w-0 flex-1",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "block text-[13px] font-medium",
				children: [o.label, o.carrier ? /* @__PURE__ */ jsx("span", {
					className: "ml-1.5 text-[11px] font-normal text-muted-foreground",
					children: o.carrier
				}) : null]
			}), /* @__PURE__ */ jsx("span", {
				className: "block text-[12px] text-muted-foreground",
				children: o.eta
			})]
		}),
		/* @__PURE__ */ jsx("span", {
			className: cn("text-[13px] font-medium", priceClassName),
			children: o.price.amount === 0 ? /* @__PURE__ */ jsx("span", {
				className: "text-emerald-700 dark:text-emerald-400",
				children: "Free"
			}) : /* @__PURE__ */ jsx(MoneyText, { value: o.price })
		})
	] });
}
const BRAND_MARK = {
	visa: "VISA",
	mastercard: "MC",
	amex: "AMEX",
	discover: "DISC",
	unknown: ""
};
/** A tiny brand chip next to the number. */
function CardBrandMark({ brand, className }) {
	if (brand === "unknown") return /* @__PURE__ */ jsx(CreditCard, {
		className: cn("size-4 text-muted-foreground", className),
		"aria-hidden": true
	});
	return /* @__PURE__ */ jsx("span", {
		"aria-label": cardBrandLabel(brand),
		className: cn("rounded-[3px] border bg-background px-1 py-px font-mono text-[9px] font-bold tracking-wider text-foreground/80", className),
		children: BRAND_MARK[brand]
	});
}
/**
* The card inputs (number, expiry, CVC, name) bound to a `useCardField` api.
* The inputs have no `name` and `cc-*` autocomplete, so no form post or
* restore carries the number; the digits live only in the hook's state.
* Number, expiry and CVC type through the primitives' `useMask` with the
* brand's grouping, so editing in the middle keeps the caret where it was.
*/
function CardField({ field, className }) {
	const base = useId();
	const number = useMask({
		mask: cardNumberMask,
		value: digitsOnly(field.values.number),
		onValueChange: (raw) => field.setField("number", raw)
	}).inputProps;
	const expiry = useMask({
		mask: CARD_EXPIRY_MASK,
		value: digitsOnly(field.values.expiry),
		onValueChange: (raw) => field.setField("expiry", raw)
	}).inputProps;
	const cvc = useMask({
		mask: cardCvcMask(field.brand),
		value: field.values.cvc,
		onValueChange: (raw) => field.setField("cvc", raw)
	}).inputProps;
	const ids = {
		number: `${base}-number`,
		expiry: `${base}-exp`,
		cvc: `${base}-cvc`,
		name: `${base}-name`
	};
	const described = (id, error) => error ? `${id}-error` : void 0;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("grid grid-cols-2 gap-x-2 gap-y-2.5", className),
		"data-brand": field.brand,
		children: [
			/* @__PURE__ */ jsx(FieldRow, {
				label: "Card number",
				htmlFor: ids.number,
				error: field.errorFor("number"),
				className: "col-span-2",
				children: /* @__PURE__ */ jsxs("div", {
					className: "relative",
					children: [/* @__PURE__ */ jsx(Input, {
						id: ids.number,
						...CARD_NUMBER_ATTRS,
						...mergeProps(number, { onBlur: () => field.touch("number") }),
						placeholder: "1234 1234 1234 1234",
						"aria-invalid": field.errorFor("number") ? true : void 0,
						"aria-describedby": described(ids.number, field.errorFor("number")),
						className: cn(INPUT_CLASS, "pr-12 font-mono tabular-nums")
					}), /* @__PURE__ */ jsx(CardBrandMark, {
						brand: field.brand,
						className: "absolute top-1/2 right-2 -translate-y-1/2"
					})]
				})
			}),
			/* @__PURE__ */ jsx(FieldRow, {
				label: "Expiry",
				htmlFor: ids.expiry,
				error: field.errorFor("expiry"),
				children: /* @__PURE__ */ jsx(Input, {
					id: ids.expiry,
					...CARD_EXPIRY_ATTRS,
					...mergeProps(expiry, { onBlur: () => field.touch("expiry") }),
					placeholder: "MM / YY",
					"aria-invalid": field.errorFor("expiry") ? true : void 0,
					"aria-describedby": described(ids.expiry, field.errorFor("expiry")),
					className: cn(INPUT_CLASS, "font-mono tabular-nums")
				})
			}),
			/* @__PURE__ */ jsx(FieldRow, {
				label: "Security code",
				htmlFor: ids.cvc,
				error: field.errorFor("cvc"),
				children: /* @__PURE__ */ jsx(Input, {
					id: ids.cvc,
					...CARD_CVC_ATTRS,
					placeholder: field.brand === "amex" ? "4 digits" : "3 digits",
					...mergeProps(cvc, { onBlur: () => field.touch("cvc") }),
					"aria-invalid": field.errorFor("cvc") ? true : void 0,
					"aria-describedby": described(ids.cvc, field.errorFor("cvc")),
					className: cn(INPUT_CLASS, "font-mono tabular-nums")
				})
			}),
			/* @__PURE__ */ jsx(FieldRow, {
				label: "Name on card",
				htmlFor: ids.name,
				error: field.errorFor("name"),
				className: "col-span-2",
				children: /* @__PURE__ */ jsx(Input, {
					id: ids.name,
					autoComplete: "cc-name",
					value: field.values.name,
					"aria-invalid": field.errorFor("name") ? true : void 0,
					"aria-describedby": described(ids.name, field.errorFor("name")),
					onChange: (e) => field.setField("name", e.target.value),
					onBlur: () => field.touch("name"),
					className: INPUT_CLASS
				})
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "col-span-2 flex items-center gap-1.5 text-[11px] text-muted-foreground",
				children: [/* @__PURE__ */ jsx(Lock, {
					className: "size-3",
					"aria-hidden": true
				}), " Sent once to the payment provider for a token. Never stored here."]
			})
		]
	});
}
function StepActions({ children, onBack }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center justify-between gap-2 border-t pt-3",
		children: [onBack ? /* @__PURE__ */ jsxs(Button, {
			type: "button",
			size: "sm",
			variant: "ghost",
			onClick: onBack,
			children: [/* @__PURE__ */ jsx(ArrowLeft, {}), " Back"]
		}) : /* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsx("div", {
			className: "flex items-center gap-2",
			children
		})]
	});
}
/** The checkout's last error (a failed quote or order), as an alert; nothing when there is none. */
function StepError() {
	const { error } = useCheckoutContext();
	return error ? /* @__PURE__ */ jsx("p", {
		role: "alert",
		className: "rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-[12px] text-destructive",
		children: error
	}) : null;
}
/** The address step of a checkout: the address fields and Continue, which fetches shipping quotes. */
function AddressStep({ countries }) {
	const c = useCheckoutContext();
	const submit = (e) => {
		e.preventDefault();
		c.submitAddress();
	};
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		noValidate: true,
		className: "flex flex-col gap-3",
		"aria-label": "Shipping address",
		children: [
			/* @__PURE__ */ jsx(AddressFields, {
				value: c.state.address,
				onChange: c.setAddress,
				errors: c.addressErrors,
				countries
			}),
			/* @__PURE__ */ jsx(StepError, {}),
			/* @__PURE__ */ jsx(StepActions, { children: /* @__PURE__ */ jsx(Button, {
				type: "submit",
				size: "sm",
				disabled: c.busy === "quoting",
				children: c.busy === "quoting" ? "Getting rates…" : "Continue"
			}) })
		]
	});
}
/** The shipping step of a checkout: the quoted options and Continue to payment. */
function ShippingStep() {
	const c = useCheckoutContext();
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-3",
		children: [/* @__PURE__ */ jsx(ShippingOptions, {
			options: c.state.shippingOptions,
			value: c.state.shippingOptionId,
			onChange: c.chooseShipping
		}), /* @__PURE__ */ jsx(StepActions, {
			onBack: c.back,
			children: /* @__PURE__ */ jsx(Button, {
				size: "sm",
				onClick: c.next,
				disabled: !c.isComplete("shipping"),
				children: "Continue to payment"
			})
		})]
	});
}
/** The payment step of a checkout: the card field, which tokenizes the card and moves on to review. */
function PaymentStep(props) {
	const c = useCheckoutContext();
	const field = useCardField({
		...props,
		payments: c.payments,
		onTokenized: c.setPayment
	});
	const submit = (e) => {
		e.preventDefault();
		field.tokenize();
	};
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		noValidate: true,
		className: "flex flex-col gap-3",
		"aria-label": "Payment",
		children: [
			c.state.payment ? /* @__PURE__ */ jsxs("p", {
				className: "flex items-center gap-2 rounded-md border bg-muted/40 px-2.5 py-1.5 text-[12px]",
				children: [
					/* @__PURE__ */ jsx(CardBrandMark, { brand: c.state.payment.card.brand }),
					" Using ",
					maskedCard(c.state.payment.card),
					". Enter a new card to replace it."
				]
			}) : null,
			/* @__PURE__ */ jsx(CardField, { field }),
			field.submitError ? /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-[12px] text-destructive",
				children: field.submitError
			}) : null,
			/* @__PURE__ */ jsxs(StepActions, {
				onBack: c.back,
				children: [c.state.payment ? /* @__PURE__ */ jsxs(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					onClick: c.next,
					children: ["Keep ", maskedCard(c.state.payment.card)]
				}) : null, /* @__PURE__ */ jsx(Button, {
					type: "submit",
					size: "sm",
					disabled: field.pending,
					children: field.pending ? "Securing card…" : "Review order"
				})]
			})
		]
	});
}
function ReviewRow({ label, children, onEdit }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-start gap-3 py-2 text-[13px]",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "w-20 shrink-0 text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ jsx("span", {
				className: "min-w-0 flex-1",
				children
			}),
			onEdit ? /* @__PURE__ */ jsxs(Button, {
				type: "button",
				variant: "link",
				size: "xs",
				onClick: onEdit,
				className: "text-[12px]",
				children: ["Edit", /* @__PURE__ */ jsxs("span", {
					className: "sr-only",
					children: [" ", label]
				})]
			}) : null
		]
	});
}
/** The review step of a checkout: contact, address, shipping and card rows with edit links, and the place-order button. */
function ReviewStep({ placeLabel }) {
	const c = useCheckoutContext();
	const { address, payment } = c.state;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "divide-y rounded-lg border px-3",
				children: [
					/* @__PURE__ */ jsxs(ReviewRow, {
						label: "Contact",
						onEdit: () => c.go("address"),
						children: [
							address.name,
							" · ",
							address.email
						]
					}),
					/* @__PURE__ */ jsx(ReviewRow, {
						label: "Ship to",
						onEdit: () => c.go("address"),
						children: formatAddressLine(address)
					}),
					c.shipping ? /* @__PURE__ */ jsxs(ReviewRow, {
						label: "Method",
						onEdit: () => c.go("shipping"),
						children: [
							c.shipping.label,
							" · ",
							c.shipping.eta
						]
					}) : null,
					payment ? /* @__PURE__ */ jsx(ReviewRow, {
						label: "Payment",
						onEdit: () => c.go("payment"),
						children: /* @__PURE__ */ jsxs("span", {
							className: "inline-flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ jsx(CardBrandMark, { brand: payment.card.brand }),
								" ",
								maskedCard(payment.card),
								" · exp ",
								String(payment.card.expMonth).padStart(2, "0"),
								"/",
								String(payment.card.expYear).slice(-2)
							]
						})
					}) : null
				]
			}),
			/* @__PURE__ */ jsx(StepError, {}),
			/* @__PURE__ */ jsx(StepActions, {
				onBack: c.back,
				children: /* @__PURE__ */ jsx(Button, {
					size: "sm",
					onClick: () => void c.placeOrder(),
					disabled: c.busy === "placing",
					children: c.busy === "placing" ? "Placing order…" : placeLabel ?? /* @__PURE__ */ jsxs(Fragment, { children: ["Pay ", /* @__PURE__ */ jsx(MoneyText, { value: c.totals.total })] })
				})
			})
		]
	});
}
/** The confirmation step of a checkout: shown once the order is placed, with the order summary and Start over. */
function Confirmation({ children, onDone }) {
	const { order, reset } = useCheckoutContext();
	if (!order) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-3",
		role: "status",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2.5",
				children: [/* @__PURE__ */ jsx(CircleCheck, {
					className: "size-6 text-emerald-600 dark:text-emerald-400",
					"aria-hidden": true
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("p", {
					className: "text-[14px] font-semibold",
					children: [
						"Order ",
						order.number,
						" confirmed"
					]
				}), /* @__PURE__ */ jsxs("p", {
					className: "text-[12px] text-muted-foreground",
					children: [
						"A receipt is on its way to ",
						order.address?.email ?? "you",
						"."
					]
				})] })]
			}),
			children ? children(order) : /* @__PURE__ */ jsx(OrderSummary, { order }),
			/* @__PURE__ */ jsx("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ jsx(Button, {
					size: "sm",
					variant: "outline",
					onClick: onDone ?? reset,
					children: "Start over"
				})
			})
		]
	});
}
/** The order sidebar: read-only lines and the live totals (the placed order's once confirmed). `cart` defaults to the checkout's. */
function Summary({ cart: cartProp, className }) {
	const c = useCheckoutContext();
	const cart = cartProp ?? c.cart;
	const shippingPending = !c.state.skipped.includes("shipping") && !c.shipping;
	return /* @__PURE__ */ jsxs("aside", {
		"aria-label": "Order summary",
		className: cn("flex flex-col gap-3 rounded-xl border bg-muted/30 p-3", className),
		children: [/* @__PURE__ */ jsx("ul", {
			className: "flex flex-col gap-2",
			children: cart.lines.map((l) => /* @__PURE__ */ jsxs("li", {
				className: "flex items-center gap-2.5 text-[13px]",
				children: [
					/* @__PURE__ */ jsxs("span", {
						className: "relative",
						children: [/* @__PURE__ */ jsx(LineThumb, {
							line: l,
							className: "size-9 text-[16px]"
						}), /* @__PURE__ */ jsx("span", {
							className: "absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full bg-foreground/80 text-[10px] font-semibold text-background tabular-nums",
							children: l.quantity
						})]
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ jsx(TruncatedText, {
							measure: "rest",
							className: "block font-medium",
							children: l.name
						}), l.variant ? /* @__PURE__ */ jsx(TruncatedText, {
							measure: "rest",
							className: "block text-[11px] text-muted-foreground",
							children: l.variant
						}) : null]
					}),
					/* @__PURE__ */ jsx(MoneyText, { value: {
						amount: l.unitPrice.amount * l.quantity,
						currency: l.unitPrice.currency
					} })
				]
			}, l.id))
		}), /* @__PURE__ */ jsx(TotalsTable, {
			totals: c.order?.totals ?? c.totals,
			shippingPending: shippingPending && !c.order,
			couponCode: cart.coupon?.code,
			className: "border-t pt-2"
		})]
	});
}
/** The current step's part, for layouts that just want "whatever step we are on". */
function CurrentStep({ countries, now }) {
	const { step } = useCheckoutContext();
	switch (step) {
		case "address": return /* @__PURE__ */ jsx(AddressStep, { countries });
		case "shipping": return /* @__PURE__ */ jsx(ShippingStep, {});
		case "payment": return /* @__PURE__ */ jsx(PaymentStep, { now });
		case "review": return /* @__PURE__ */ jsx(ReviewStep, {});
		case "confirmation": return /* @__PURE__ */ jsx(Confirmation, {});
	}
}
/** Checkout parts, for building your own flow. */
const Checkout = {
	Root,
	Steps,
	Address: AddressStep,
	Shipping: ShippingStep,
	Payment: PaymentStep,
	Review: ReviewStep,
	Confirmation,
	Summary,
	CurrentStep,
	Error: StepError
};
/** The preset: step nav, the current step and the summary sidebar, from the parts above. */
function CheckoutFlow({ cart, adapters, tax, defaultAddress, onPlaced, className, now }) {
	const checkout = useCheckout({
		cart,
		adapters,
		tax,
		defaultAddress,
		onPlaced
	});
	return /* @__PURE__ */ jsxs(Checkout.Root, {
		checkout,
		className,
		children: [/* @__PURE__ */ jsx(Checkout.Steps, {}), /* @__PURE__ */ jsxs("div", {
			className: "grid gap-4 md:grid-cols-[minmax(0,1fr)_280px]",
			children: [/* @__PURE__ */ jsxs("section", {
				"aria-label": STEP_LABELS[checkout.step],
				className: "min-w-0",
				children: [/* @__PURE__ */ jsx("h3", {
					className: "mb-3 text-[14px] font-semibold tracking-tight",
					children: checkout.step === "confirmation" ? "Thank you" : STEP_LABELS[checkout.step]
				}), /* @__PURE__ */ jsx(Checkout.CurrentStep, { now })]
			}), /* @__PURE__ */ jsx(Checkout.Summary, { cart })]
		})]
	});
}
/** A placed order: header, lines, ship-to and payment, totals. */
function OrderSummary({ order, className, classNames, locale }) {
	const placedLocale = useDefaultLocale(locale);
	const timeZone = useDefaultTimeZone();
	const placed = new Date(order.placedAt).toLocaleString(placedLocale, {
		dateStyle: "medium",
		timeStyle: "short",
		timeZone
	});
	return /* @__PURE__ */ jsxs("section", {
		"aria-label": `Order ${order.number}`,
		className: cn("flex flex-col gap-3 rounded-xl border bg-card p-3", className, classNames?.root),
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: cn("flex flex-wrap items-baseline justify-between gap-2", classNames?.header),
				children: [/* @__PURE__ */ jsxs("span", {
					className: "text-[13px] font-semibold",
					children: ["Order ", order.number]
				}), /* @__PURE__ */ jsxs("span", {
					className: "text-[12px] text-muted-foreground tabular-nums",
					children: [
						placed,
						" · ",
						/* @__PURE__ */ jsx("span", {
							className: "rounded bg-emerald-500/12 px-1.5 py-0.5 font-medium text-emerald-700 capitalize dark:text-emerald-400",
							children: order.status
						})
					]
				})]
			}),
			/* @__PURE__ */ jsx("ul", {
				className: cn("divide-y text-[13px]", classNames?.lines),
				children: order.lines.map((l) => /* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-2.5 py-1.5",
					children: [
						/* @__PURE__ */ jsx(LineThumb, {
							line: l,
							className: "size-8 text-[15px]"
						}),
						/* @__PURE__ */ jsxs(TruncatedText, {
							measure: "rest",
							className: "flex-1",
							children: [l.name, l.variant ? /* @__PURE__ */ jsxs("span", {
								className: "text-muted-foreground",
								children: [" · ", l.variant]
							}) : null]
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "text-muted-foreground tabular-nums",
							children: ["× ", l.quantity]
						}),
						/* @__PURE__ */ jsx(MoneyText, {
							value: {
								amount: l.unitPrice.amount * l.quantity,
								currency: l.unitPrice.currency
							},
							className: "w-20 text-right"
						})
					]
				}, l.id))
			}),
			/* @__PURE__ */ jsxs("dl", {
				className: cn("grid gap-x-4 gap-y-1 text-[12px] sm:grid-cols-2", classNames?.meta),
				children: [order.address ? /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
					className: "text-muted-foreground",
					children: "Ship to"
				}), /* @__PURE__ */ jsx("dd", { children: formatAddressLine(order.address) })] }) : null, /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
					className: "text-muted-foreground",
					children: "Paid with"
				}), /* @__PURE__ */ jsxs("dd", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ jsx(CardBrandMark, { brand: order.payment.brand }),
						" ",
						maskedCard(order.payment),
						order.shipping ? /* @__PURE__ */ jsxs("span", {
							className: "text-muted-foreground",
							children: ["· ", order.shipping.label]
						}) : null
					]
				})] })]
			}),
			/* @__PURE__ */ jsx(TotalsTable, {
				totals: order.totals,
				couponCode: order.couponCode,
				className: cn("border-t pt-2", classNames?.totals)
			})
		]
	});
}
//#endregion
export { AddressFields, CardBrandMark, CardField, Checkout, CheckoutFlow, DEFAULT_COUNTRIES, OrderSummary, STEP_LABELS, ShippingOptions, useCheckoutContext };
