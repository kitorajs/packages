"use client";
import { formatOklch } from "../core/color.js";
import { WCAG, auditContrast } from "../core/contrast.js";
import { RADIUS_RANGE, nearestStep } from "../core/scales.js";
import { DEFAULT_THEME_CONFIG, SCHEMES, tokenMap } from "../core/theme.js";
import { BRAND_PRESETS } from "../core/presets.js";
import { ThemeScope, useControllable, useThemeDesigner } from "../react/index.js";
import { ColorField, DensityToggle, SegmentedControl } from "./controls.js";
import { ScaleSwatches, TokenGrid } from "./swatches.js";
import { ContrastBadge, ContrastReport } from "./contrast.js";
import { ThemeSampler } from "./sampler.js";
import { createContext, useContext, useId, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Check, Copy, Download, RotateCcw } from "lucide-react";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { Slider } from "@kitora/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kitora/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@kitora/ui/toggle-group";
//#region src/ui/designer.tsx
const DesignerContext = /* @__PURE__ */ createContext(null);
/** The designer state from the nearest `ThemeDesigner.Root`. */
function useDesigner() {
	const v = useContext(DesignerContext);
	if (!v) throw new Error("ThemeDesigner parts need <ThemeDesigner.Root>");
	return v;
}
/** The designer's root: runs {@link useThemeDesigner} with its options and shares the state with every part inside it. */
function Root({ children, className, ...options }) {
	const state = useThemeDesigner(options);
	return /* @__PURE__ */ jsx(DesignerContext.Provider, {
		value: state,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "theme-designer",
			className,
			children
		})
	});
}
/** A label above a control, the designer's field rhythm. */
function Field({ label, labelId, hint, children, className }) {
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": label,
		className: cn("grid gap-1", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-baseline justify-between gap-2 text-[11.5px] font-medium text-muted-foreground",
			children: [/* @__PURE__ */ jsx("span", {
				id: labelId,
				children: label
			}), hint ? /* @__PURE__ */ jsx("span", {
				className: "font-normal tabular-nums",
				children: hint
			}) : null]
		}), children]
	});
}
/** The brand colour field: a colour input plus a row of preset swatches. */
function BrandField({ presets = BRAND_PRESETS, className, renderPreset }) {
	const s = useDesigner();
	const current = formatOklch(s.config.brand);
	const selectedId = presets.find((p) => formatOklch(p.color) === current)?.id;
	return /* @__PURE__ */ jsxs(Field, {
		label: "Brand colour",
		className,
		children: [/* @__PURE__ */ jsx(ColorField, {
			label: "Brand colour",
			value: s.config.brand,
			onChange: (c) => s.update({ brand: {
				l: c.l,
				c: c.c,
				h: c.h
			} })
		}), presets.length === 0 ? null : renderPreset ? /* @__PURE__ */ jsx("div", {
			className: "mt-0.5 flex flex-wrap gap-1",
			children: presets.map((p) => /* @__PURE__ */ jsx("span", {
				className: "contents",
				children: renderPreset(p, {
					selected: p.id === selectedId,
					select: () => s.update({ brand: p.color })
				})
			}, p.id))
		}) : /* @__PURE__ */ jsx(ToggleGroup, {
			"aria-label": "Brand presets",
			spacing: 1,
			value: selectedId ? [selectedId] : [],
			onValueChange: (next) => {
				const preset = presets.find((p) => p.id === next[0]);
				if (preset) s.update({ brand: preset.color });
			},
			className: "mt-0.5 flex-wrap",
			children: presets.map((p) => /* @__PURE__ */ jsx(IconName, {
				label: p.label,
				children: /* @__PURE__ */ jsx(ToggleGroupItem, {
					value: p.id,
					"aria-label": p.label,
					className: "size-5 min-w-0 rounded-full p-0 ring-1 ring-black/10 ring-inset transition-transform hover:scale-110 hover:bg-transparent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:ring-1 focus-visible:ring-offset-0 aria-pressed:outline-2 aria-pressed:outline-solid aria-pressed:outline-offset-1 aria-pressed:outline-foreground dark:ring-white/15",
					style: { background: formatOklch(p.color) }
				})
			}, p.id))
		})]
	});
}
/** The base radius slider, with the value in rem and px and a corner preview. */
function RadiusField({ className }) {
	const s = useDesigner();
	const r = s.config.radius;
	const labelId = useId();
	return /* @__PURE__ */ jsx(Field, {
		label: "Radius",
		labelId,
		hint: `${r}rem · ${Math.round(r * 16)}px`,
		className,
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex h-7 items-center gap-2",
			children: [/* @__PURE__ */ jsx(Slider, {
				"aria-labelledby": labelId,
				min: RADIUS_RANGE.min,
				max: RADIUS_RANGE.max,
				step: RADIUS_RANGE.step,
				value: [r],
				onValueChange: (v) => {
					const next = Array.isArray(v) ? v[0] : v;
					if (typeof next === "number") s.update({ radius: next });
				}
			}), /* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "size-5 shrink-0 border-2 border-b-0 border-l-0 border-foreground/60",
				style: { borderTopRightRadius: `${r * 1.5}rem` }
			})]
		})
	});
}
/** The density toggle: compact or comfortable. */
function DensityField({ className }) {
	const s = useDesigner();
	return /* @__PURE__ */ jsx(Field, {
		label: "Density",
		hint: `--spacing ${s.theme.density.spacing}rem`,
		className,
		children: /* @__PURE__ */ jsx(DensityToggle, {
			value: s.config.density,
			onChange: (density) => s.update({ density })
		})
	});
}
/** Chroma of brand-tinted greys: visible in a swatch, invisible in text. */
const BRAND_TINT_CHROMA = .012;
/** The greys' tint: cool (Kitora's), tinted with the brand hue, or pure neutral. */
function NeutralField({ className }) {
	const s = useDesigner();
	const n = s.config.neutral;
	const value = n.chroma === 0 ? "pure" : n.hue === DEFAULT_THEME_CONFIG.neutral.hue && n.chroma === DEFAULT_THEME_CONFIG.neutral.chroma ? "cool" : "brand";
	const set = (v) => s.update({ neutral: v === "cool" ? DEFAULT_THEME_CONFIG.neutral : v === "pure" ? {
		hue: 0,
		chroma: 0
	} : {
		hue: s.config.brand.h,
		chroma: BRAND_TINT_CHROMA
	} });
	return /* @__PURE__ */ jsx(Field, {
		label: "Greys",
		className,
		children: /* @__PURE__ */ jsx(SegmentedControl, {
			label: "Greys",
			value,
			onChange: set,
			options: [
				{
					value: "cool",
					label: "Cool"
				},
				{
					value: "brand",
					label: "Brand tint"
				},
				{
					value: "pure",
					label: "Neutral"
				}
			]
		})
	});
}
/** The text contrast target the generator meets: AA (4.5:1) or AAA (7:1). */
function ContrastField({ className }) {
	const s = useDesigner();
	const value = s.config.contrast >= WCAG.AAA_TEXT ? "AAA" : "AA";
	return /* @__PURE__ */ jsx(Field, {
		label: "Text contrast target",
		hint: `${s.config.contrast}:1`,
		className,
		children: /* @__PURE__ */ jsx(SegmentedControl, {
			label: "Text contrast target",
			value,
			onChange: (v) => s.update({ contrast: v === "AAA" ? WCAG.AAA_TEXT : WCAG.AA_TEXT }),
			options: [{
				value: "AA",
				label: "AA 4.5"
			}, {
				value: "AAA",
				label: "AAA 7"
			}]
		})
	});
}
/** Which scheme the preview shows: the page's, light or dark. */
function SchemeField({ className }) {
	const s = useDesigner();
	return /* @__PURE__ */ jsx(Field, {
		label: "Preview",
		className,
		children: /* @__PURE__ */ jsx(SegmentedControl, {
			label: "Preview scheme",
			value: s.previewScheme,
			onChange: s.setPreviewScheme,
			options: [
				{
					value: "page",
					label: "Page"
				},
				{
					value: "light",
					label: "Light"
				},
				{
					value: "dark",
					label: "Dark"
				}
			]
		})
	});
}
/** A button that puts the config back to its starting value. */
function Reset({ className }) {
	const s = useDesigner();
	return /* @__PURE__ */ jsxs(Button, {
		type: "button",
		variant: "ghost",
		size: "sm",
		onClick: s.reset,
		className,
		children: [/* @__PURE__ */ jsx(RotateCcw, {}), " Reset"]
	});
}
/** The children (default: {@link ThemeSampler}) inside a ThemeScope carrying the designed theme. */
function Preview({ children, className, scheme }) {
	const s = useDesigner();
	const pinned = scheme ?? (s.previewScheme === "page" ? void 0 : s.previewScheme);
	return /* @__PURE__ */ jsx(ThemeScope, {
		theme: s.theme,
		scheme: pinned,
		className: cn("overflow-hidden rounded-lg border", className),
		children: children ?? /* @__PURE__ */ jsx(ThemeSampler, {})
	});
}
/** The generated brand ramp, with the step nearest the brand colour marked. */
function Scale({ className }) {
	const s = useDesigner();
	return /* @__PURE__ */ jsx(ScaleSwatches, {
		scale: s.theme.brandScale,
		marked: [nearestStep(s.config.brand.l)],
		className
	});
}
/** Every colour token of one scheme of the designed theme. */
function Tokens({ scheme = "light", className }) {
	const s = useDesigner();
	return /* @__PURE__ */ jsx(TokenGrid, {
		tokens: s.theme[scheme],
		className
	});
}
/** Contrast audit of both schemes plus every adjustment the generator made. */
function Report({ className }) {
	const s = useDesigner();
	return /* @__PURE__ */ jsxs("div", {
		className: cn("grid gap-4 lg:grid-cols-2", className),
		children: [SCHEMES.map((scheme) => {
			const tokens = tokenMap(s.theme, scheme);
			const { results } = auditContrast(tokens);
			const fails = results.filter((r) => r.level === "fail").length;
			return /* @__PURE__ */ jsxs("section", {
				"aria-label": `${scheme} contrast`,
				className: "min-w-0",
				children: [/* @__PURE__ */ jsxs("h4", {
					className: "mb-1 flex items-center gap-2 text-[12px] font-semibold capitalize",
					children: [scheme, /* @__PURE__ */ jsx(ContrastBadge, {
						level: fails === 0 ? "AA" : "fail",
						label: fails === 0 ? "All pairs" : `${fails} pair${fails === 1 ? "" : "s"}`
					})]
				}), /* @__PURE__ */ jsx(ThemeScope, {
					theme: s.theme,
					scheme,
					className: "rounded-md border px-2",
					children: /* @__PURE__ */ jsx(ContrastReport, {
						results,
						tokens,
						caption: `${scheme} scheme contrast`
					})
				})]
			}, scheme);
		}), /* @__PURE__ */ jsxs("section", {
			"aria-label": "Adjustments",
			className: "lg:col-span-2",
			children: [/* @__PURE__ */ jsx("h4", {
				className: "mb-1 text-[12px] font-semibold",
				children: "Adjustments"
			}), s.theme.adjustments.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "text-[12px] text-muted-foreground",
				children: "None: every generated pair met the target as chosen."
			}) : /* @__PURE__ */ jsx("ul", {
				className: "grid gap-0.5 text-[12px]",
				children: s.theme.adjustments.map((a) => /* @__PURE__ */ jsxs("li", {
					className: "flex flex-wrap items-center gap-x-2 font-mono text-[11.5px]",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "w-10 text-muted-foreground",
							children: a.scheme
						}),
						/* @__PURE__ */ jsxs("span", { children: ["--", a.token] }),
						/* @__PURE__ */ jsxs("span", {
							className: "text-muted-foreground",
							children: [
								formatOklch(a.from),
								" → ",
								formatOklch(a.to)
							]
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "font-sans text-muted-foreground",
							children: [
								"(",
								a.reason,
								")"
							]
						})
					]
				}, `${a.scheme}-${a.token}`))
			})]
		})]
	});
}
/** How long Copy shows its check (or its failure). */
const COPIED_MS = 1400;
/** One tab per exporter: the generated text, Copy and Download (through the Root's `actions`). */
function Export({ className, classNames, exporters, format, defaultFormat, onFormatChange }) {
	const s = useDesigner();
	const list = exporters ?? s.exporters;
	const [active, setActive] = useControllable(format, defaultFormat ?? list[0]?.id ?? "", onFormatChange);
	const [copy, setCopy] = useState("idle");
	const exporter = list.find((e) => e.id === active) ?? list[0];
	if (!exporter) return null;
	const text = exporter.export(s.theme);
	const flash = (state) => (setCopy(state), setTimeout(() => setCopy("idle"), COPIED_MS));
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "theme-export",
		"data-format": exporter.id,
		className: cn("min-w-0", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("mb-1.5 flex flex-wrap items-center gap-2", classNames?.toolbar),
			children: [
				/* @__PURE__ */ jsx(SegmentedControl, {
					label: "Export format",
					value: exporter.id,
					onChange: setActive,
					options: list.map((e) => ({
						value: e.id,
						label: e.label
					}))
				}),
				/* @__PURE__ */ jsx("span", {
					className: "font-mono text-[11px] text-muted-foreground",
					children: exporter.filename
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "ml-auto flex gap-1",
					children: [/* @__PURE__ */ jsxs(Button, {
						type: "button",
						size: "sm",
						variant: "outline",
						"data-state": copy,
						onClick: () => void s.actions.copy(text).then(() => flash("copied"), () => flash("failed")),
						children: [
							copy === "copied" ? /* @__PURE__ */ jsx(Check, {}) : /* @__PURE__ */ jsx(Copy, {}),
							" ",
							copy === "copied" ? "Copied" : copy === "failed" ? "Copy failed" : "Copy"
						]
					}), /* @__PURE__ */ jsxs(Button, {
						type: "button",
						size: "sm",
						variant: "outline",
						onClick: () => s.actions.download(exporter.filename, text),
						children: [/* @__PURE__ */ jsx(Download, {}), " Download"]
					})]
				})
			]
		}), /* @__PURE__ */ jsx("pre", {
			"data-language": exporter.language,
			"aria-label": `${exporter.label} output`,
			tabIndex: 0,
			className: cn("max-h-80 overflow-auto rounded-md border bg-muted/40 p-2.5 font-mono text-[11.5px] leading-relaxed", classNames?.output),
			children: text
		})]
	});
}
/** The Panel's views, in tab order. */
const DESIGNER_SECTIONS = [
	"preview",
	"scale",
	"contrast",
	"export"
];
const SECTION_LABEL = {
	preview: "Preview",
	scale: "Scale and tokens",
	contrast: "Contrast",
	export: "Export"
};
/** The ready-made designer, built only from the parts above. `preview` replaces the sampler. */
function Panel({ preview, className, classNames, section: sectionProp, defaultSection = "preview", onSectionChange, ...options }) {
	const [section, setSection] = useControllable(sectionProp, defaultSection, onSectionChange);
	const card = "rounded-lg border bg-card p-3";
	return /* @__PURE__ */ jsxs(Root, {
		...options,
		className: cn("grid grid-cols-1 gap-3 md:grid-cols-[14rem_minmax(0,1fr)]", className),
		children: [/* @__PURE__ */ jsxs("aside", {
			"aria-label": "Theme controls",
			className: cn("grid content-start gap-3", card, classNames?.controls),
			children: [
				/* @__PURE__ */ jsx(BrandField, {}),
				/* @__PURE__ */ jsx(RadiusField, {}),
				/* @__PURE__ */ jsx(DensityField, {}),
				/* @__PURE__ */ jsx(NeutralField, {}),
				/* @__PURE__ */ jsx(ContrastField, {}),
				/* @__PURE__ */ jsx(SchemeField, {}),
				/* @__PURE__ */ jsx(Reset, { className: "justify-self-start" })
			]
		}), /* @__PURE__ */ jsxs(Tabs, {
			value: section,
			onValueChange: (next) => {
				const view = DESIGNER_SECTIONS.find((v) => v === next);
				if (view) setSection(view);
			},
			"data-section": section,
			className: cn("grid min-w-0 content-start gap-2", classNames?.main),
			children: [
				/* @__PURE__ */ jsx(TabsList, {
					"aria-label": "Designer view",
					className: cn("h-7 justify-self-start", classNames?.tabs),
					children: DESIGNER_SECTIONS.map((v) => /* @__PURE__ */ jsx(TabsTrigger, {
						value: v,
						className: "px-2 text-[12px]",
						children: SECTION_LABEL[v]
					}, v))
				}),
				/* @__PURE__ */ jsx(TabsContent, {
					value: "preview",
					children: /* @__PURE__ */ jsx(Preview, {
						className: classNames?.preview,
						children: preview
					})
				}),
				/* @__PURE__ */ jsxs(TabsContent, {
					value: "scale",
					className: cn("grid gap-3", card, classNames?.scale),
					children: [/* @__PURE__ */ jsx(Scale, {}), /* @__PURE__ */ jsx(Tokens, {})]
				}),
				/* @__PURE__ */ jsx(TabsContent, {
					value: "contrast",
					children: /* @__PURE__ */ jsx(Report, { className: cn(card, classNames?.report) })
				}),
				/* @__PURE__ */ jsx(TabsContent, {
					value: "export",
					children: /* @__PURE__ */ jsx(Export, { className: cn(card, classNames?.export) })
				})
			]
		})]
	});
}
/** The theme designer: `ThemeDesigner.Root` + parts, or `ThemeDesigner.Panel` ready-made. */
const ThemeDesigner = {
	Root,
	Field,
	BrandField,
	RadiusField,
	DensityField,
	NeutralField,
	ContrastField,
	SchemeField,
	Reset,
	Preview,
	Scale,
	Tokens,
	Report,
	Export,
	Panel
};
//#endregion
export { DESIGNER_SECTIONS, ThemeDesigner, useDesigner };
