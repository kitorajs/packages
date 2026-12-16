"use client";
import { trendOf, trendTone } from "../core/numbers.js";
import { useDisplayAdapters } from "../react/adapters.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Sparkline } from "@kitora/charts/ui";
//#region src/ui/stats.tsx
/** The sparkline colours: `auto` (positive or negative from the trend), `neutral`, `positive`, `negative` and `accent`. */
const SPARK_TONES = [
	"auto",
	"neutral",
	"positive",
	"negative",
	"accent"
];
const TONE_STROKE = {
	neutral: "text-muted-foreground",
	positive: "text-emerald-700 dark:text-emerald-400",
	negative: "text-rose-700 dark:text-rose-400",
	accent: "text-violet-600 dark:text-violet-400"
};
/** A tiny line chart of a series, coloured by its trend, for stat cards and table cells. */
function Sparkline$1({ values, width = 96, height = 28, area = true, dot = true, tone = "auto", invert = false, label, className }) {
	const first = values[0] ?? 0;
	const last = values[values.length - 1] ?? 0;
	const resolved = tone === "auto" ? toneFor(trendTone(trendOf(last, first).direction, invert)) : tone;
	return /* @__PURE__ */ jsx(Sparkline, {
		values,
		label: label ?? (values.length ? `Trend from ${first} to ${last}` : "No data"),
		type: area ? "area" : "line",
		width,
		height,
		showLast: dot,
		color: "currentColor",
		className: cn("shrink-0", TONE_STROKE[resolved], className)
	});
}
const toneFor = (t) => t;
const TREND_ICON = {
	up: ArrowUpRight,
	down: ArrowDownRight,
	flat: ArrowRight
};
/** A trend pill per tone: a tinted pill like a `StatusBadge`, so its text reads the design-language `chip` slot's ink first (the text colour under Retro). */
const TREND_CLASS = {
	positive: "bg-emerald-500/10 text-[color:var(--dk-chip-ink,var(--color-emerald-700))] dark:text-[color:var(--dk-chip-ink,var(--color-emerald-300))]",
	negative: "bg-rose-500/10 text-[color:var(--dk-chip-ink,var(--color-rose-700))] dark:text-[color:var(--dk-chip-ink,var(--color-rose-300))]",
	neutral: "bg-muted text-muted-foreground"
};
/** The change from `previous` to `current` as an arrow and a signed ratio (`+12.5%`), coloured good or bad. */
function TrendBadge({ current, previous, invert = false, suffix, format, className }) {
	const { formatters } = useDisplayAdapters();
	const trend = trendOf(current, previous);
	const tone = trendTone(trend.direction, invert);
	const Icon = TREND_ICON[trend.direction];
	return /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex items-center gap-1 text-[11.5px]", className),
		"data-trend": trend.direction,
		"data-tone": tone,
		children: [/* @__PURE__ */ jsxs("span", {
			className: cn("inline-flex h-[18px] items-center gap-0.5 rounded px-1 font-medium tabular-nums", TREND_CLASS[tone]),
			children: [/* @__PURE__ */ jsx(Icon, {
				className: "size-3 rtl:-scale-x-100",
				"aria-hidden": true
			}), (format ?? formatters.ratio)(trend.ratio)]
		}), suffix ? /* @__PURE__ */ jsx(TruncatedText, {
			className: "text-muted-foreground",
			children: suffix
		}) : null]
	});
}
/** The card frame: a `<div>`, or an `<a>` with `href`. */
function StatCardRoot({ children, href, className }) {
	const cls = cn("block rounded-lg border bg-card p-3 text-[13px]", href && "transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-ring", className);
	return href ? /* @__PURE__ */ jsx("a", {
		href,
		className: cls,
		"data-stat-card": "",
		children
	}) : /* @__PURE__ */ jsx("div", {
		className: cls,
		"data-stat-card": "",
		children
	});
}
function StatCardLabel({ children, icon, className }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center gap-1.5 text-[12px] text-muted-foreground", className),
		children: [icon ? /* @__PURE__ */ jsx("span", {
			className: "[&_svg]:size-3.5",
			children: icon
		}) : null, /* @__PURE__ */ jsx(TruncatedText, { children })]
	});
}
/** The headline value, with an optional chart (a `Sparkline`) on its right. */
function StatCardValue({ children, chart, className }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "mt-1 flex items-end justify-between gap-3",
		children: [/* @__PURE__ */ jsx("div", {
			className: cn("min-w-0 text-[22px] leading-7 font-semibold tracking-tight tabular-nums", className),
			children
		}), chart]
	});
}
function StatCardFootnote({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("mt-2 border-t pt-1.5 text-[11.5px] text-muted-foreground", className),
		children
	});
}
/** The preset: Root › Label › Value (+ Sparkline) › TrendBadge › Footnote. Built only from the public parts. */
function StatCardPreset({ label, value, current, previous, invert, trendSuffix, series, icon, footnote, href, className, classNames }) {
	return /* @__PURE__ */ jsxs(StatCardRoot, {
		href,
		className: cn(className, classNames?.root),
		children: [
			/* @__PURE__ */ jsx(StatCardLabel, {
				icon,
				className: classNames?.label,
				children: label
			}),
			/* @__PURE__ */ jsx(StatCardValue, {
				className: classNames?.value,
				chart: series && series.length > 1 ? /* @__PURE__ */ jsx(Sparkline$1, {
					values: series,
					invert,
					width: 88,
					height: 28
				}) : null,
				children: value
			}),
			current !== void 0 && previous !== void 0 ? /* @__PURE__ */ jsx(TrendBadge, {
				current,
				previous,
				invert,
				suffix: trendSuffix,
				className: cn("mt-1.5", classNames?.trend)
			}) : null,
			footnote ? /* @__PURE__ */ jsx(StatCardFootnote, {
				className: classNames?.footnote,
				children: footnote
			}) : null
		]
	});
}
/** A metric card: label, headline value with an optional sparkline, a trend badge and a footnote. Compose your own from `StatCard.Root`, `Label`, `Value`, `Trend`, `Sparkline` and `Footnote`. */
const StatCard = /* @__PURE__ */ Object.assign(StatCardPreset, {
	Root: StatCardRoot,
	Label: StatCardLabel,
	Value: StatCardValue,
	Trend: TrendBadge,
	Sparkline: Sparkline$1,
	Footnote: StatCardFootnote
});
/** A compact tile: label over value with the trend inline, an optional sparkline strip and goal bar. Designed to sit in a row joined by dividers. */
function KpiTile({ label, value, current, previous, invert, series, progress, target, className }) {
	const pct = progress === void 0 ? void 0 : Math.min(Math.max(progress, 0), 1);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex min-w-0 flex-col gap-1 px-3 py-2.5 text-[13px]", className),
		"data-kpi-tile": "",
		children: [
			/* @__PURE__ */ jsx(TruncatedText, {
				render: /* @__PURE__ */ jsx("div", {}),
				className: "text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase",
				children: label
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-baseline gap-2",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-[18px] leading-6 font-semibold tracking-tight tabular-nums",
					children: value
				}), current !== void 0 && previous !== void 0 ? /* @__PURE__ */ jsx(TrendBadge, {
					current,
					previous,
					invert
				}) : null]
			}),
			series && series.length > 1 ? /* @__PURE__ */ jsx(Sparkline$1, {
				values: series,
				invert,
				width: 140,
				height: 22,
				dot: false,
				className: "w-full"
			}) : null,
			pct !== void 0 ? /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ jsx("div", {
					className: "h-1 flex-1 overflow-hidden rounded-full bg-muted",
					role: "progressbar",
					"aria-valuemin": 0,
					"aria-valuemax": 100,
					"aria-valuenow": Math.round(pct * 100),
					"aria-label": "Progress to target",
					children: /* @__PURE__ */ jsx("div", {
						className: "h-full rounded-full bg-primary",
						style: { width: `${pct * 100}%` }
					})
				}), /* @__PURE__ */ jsxs("span", {
					className: "text-[11px] text-muted-foreground tabular-nums",
					children: [Math.round(pct * 100), "%"]
				})]
			}) : null,
			target ? /* @__PURE__ */ jsx("div", {
				className: "text-[11.5px] text-muted-foreground",
				children: target
			}) : null
		]
	});
}
/** A row of KPI tiles joined by dividers in one bordered strip; wraps to 2 columns on narrow screens. */
function KpiStrip({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("grid grid-cols-2 divide-x divide-y rounded-lg border bg-card sm:flex sm:divide-y-0 [&>*]:flex-1", className),
		children
	});
}
/** Responsive grid for stat cards: 1 → 2 → `columns`. */
function StatGrid({ children, columns = 4, className }) {
	const cols = {
		2: "sm:grid-cols-2",
		3: "sm:grid-cols-2 lg:grid-cols-3",
		4: "sm:grid-cols-2 lg:grid-cols-4"
	}[columns];
	return /* @__PURE__ */ jsx("div", {
		className: cn("grid grid-cols-1 gap-3", cols, className),
		children
	});
}
//#endregion
export { KpiStrip, KpiTile, SPARK_TONES, Sparkline$1 as Sparkline, StatCard, StatGrid, TrendBadge };
