"use client";
import { formatOklch } from "../core/color.js";
import { CONTRAST_USES, contrastLevel, ensureContrast, wcag2 } from "../core/contrast.js";
import { useControllable } from "../react/index.js";
import { ColorField, SegmentedControl } from "./controls.js";
import { createContext, useCallback, useContext, useId, useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowLeftRight, Check, Wand2, X } from "lucide-react";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { Badge } from "@kitora/ui/badge";
import { Button } from "@kitora/ui/button";
//#region src/ui/contrast.tsx
/**
* Pass text is the success hue pulled towards the foreground, so it reads in either scheme from tokens
* alone. No `dark:` utility: a scope pinned light inside a dark page would still match it. It reads
* `--color-success`, the Tailwind theme token `bg-success` resolves to: a bare `--success` is not
* defined, which made the mix invalid and the text fall back to the inherited colour (4.25:1 in dark).
*/
const PASS_CLASS = "bg-success/15 text-[color-mix(in_oklch,var(--color-success)_45%,var(--foreground))]";
const LEVEL_CLASS = {
	AAA: PASS_CLASS,
	AA: PASS_CLASS,
	fail: "bg-destructive/10 text-destructive"
};
/** `AAA` / `AA` / `Fail` with an icon, so pass and fail never rely on colour. */
function ContrastBadge({ level, label, className }) {
	const pass = level !== "fail";
	return /* @__PURE__ */ jsxs(Badge, {
		variant: "outline",
		"data-level": level,
		className: cn("gap-1 rounded-[calc(var(--radius)*0.5)] border-transparent px-1.5 text-[11px] font-semibold tabular-nums", LEVEL_CLASS[level], className),
		children: [
			pass ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) : /* @__PURE__ */ jsx(X, { "aria-hidden": true }),
			label ? `${label} ` : "",
			pass ? level : "Fail"
		]
	});
}
const CheckerContext = /* @__PURE__ */ createContext(null);
/** The nearest `ContrastChecker.Root`'s state, for a part of your own. */
function useContrastChecker() {
	const v = useContext(CheckerContext);
	if (!v) throw new Error("ContrastChecker parts need <ContrastChecker.Root>");
	return v;
}
const DEFAULT_FG = {
	l: .48,
	c: .01,
	h: 285
};
const DEFAULT_BG = {
	l: 1,
	c: 0,
	h: 0
};
/**
* Owns the pair and the use (each controlled or not) and grades it. The root element carries
* `data-level` (the grade for the chosen use) and `data-use`, so a host can style pass and fail.
*/
function Root({ defaultForeground = DEFAULT_FG, defaultBackground = DEFAULT_BG, foreground, background, onChange, use: useProp, defaultUse = "text", onUseChange, algorithm = wcag2, className, children }) {
	const [fg, setFgOwn] = useControllable(foreground, defaultForeground);
	const [bg, setBgOwn] = useControllable(background, defaultBackground);
	const [use, setUse] = useControllable(useProp, defaultUse, onUseChange);
	const setPair = useCallback((nextFg, nextBg) => {
		setFgOwn(nextFg);
		setBgOwn(nextBg);
		onChange?.({
			fg: nextFg,
			bg: nextBg
		});
	}, [
		setFgOwn,
		setBgOwn,
		onChange
	]);
	const setFg = useCallback((c) => setPair(c, bg), [setPair, bg]);
	const setBg = useCallback((c) => setPair(fg, c), [setPair, fg]);
	const score = algorithm.score(fg, bg);
	const value = useMemo(() => ({
		fg,
		bg,
		setFg,
		setBg,
		setPair,
		use,
		setUse,
		score,
		algorithm
	}), [
		fg,
		bg,
		setFg,
		setBg,
		setPair,
		use,
		setUse,
		score,
		algorithm
	]);
	return /* @__PURE__ */ jsx(CheckerContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "contrast-checker",
			"data-use": use,
			"data-level": contrastLevel(score, use, algorithm),
			className,
			children
		})
	});
}
/** The text colour's field. */
function ForegroundField({ className, id }) {
	const s = useContrastChecker();
	return /* @__PURE__ */ jsx(ColorField, {
		id,
		label: "Text colour",
		value: s.fg,
		onChange: s.setFg,
		className
	});
}
/** The background colour's field. */
function BackgroundField({ className, id }) {
	const s = useContrastChecker();
	return /* @__PURE__ */ jsx(ColorField, {
		id,
		label: "Background colour",
		value: s.bg,
		onChange: s.setBg,
		className
	});
}
/** A button that swaps the text and background colours. */
function Swap({ className }) {
	const s = useContrastChecker();
	return /* @__PURE__ */ jsx(IconName, {
		label: "Swap colours",
		children: /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "ghost",
			size: "icon-sm",
			"aria-label": "Swap colours",
			className,
			onClick: () => s.setPair(s.bg, s.fg),
			children: /* @__PURE__ */ jsx(ArrowLeftRight, {})
		})
	});
}
/** The sentence {@link Sample} shows when given none. */
const SAMPLE_TEXT = "The quick brown fox jumps over the lazy dog";
/** Live sample text in the pair, normal and large. */
function Sample({ className, children }) {
	const s = useContrastChecker();
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "contrast-sample",
		"data-contrast-sample": "",
		className: cn("rounded-md border p-3", className),
		style: {
			background: formatOklch(s.bg),
			color: formatOklch(s.fg)
		},
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-[13px]",
				children: children ?? SAMPLE_TEXT
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1 text-[18px] font-semibold tracking-tight",
				children: "Large text, 18px bold"
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-2 flex items-center gap-2",
				children: /* @__PURE__ */ jsx("span", {
					className: "inline-flex h-6 items-center rounded-[calc(var(--radius)*0.75)] border-2 px-2 text-[12px] font-medium",
					style: { borderColor: formatOklch(s.fg) },
					children: "UI outline"
				})
			})
		]
	});
}
/** The ratio, big, as a live region so a screen reader hears the change. */
function Ratio({ className }) {
	const s = useContrastChecker();
	return /* @__PURE__ */ jsx("div", {
		"aria-live": "polite",
		className: cn("text-2xl font-semibold tracking-tight tabular-nums", className),
		children: s.algorithm.format(s.score)
	});
}
const USE_LABEL = {
	text: "Normal text",
	"large-text": "Large text",
	ui: "UI / graphics"
};
/** The grade per use (normal text, large text, UI). */
function Levels({ className }) {
	const s = useContrastChecker();
	return /* @__PURE__ */ jsx("ul", {
		className: cn("flex flex-wrap gap-1.5", className),
		children: CONTRAST_USES.map((u) => /* @__PURE__ */ jsxs("li", {
			className: "flex items-center gap-1 text-[12px] text-muted-foreground",
			children: [
				USE_LABEL[u],
				" ",
				/* @__PURE__ */ jsx(ContrastBadge, { level: contrastLevel(s.score, u, s.algorithm) })
			]
		}, u))
	});
}
/** Picks which use the Fix button targets. */
function UsePicker({ className }) {
	const s = useContrastChecker();
	return /* @__PURE__ */ jsx(SegmentedControl, {
		label: "Checked as",
		value: s.use,
		onChange: s.setUse,
		options: CONTRAST_USES.map((u) => ({
			value: u,
			label: USE_LABEL[u]
		})),
		className
	});
}
/** Moves the text colour's lightness the least distance that passes AA for the chosen use. */
function Fix({ className, target: targetLevel = "AA" }) {
	const s = useContrastChecker();
	const target = s.algorithm.thresholds[s.use][targetLevel];
	const passes = s.score >= target;
	const fixed = passes ? s.fg : ensureContrast(s.fg, s.bg, target, s.algorithm);
	return /* @__PURE__ */ jsxs(Button, {
		type: "button",
		variant: "outline",
		size: "sm",
		disabled: passes,
		className,
		onClick: () => s.setFg(fixed),
		children: [
			/* @__PURE__ */ jsx(Wand2, {}),
			" ",
			passes ? `Passes ${targetLevel}` : `Fix to ${targetLevel} (${formatOklch(fixed)})`
		]
	});
}
/** The checker preset, built only from the parts above. */
function Panel({ className, classNames, sampleText, ...root }) {
	const field = cn("grid gap-1 text-[12px] font-medium text-muted-foreground", classNames?.field);
	const fgId = useId();
	const bgId = useId();
	return /* @__PURE__ */ jsxs(Root, {
		...root,
		className: cn("grid gap-3 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("grid content-start gap-2", classNames?.controls),
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: field,
					children: [/* @__PURE__ */ jsx("label", {
						htmlFor: fgId,
						children: "Text"
					}), /* @__PURE__ */ jsx(ForegroundField, { id: fgId })]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1",
					children: [/* @__PURE__ */ jsxs("div", {
						className: cn(field, "flex-1"),
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: bgId,
							children: "Background"
						}), /* @__PURE__ */ jsx(BackgroundField, { id: bgId })]
					}), /* @__PURE__ */ jsx(Swap, { className: cn("mt-4", classNames?.swap) })]
				}),
				/* @__PURE__ */ jsx(Ratio, { className: cn("mt-1", classNames?.ratio) }),
				/* @__PURE__ */ jsx(Levels, { className: cn("flex-col", classNames?.levels) })
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "grid content-start gap-2",
			children: [/* @__PURE__ */ jsx(Sample, {
				className: classNames?.sample,
				children: sampleText
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ jsx(UsePicker, { className: classNames?.usePicker }), /* @__PURE__ */ jsx(Fix, { className: classNames?.fix })]
			})]
		})]
	});
}
/** The contrast checker: `ContrastChecker.Root` + parts, or `ContrastChecker.Panel` for the ready-made layout. */
const ContrastChecker = {
	Root,
	ForegroundField,
	BackgroundField,
	Swap,
	Sample,
	Ratio,
	Levels,
	UsePicker,
	Fix,
	Panel
};
/** An audit as a table: pair, sample, ratio, grade. */
function ContrastReport({ results, tokens, className, caption }) {
	const paint = (name) => {
		const c = tokens?.get(name);
		return c ? formatOklch(c) : `var(--${name})`;
	};
	return /* @__PURE__ */ jsxs("table", {
		className: cn("w-full text-[12.5px]", className),
		children: [
			caption ? /* @__PURE__ */ jsx("caption", {
				className: "sr-only",
				children: caption
			}) : null,
			/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
				className: "border-b text-left text-[11px] text-muted-foreground uppercase tracking-wide",
				children: [
					/* @__PURE__ */ jsx("th", {
						className: "py-1 pr-2 font-medium",
						children: "Pair"
					}),
					/* @__PURE__ */ jsx("th", {
						className: "py-1 pr-2 font-medium",
						children: "Sample"
					}),
					/* @__PURE__ */ jsx("th", {
						className: "py-1 pr-2 text-right font-medium",
						children: "Ratio"
					}),
					/* @__PURE__ */ jsx("th", {
						className: "py-1 font-medium",
						children: "Grade"
					})
				]
			}) }),
			/* @__PURE__ */ jsx("tbody", { children: results.map((r) => /* @__PURE__ */ jsxs("tr", {
				className: "border-b last:border-b-0",
				"data-level": r.level,
				children: [
					/* @__PURE__ */ jsxs("td", {
						className: "py-1 pr-2",
						children: [/* @__PURE__ */ jsx("div", {
							className: "font-medium",
							children: r.label
						}), /* @__PURE__ */ jsxs("div", {
							className: "font-mono text-[10.5px] text-muted-foreground",
							children: [
								"--",
								r.fg,
								" on --",
								r.bg
							]
						})]
					}),
					/* @__PURE__ */ jsx("td", {
						className: "py-1 pr-2",
						children: r.use === "ui" ? /* @__PURE__ */ jsx("span", {
							"data-contrast-sample": "",
							className: "inline-flex h-6 w-8 items-center justify-center rounded-[calc(var(--radius)*0.5)] border",
							style: { background: paint(r.bg) },
							children: /* @__PURE__ */ jsx("span", {
								"aria-hidden": true,
								className: "size-3 rounded-full border-2",
								style: { borderColor: paint(r.fg) }
							})
						}) : /* @__PURE__ */ jsx("span", {
							"data-contrast-sample": "",
							className: "inline-flex h-6 items-center rounded-[calc(var(--radius)*0.5)] border px-2 text-[12px] font-medium",
							style: {
								background: paint(r.bg),
								color: paint(r.fg)
							},
							children: "Aa"
						})
					}),
					/* @__PURE__ */ jsx("td", {
						className: "py-1 pr-2 text-right font-mono tabular-nums",
						children: r.formatted
					}),
					/* @__PURE__ */ jsx("td", {
						className: "py-1",
						children: /* @__PURE__ */ jsx(ContrastBadge, { level: r.level })
					})
				]
			}, `${r.fg}/${r.bg}`)) })
		]
	});
}
//#endregion
export { ContrastBadge, ContrastChecker, ContrastReport, useContrastChecker };
