"use client";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Meter } from "@kitora/feedback/ui";
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "@kitora/ui/popover";
//#region src/ui/context-usage.tsx
/** The default `low` threshold, as a share of `max`: from here the meter reads suboptimal. */
const CONTEXT_USAGE_LOW = .7;
/** The default `high` threshold, as a share of `max`: above it the meter reads critical. */
const CONTEXT_USAGE_HIGH = .9;
/** The English labels. */
const DEFAULT_CONTEXT_USAGE_LABELS = {
	trigger: "Context usage",
	title: "Context window",
	meter: "Used",
	valueText: ({ percent, used, max }) => `${percent}% of context used, ${used} of ${max} tokens`,
	tokens: ({ used, max }) => `${used} of ${max} tokens`,
	input: "Input",
	output: "Output",
	reasoning: "Reasoning",
	cached: "Cached",
	cost: "Cost"
};
/** The trigger's ring and text per size. */
const SIZES = {
	sm: {
		ring: 16,
		thickness: 2.5,
		text: "text-[11px]"
	},
	md: {
		ring: 20,
		thickness: 3,
		text: "text-[12px]"
	}
};
const BREAKDOWN_KEYS = [
	"input",
	"output",
	"reasoning",
	"cached"
];
/** The context window as a compact ring for a composer toolbar, with the details in a popover. */
function ContextUsage({ used, max, breakdown, cost, formatCost, low, high, size = "md", locale, labels: labelOverrides, side = "top", open, defaultOpen = false, onOpenChange, className, classNames = {}, children }) {
	const labels = {
		...DEFAULT_CONTEXT_USAGE_LABELS,
		...labelOverrides
	};
	const [ownOpen, setOwnOpen] = useState(defaultOpen);
	const isOpen = open ?? ownOpen;
	const number = new Intl.NumberFormat(locale);
	const safeMax = Math.max(0, max);
	const value = Math.min(Math.max(0, used), safeMax);
	const percent = safeMax === 0 ? 0 : Math.round(value / safeMax * 100);
	const info = {
		percent,
		used: number.format(Math.max(0, used)),
		max: number.format(safeMax)
	};
	const valueText = labels.valueText(info);
	const range = {
		value,
		min: 0,
		max: safeMax,
		low: low ?? safeMax * .7,
		high: high ?? safeMax * .9,
		optimum: 0
	};
	const costText = cost === void 0 ? null : (formatCost ?? defaultCostFormat(locale))(cost);
	const rows = breakdown ? BREAKDOWN_KEYS.filter((key) => breakdown[key] !== void 0) : [];
	const s = SIZES[size];
	return /* @__PURE__ */ jsxs(Popover, {
		open: isOpen,
		onOpenChange: (next) => {
			if (open === void 0) setOwnOpen(next);
			onOpenChange?.(next);
		},
		children: [/* @__PURE__ */ jsx(PopoverTrigger, {
			"data-part": "context-usage-trigger",
			"aria-label": `${labels.trigger}, ${valueText}`,
			className: cn("relative inline-flex h-7 shrink-0 items-center rounded-md px-1.5 text-muted-foreground tabular-nums transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-popup-open:bg-muted data-popup-open:text-foreground", "pointer-coarse:after:absolute pointer-coarse:after:inset-x-[min(0px,calc((100%-44px)/2))] pointer-coarse:after:inset-y-[min(0px,calc((100%-44px)/2))]", s.text, classNames.trigger, className),
			children: /* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "inline-flex",
				children: /* @__PURE__ */ jsxs(Meter.Root, {
					...range,
					format: () => valueText,
					className: "inline-flex w-auto items-center gap-1.5 text-inherit",
					children: [/* @__PURE__ */ jsx(Meter.Ring, {
						size: s.ring,
						thickness: s.thickness,
						showValue: false
					}), /* @__PURE__ */ jsx(Meter.Value, {
						className: cn("text-inherit", s.text),
						children: () => `${percent}%`
					})]
				})
			})
		}), /* @__PURE__ */ jsxs(PopoverContent, {
			side,
			align: "start",
			"data-part": "context-usage",
			className: cn("w-64 max-w-[calc(100vw-2rem)] gap-3", classNames.content),
			children: [
				/* @__PURE__ */ jsx(PopoverHeader, { children: /* @__PURE__ */ jsx(PopoverTitle, {
					className: "text-[13px]",
					children: labels.title
				}) }),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-1.5",
					children: [/* @__PURE__ */ jsxs(Meter.Root, {
						...range,
						format: () => valueText,
						size: "sm",
						children: [
							/* @__PURE__ */ jsx(Meter.Label, {
								className: "text-muted-foreground",
								children: labels.meter
							}),
							/* @__PURE__ */ jsx(Meter.Value, {
								className: "text-foreground",
								children: () => `${percent}%`
							}),
							/* @__PURE__ */ jsx(Meter.Track, { children: /* @__PURE__ */ jsx(Meter.Indicator, {}) })
						]
					}), /* @__PURE__ */ jsx("p", {
						className: "text-[12px] text-muted-foreground tabular-nums",
						children: labels.tokens(info)
					})]
				}),
				rows.length > 0 ? /* @__PURE__ */ jsx("dl", {
					className: cn("grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t pt-2 text-[12px]", classNames.breakdown),
					children: rows.map((key) => /* @__PURE__ */ jsxs("div", {
						className: "contents",
						children: [/* @__PURE__ */ jsx("dt", {
							className: "text-muted-foreground",
							children: labels[key]
						}), /* @__PURE__ */ jsx("dd", {
							className: "text-end tabular-nums",
							children: number.format(breakdown?.[key] ?? 0)
						})]
					}, key))
				}) : null,
				costText !== null ? /* @__PURE__ */ jsxs("div", {
					className: "flex items-baseline justify-between gap-3 border-t pt-2 text-[12px]",
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-muted-foreground",
						children: labels.cost
					}), /* @__PURE__ */ jsx("span", {
						className: "font-medium tabular-nums",
						children: costText
					})]
				}) : null,
				children
			]
		})]
	});
}
function defaultCostFormat(locale) {
	const currency = new Intl.NumberFormat(locale, {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: 2,
		maximumFractionDigits: 4
	});
	return (cost) => currency.format(cost);
}
//#endregion
export { CONTEXT_USAGE_HIGH, CONTEXT_USAGE_LOW, ContextUsage, DEFAULT_CONTEXT_USAGE_LABELS };
