"use client";
import { lineTotal } from "../core/cart.js";
import { useControllableState } from "../react/controllable.js";
import { useCart } from "../react/use-cart.js";
import { INPUT_CLASS, MoneyText } from "./shared.js";
import { createContext, useContext, useId, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { Input } from "@kitora/ui/input";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/cart.tsx
const CartContext = /* @__PURE__ */ createContext(null);
/** The `CartApi` shared by the nearest `Cart.Root`; throws outside one. Use it in your own cart parts. */
function useCartContext() {
	const api = useContext(CartContext);
	if (!api) throw new Error("Cart parts must sit inside <Cart.Root>");
	return api;
}
function CartFrame({ api, children, className }) {
	return /* @__PURE__ */ jsx(CartContext.Provider, {
		value: api,
		children: /* @__PURE__ */ jsx("div", {
			"data-empty": api.cart.lines.length === 0 || void 0,
			"data-coupon": api.cart.coupon ? api.cart.coupon.code : void 0,
			className: cn("flex flex-col gap-3", className),
			children
		})
	});
}
function OwnedCartRoot({ children, className, ...options }) {
	const api = useCart(options);
	return /* @__PURE__ */ jsx(CartFrame, {
		api,
		className,
		children
	});
}
/** The cart root: shares a `CartApi` with the parts inside, from the `cart` you pass or from its own `useCart`. */
function Root(props) {
	if (props.cart) return /* @__PURE__ */ jsx(CartFrame, {
		api: props.cart,
		className: props.className,
		children: props.children
	});
	return /* @__PURE__ */ jsx(OwnedCartRoot, { ...props });
}
/** − [n] + with a typed value; clamps to [min, max]. Usable without a cart, controlled or not. */
function QuantityStepper({ value: valueProp, defaultValue, onChange, min = 1, max, label = "Quantity", className, onRemove }) {
	const [value, setValue] = useControllableState({
		value: valueProp,
		defaultValue: defaultValue ?? min,
		onChange
	});
	const [draft, setDraft] = useState(null);
	const atMin = value <= min;
	const atMax = max !== void 0 && value >= max;
	const commit = (raw) => {
		setDraft(null);
		const n = Number.parseInt(raw, 10);
		if (Number.isFinite(n)) setValue(Math.max(min, max === void 0 ? n : Math.min(max, n)));
	};
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": label,
		"data-at-min": atMin || void 0,
		"data-at-max": atMax || void 0,
		className: cn("inline-flex h-7 items-center rounded-md border bg-background", className),
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": atMin && onRemove ? "Remove" : "Decrease",
				disabled: atMin && !onRemove,
				onClick: () => atMin ? onRemove?.() : setValue(value - 1),
				className: "grid h-full w-7 place-items-center text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40",
				children: atMin && onRemove ? /* @__PURE__ */ jsx(Trash2, { className: "size-3" }) : /* @__PURE__ */ jsx(Minus, { className: "size-3" })
			}),
			/* @__PURE__ */ jsx("input", {
				"aria-label": label,
				inputMode: "numeric",
				value: draft ?? String(value),
				onChange: (e) => setDraft(e.target.value.replace(/\D/g, "")),
				onBlur: (e) => commit(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Enter") commit(e.currentTarget.value);
					else if (e.key === "ArrowUp" && !atMax) {
						e.preventDefault();
						setValue(value + 1);
					} else if (e.key === "ArrowDown" && !atMin) {
						e.preventDefault();
						setValue(value - 1);
					}
				},
				className: "h-full w-8 border-x bg-transparent text-center text-[12px] tabular-nums outline-none focus-visible:bg-muted"
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": "Increase",
				disabled: atMax,
				onClick: () => setValue(value + 1),
				className: "grid h-full w-7 place-items-center text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40",
				children: /* @__PURE__ */ jsx(Plus, { className: "size-3" })
			})
		]
	});
}
/** A square thumbnail: an image URL, or an emoji / initial on a tinted tile. */
function LineThumb({ line, className }) {
	const image = line.image ?? "";
	const isUrl = /^(https?:|data:|\/)/.test(image);
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		className: cn("grid size-11 shrink-0 place-items-center overflow-hidden rounded-md border bg-muted text-[20px]", className),
		children: isUrl ? /* @__PURE__ */ jsx("img", {
			src: image,
			alt: "",
			className: "size-full object-cover"
		}) : image || line.name.slice(0, 1)
	});
}
/** One row of a cart: thumbnail, name, variant, unit price, quantity stepper, line total and remove. */
function Line({ line, classNames, readOnly }) {
	const { setQuantity, remove } = useCartContext();
	const atLimit = line.maxQuantity !== void 0 && line.quantity >= line.maxQuantity;
	return /* @__PURE__ */ jsxs("li", {
		"data-line": line.id,
		"data-at-limit": atLimit || void 0,
		className: cn("flex gap-3 py-2.5", classNames?.root),
		children: [/* @__PURE__ */ jsx(LineThumb, {
			line,
			className: classNames?.image
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex min-w-0 flex-1 flex-col gap-1.5",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-2",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						render: /* @__PURE__ */ jsx("p", {}),
						className: cn("text-[13px] font-medium", classNames?.name),
						children: line.name
					}), /* @__PURE__ */ jsxs(TruncatedText, {
						measure: "rest",
						render: /* @__PURE__ */ jsx("p", {}),
						className: cn("text-[12px] text-muted-foreground", classNames?.variant),
						children: [line.variant ? `${line.variant} · ` : "", /* @__PURE__ */ jsx(MoneyText, {
							value: line.unitPrice,
							className: classNames?.price
						})]
					})]
				}), /* @__PURE__ */ jsx(MoneyText, {
					value: lineTotal(line),
					className: cn("shrink-0 text-[13px] font-medium", classNames?.total)
				})]
			}), readOnly ? /* @__PURE__ */ jsxs("span", {
				className: "text-[12px] text-muted-foreground tabular-nums",
				children: ["Qty ", line.quantity]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ jsx(QuantityStepper, {
						label: `Quantity of ${line.name}`,
						value: line.quantity,
						max: line.maxQuantity,
						onChange: (q) => setQuantity(line.id, q),
						onRemove: () => remove(line.id),
						className: classNames?.stepper
					}),
					atLimit ? /* @__PURE__ */ jsxs("span", {
						className: "text-[11px] text-amber-700 dark:text-amber-400",
						children: [
							"Only ",
							line.maxQuantity,
							" in stock"
						]
					}) : null,
					/* @__PURE__ */ jsxs(Button, {
						type: "button",
						variant: "ghost",
						size: "xs",
						onClick: () => remove(line.id),
						className: cn("ml-auto text-[12px] text-muted-foreground", classNames?.remove),
						children: ["Remove", /* @__PURE__ */ jsxs("span", {
							className: "sr-only",
							children: [" ", line.name]
						})]
					})
				]
			})]
		})]
	});
}
/** The cart's list of lines, or an empty state when it has none. */
function Lines({ children, empty, className, readOnly }) {
	const { cart } = useCartContext();
	if (cart.lines.length === 0) return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-col items-center gap-2 rounded-lg border border-dashed py-8 text-center", className),
		children: empty ?? /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsx(ShoppingBag, {
				className: "size-5 text-muted-foreground",
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-[13px] font-medium",
				children: "Your cart is empty"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-[12px] text-muted-foreground",
				children: "Add something to get started."
			})
		] })
	});
	return /* @__PURE__ */ jsx("ul", {
		"aria-label": "Cart items",
		className: cn("divide-y", className),
		children: cart.lines.map((line) => children ? /* @__PURE__ */ jsx("li", { children: children(line) }, line.id) : /* @__PURE__ */ jsx(Line, {
			line,
			readOnly
		}, line.id))
	});
}
/** The coupon form of a cart: applies a code through the coupon adapter, then shows the applied code with a remove button. Hidden without a coupon adapter. */
function Coupon({ className, placeholder = "Discount code" }) {
	const { cart, applyCoupon, removeCoupon, couponPending, couponError, clearCouponError, canApplyCoupons } = useCartContext();
	const [code, setCode] = useState("");
	const id = useId();
	if (!canApplyCoupons) return null;
	if (cart.coupon) return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center justify-between gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/8 px-2 py-1 text-[12px]", className),
		children: [/* @__PURE__ */ jsxs("span", {
			className: "flex min-w-0 items-center gap-1.5",
			children: [
				/* @__PURE__ */ jsx(Tag, {
					className: "size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400",
					"aria-hidden": true
				}),
				/* @__PURE__ */ jsx("span", {
					className: "font-mono font-semibold",
					children: cart.coupon.code
				}),
				/* @__PURE__ */ jsx(TruncatedText, {
					className: "text-muted-foreground",
					children: cart.coupon.label
				})
			]
		}), /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "ghost",
			size: "icon-xs",
			onClick: removeCoupon,
			"aria-label": `Remove code ${cart.coupon.code}`,
			className: "size-5 text-muted-foreground",
			children: /* @__PURE__ */ jsx(X, {})
		})]
	});
	const submit = async (event) => {
		event.preventDefault();
		if (await applyCoupon(code)) setCode("");
	};
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		className: cn("flex flex-col gap-1", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex gap-1.5",
			children: [
				/* @__PURE__ */ jsx("label", {
					htmlFor: id,
					className: "sr-only",
					children: placeholder
				}),
				/* @__PURE__ */ jsx(Input, {
					id,
					value: code,
					placeholder,
					"aria-invalid": couponError ? true : void 0,
					"aria-describedby": couponError ? `${id}-error` : void 0,
					onChange: (e) => {
						setCode(e.target.value);
						if (couponError) clearCouponError();
					},
					className: cn(INPUT_CLASS, "font-mono uppercase placeholder:font-sans placeholder:normal-case")
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "submit",
					size: "sm",
					variant: "outline",
					disabled: !code.trim() || couponPending,
					children: couponPending ? "Checking…" : "Apply"
				})
			]
		}), couponError ? /* @__PURE__ */ jsx("p", {
			id: `${id}-error`,
			role: "alert",
			className: "text-[12px] text-destructive",
			children: couponError
		}) : null]
	});
}
/** The totals block; works with any `CartTotals` (a cart, a checkout, a placed order). */
function TotalsTable({ totals, className, classNames, shippingLabel = "Shipping", shippingPending, couponCode }) {
	const row = cn("flex items-center justify-between gap-3 py-0.5", classNames?.row);
	return /* @__PURE__ */ jsxs("dl", {
		className: cn("flex flex-col text-[13px]", className, classNames?.root),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: row,
				children: [/* @__PURE__ */ jsxs("dt", {
					className: "text-muted-foreground",
					children: ["Subtotal ", /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums",
						children: [
							"· ",
							totals.itemCount,
							" ",
							totals.itemCount === 1 ? "item" : "items"
						]
					})]
				}), /* @__PURE__ */ jsx("dd", { children: /* @__PURE__ */ jsx(MoneyText, { value: totals.subtotal }) })]
			}),
			totals.discount.amount > 0 ? /* @__PURE__ */ jsxs("div", {
				className: row,
				children: [/* @__PURE__ */ jsxs("dt", {
					className: "text-muted-foreground",
					children: ["Discount", couponCode ? /* @__PURE__ */ jsxs("span", {
						className: "ml-1 font-mono text-[11px]",
						children: [
							"(",
							couponCode,
							")"
						]
					}) : null]
				}), /* @__PURE__ */ jsx("dd", {
					className: "text-emerald-700 dark:text-emerald-400",
					children: /* @__PURE__ */ jsx(MoneyText, {
						value: totals.discount,
						negative: true
					})
				})]
			}) : null,
			/* @__PURE__ */ jsxs("div", {
				className: row,
				children: [/* @__PURE__ */ jsx("dt", {
					className: "text-muted-foreground",
					children: shippingLabel
				}), /* @__PURE__ */ jsx("dd", { children: shippingPending ? /* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground",
					children: "Calculated next"
				}) : totals.shippingWaived || totals.shipping.amount === 0 ? /* @__PURE__ */ jsx("span", {
					className: "text-emerald-700 dark:text-emerald-400",
					children: "Free"
				}) : /* @__PURE__ */ jsx(MoneyText, { value: totals.shipping }) })]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: row,
				children: [/* @__PURE__ */ jsxs("dt", {
					className: "text-muted-foreground",
					children: [totals.tax.label, totals.tax.inclusive ? " incl." : ""]
				}), /* @__PURE__ */ jsx("dd", { children: /* @__PURE__ */ jsx(MoneyText, { value: totals.tax.amount }) })]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: cn("mt-1.5 flex items-center justify-between gap-3 border-t pt-2 text-[14px] font-semibold", classNames?.total),
				children: [/* @__PURE__ */ jsx("dt", { children: "Total" }), /* @__PURE__ */ jsx("dd", { children: /* @__PURE__ */ jsx(MoneyText, { value: totals.total }) })]
			})
		]
	});
}
/** The totals block of a cart: `TotalsTable` on the cart's totals and coupon code. */
function Totals(props) {
	const { totals, cart } = useCartContext();
	return /* @__PURE__ */ jsx(TotalsTable, {
		totals,
		couponCode: cart.coupon?.code,
		...props
	});
}
/** Cart parts, for building your own cart. */
const Cart = {
	Root,
	Lines,
	Line,
	Coupon,
	Totals
};
/** The preset: lines, a coupon field, totals and a checkout button. */
function CartView({ cart, onCheckout, className, title = "Cart", checkoutLabel = "Checkout", shippingPending = true }) {
	const empty = cart.cart.lines.length === 0;
	return /* @__PURE__ */ jsxs(Cart.Root, {
		cart,
		className,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-baseline justify-between",
				children: [/* @__PURE__ */ jsx("h3", {
					className: "text-[14px] font-semibold tracking-tight",
					children: title
				}), !empty ? /* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "xs",
					onClick: cart.clear,
					className: "text-[12px] text-muted-foreground",
					children: "Clear"
				}) : null]
			}),
			/* @__PURE__ */ jsx(Cart.Lines, {}),
			!empty ? /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(Cart.Coupon, {}),
				/* @__PURE__ */ jsx(Cart.Totals, { shippingPending }),
				onCheckout ? /* @__PURE__ */ jsx(Button, {
					className: "w-full",
					onClick: onCheckout,
					children: checkoutLabel
				}) : null
			] }) : null
		]
	});
}
//#endregion
export { Cart, CartView, LineThumb, QuantityStepper, TotalsTable, useCartContext };
