"use client";
import { groupComparison, planFeatures } from "../core/pricing.js";
import { usePricing } from "../react/use-pricing.js";
import { MoneyText, Segmented } from "./shared.js";
import { createContext, useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Check, Minus, X } from "lucide-react";
import { useDefaultLocale } from "@kitora/primitives/react";
import { Badge } from "@kitora/ui/badge";
import { Button } from "@kitora/ui/button";
//#region src/ui/pricing.tsx
const PricingContext = /* @__PURE__ */ createContext(null);
/** The pricing state of the nearest `Pricing.Root`. */
function usePricingContext() {
	const api = useContext(PricingContext);
	if (!api) throw new Error("Pricing parts must sit inside <Pricing.Root>");
	return api;
}
/** The pricing root: owns the billing interval through `usePricing` and shares it with the parts inside. */
function Root({ children, className, ...options }) {
	const api = usePricing(options);
	return /* @__PURE__ */ jsx(PricingContext.Provider, {
		value: api,
		children: /* @__PURE__ */ jsx("div", {
			"data-interval": api.interval,
			className: cn("flex flex-col gap-4", className),
			children
		})
	});
}
/** Interval labels; pass your own for other words or locales. */
const INTERVAL_LABELS = {
	month: "Monthly",
	year: "Yearly"
};
/** The billing-interval switch of a pricing page, with the best yearly saving as a chip. */
function IntervalToggle({ labels = INTERVAL_LABELS, className, showSavings = true }) {
	const { interval, setInterval, maxSavings } = usePricingContext();
	return /* @__PURE__ */ jsx(Segmented, {
		label: "Billing interval",
		className,
		value: interval,
		onChange: setInterval,
		options: [{
			value: "month",
			label: labels.month
		}, {
			value: "year",
			label: labels.year,
			hint: showSavings && maxSavings > 0 ? `−${maxSavings}%` : void 0
		}]
	});
}
/** The plan cards of a pricing page, in a responsive grid. */
function Plans({ children, className, onSelect }) {
	const { plans } = usePricingContext();
	return /* @__PURE__ */ jsx("div", {
		role: "list",
		className: cn("grid gap-3", plans.length >= 4 ? "md:grid-cols-2 xl:grid-cols-4" : plans.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2", className),
		children: plans.map((view) => /* @__PURE__ */ jsx("div", {
			role: "listitem",
			className: "flex",
			children: children ? children(view) : /* @__PURE__ */ jsx(PlanCard, {
				view,
				onSelect
			})
		}, view.plan.id))
	});
}
/** The header of a plan card: name, badge and description. */
function PlanHeader({ view, className, badgeClassName }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-1", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ jsx("h3", {
				className: "text-[14px] font-semibold tracking-tight",
				children: view.plan.name
			}), view.plan.highlighted && view.plan.badge ? /* @__PURE__ */ jsx(Badge, {
				className: cn("text-[11px]", badgeClassName),
				children: view.plan.badge
			}) : null]
		}), view.plan.description ? /* @__PURE__ */ jsx("p", {
			className: "text-[12px] leading-snug text-muted-foreground",
			children: view.plan.description
		}) : null]
	});
}
/** The price of a plan card: the monthly figure and how it is billed, or `customLabel` for a plan with no price. */
function PlanPrice({ view, className, customLabel = "Custom" }) {
	const { interval } = usePricingContext();
	if (!view.price || !view.perMonth) return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-12 items-end", className),
		children: /* @__PURE__ */ jsx("span", {
			className: "text-[26px] leading-none font-semibold tracking-tight",
			children: customLabel
		})
	});
	const free = view.price.amount === 0;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex h-12 flex-col justify-end gap-0.5", className),
		"data-price": true,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-baseline gap-1",
			children: [/* @__PURE__ */ jsx(MoneyText, {
				value: view.perMonth,
				className: "text-[26px] leading-none font-semibold tracking-tight"
			}), !free ? /* @__PURE__ */ jsx("span", {
				className: "text-[12px] whitespace-nowrap text-muted-foreground",
				children: view.plan.perSeat ? "/ seat / mo" : "/ mo"
			}) : null]
		}), /* @__PURE__ */ jsx("p", {
			className: "text-[11px] text-muted-foreground tabular-nums",
			children: free ? "Free forever" : interval === "year" ? /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(MoneyText, { value: view.price }),
				" billed yearly",
				view.savingsPercent > 0 ? ` · save ${view.savingsPercent}%` : ""
			] }) : "Billed monthly"
		})]
	});
}
/** Screen-reader words after an excluded feature (the strike-through alone is not announced). */
const PLAN_FEATURE_NOT_INCLUDED = "not included";
/** The feature list of a plan card: a tick for each included feature, a struck-through cross for each excluded one. */
function PlanFeatures({ view, className, notIncludedLabel = PLAN_FEATURE_NOT_INCLUDED }) {
	return /* @__PURE__ */ jsx("ul", {
		className: cn("flex flex-col gap-1.5 text-[12px]", className),
		children: planFeatures(view.plan).map((f) => f.included ? /* @__PURE__ */ jsxs("li", {
			className: "flex items-start gap-1.5",
			children: [/* @__PURE__ */ jsx(Check, {
				className: "mt-0.5 size-3.5 shrink-0 text-primary",
				"aria-hidden": true
			}), /* @__PURE__ */ jsx("span", { children: f.label })]
		}, f.label) : /* @__PURE__ */ jsxs("li", {
			"data-included": "false",
			className: "flex items-start gap-1.5 text-muted-foreground",
			children: [
				/* @__PURE__ */ jsx(X, {
					className: "mt-0.5 size-3.5 shrink-0",
					"aria-hidden": true
				}),
				/* @__PURE__ */ jsx("span", {
					className: "line-through decoration-muted-foreground/60",
					children: f.label
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "sr-only",
					children: [", ", notIncludedLabel]
				})
			]
		}, f.label))
	});
}
/** The call-to-action button of a plan card; the highlighted plan's is filled. */
function PlanCta({ view, onSelect, className, children }) {
	const { interval } = usePricingContext();
	return /* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: view.plan.highlighted ? "default" : "outline",
		className: cn("w-full", className),
		onClick: () => onSelect?.(view.plan, interval),
		children: children ?? view.plan.cta ?? (view.price ? "Get started" : "Contact sales")
	});
}
/** The default plan card, built from the four parts above. */
function PlanCard({ view, onSelect, classNames, footer }) {
	const highlighted = view.plan.highlighted === true;
	return /* @__PURE__ */ jsxs("article", {
		"aria-label": view.plan.name,
		"data-highlighted": highlighted || void 0,
		className: cn("relative flex w-full flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm", highlighted && "border-primary/60 ring-1 ring-primary/40", classNames?.root),
		children: [
			/* @__PURE__ */ jsx(PlanHeader, {
				view,
				className: classNames?.header,
				badgeClassName: classNames?.badge
			}),
			/* @__PURE__ */ jsx(PlanPrice, {
				view,
				className: classNames?.price
			}),
			/* @__PURE__ */ jsx(PlanCta, {
				view,
				onSelect,
				className: classNames?.cta
			}),
			/* @__PURE__ */ jsx(PlanFeatures, {
				view,
				className: cn("border-t pt-3", classNames?.features)
			}),
			footer
		]
	});
}
/** Default cell renderer: tick, dash, or the text / number. */
function ComparisonCell({ value }) {
	const locale = useDefaultLocale();
	if (value === true) return /* @__PURE__ */ jsx(Check, {
		className: "mx-auto size-4 text-primary",
		"aria-label": "Included"
	});
	if (value === false || value === null) return /* @__PURE__ */ jsx(Minus, {
		className: "mx-auto size-3.5 text-muted-foreground/50",
		"aria-label": "Not included"
	});
	return /* @__PURE__ */ jsx("span", {
		className: "tabular-nums",
		children: typeof value === "number" ? value.toLocaleString(locale) : value
	});
}
/** The plan comparison table of a pricing page: one column per plan, rows grouped under headings. */
function Comparison({ rows, className, classNames, renderValue, caption = "Compare plans" }) {
	const { plans } = usePricingContext();
	const groups = groupComparison(rows);
	return /* @__PURE__ */ jsx("div", {
		tabIndex: 0,
		role: "region",
		"aria-label": caption,
		className: cn("overflow-x-auto rounded-xl border bg-card outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", className, classNames?.root),
		children: /* @__PURE__ */ jsxs("table", {
			className: cn("w-full min-w-[560px] border-collapse text-[12px]", classNames?.table),
			children: [
				/* @__PURE__ */ jsx("caption", {
					className: "sr-only",
					children: caption
				}),
				/* @__PURE__ */ jsx("thead", {
					className: cn("sticky top-0 z-10 bg-card", classNames?.head),
					children: /* @__PURE__ */ jsxs("tr", {
						className: "border-b",
						children: [/* @__PURE__ */ jsx("th", {
							scope: "col",
							className: "w-[34%] px-3 py-2 text-left font-medium text-muted-foreground",
							children: "Features"
						}), plans.map((v) => /* @__PURE__ */ jsxs("th", {
							scope: "col",
							"data-highlighted": v.plan.highlighted || void 0,
							className: cn("px-3 py-2 text-center font-semibold", v.plan.highlighted && "bg-primary/5 text-primary"),
							children: [/* @__PURE__ */ jsx("div", { children: v.plan.name }), /* @__PURE__ */ jsx("div", {
								className: "text-[11px] font-normal text-muted-foreground",
								children: v.perMonth ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(MoneyText, { value: v.perMonth }), " / mo"] }) : "Custom"
							})]
						}, v.plan.id))]
					})
				}),
				groups.map((g) => /* @__PURE__ */ jsxs("tbody", { children: [g.label ? /* @__PURE__ */ jsx("tr", {
					className: cn("bg-muted/40", classNames?.group),
					children: /* @__PURE__ */ jsx("th", {
						scope: "colgroup",
						colSpan: plans.length + 1,
						className: "px-3 py-1.5 text-left text-[11px] font-semibold tracking-wide text-muted-foreground uppercase",
						children: g.label
					})
				}) : null, g.rows.map((row) => /* @__PURE__ */ jsxs("tr", {
					className: cn("border-b last:border-b-0 hover:bg-muted/30", classNames?.row),
					children: [/* @__PURE__ */ jsxs("th", {
						scope: "row",
						className: "px-3 py-1.5 text-left font-normal",
						children: [row.label, row.hint ? /* @__PURE__ */ jsxs("span", {
							className: "ml-1 text-muted-foreground",
							children: ["· ", row.hint]
						}) : null]
					}), plans.map((v) => {
						const value = row.values[v.plan.id] ?? null;
						return /* @__PURE__ */ jsx("td", {
							className: cn("px-3 py-1.5 text-center", v.plan.highlighted && "bg-primary/5", classNames?.cell),
							children: renderValue ? renderValue(value, row, v.plan) : /* @__PURE__ */ jsx(ComparisonCell, { value })
						}, v.plan.id);
					})]
				}, row.id))] }, g.label || "_"))
			]
		})
	});
}
/** The pricing parts, for building your own layout. */
const Pricing = {
	Root,
	IntervalToggle,
	Plans,
	Plan: PlanCard,
	PlanHeader,
	PlanPrice,
	PlanFeatures,
	PlanCta,
	Comparison
};
/** The preset: toggle, plan cards, and (when rows are given) the comparison matrix. */
function PricingTable({ comparison, onSelect, className, heading, ...options }) {
	return /* @__PURE__ */ jsxs(Pricing.Root, {
		...options,
		className,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [heading ?? /* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsx(Pricing.IntervalToggle, {})]
			}),
			/* @__PURE__ */ jsx(Pricing.Plans, { onSelect }),
			comparison ? /* @__PURE__ */ jsx(Pricing.Comparison, { rows: comparison }) : null
		]
	});
}
//#endregion
export { ComparisonCell, INTERVAL_LABELS, PLAN_FEATURE_NOT_INCLUDED, Pricing, PricingTable, usePricingContext };
