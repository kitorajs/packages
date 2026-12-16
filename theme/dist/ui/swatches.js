import { formatHex, formatOklch } from "../core/color.js";
import { contrastRatio } from "../core/contrast.js";
import { SCALE_STEPS } from "../core/scales.js";
import { COLOR_TOKENS } from "../core/theme.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/swatches.tsx
const WHITE = {
	l: 1,
	c: 0,
	h: 0
};
const BLACK = {
	l: 0,
	c: 0,
	h: 0
};
/** Text that reads on a swatch: white or black, whichever contrasts more. */
function labelOn(color) {
	return contrastRatio(WHITE, color) >= contrastRatio(BLACK, color) ? "#fff" : "#000";
}
/** An 11-step ramp as a row of swatches with step names, hex values and a white/black contrast hint. */
function ScaleSwatches({ scale, name = "brand", className, classNames, marked = [] }) {
	return /* @__PURE__ */ jsx("ol", {
		"aria-label": `${name} scale`,
		className: cn("grid grid-cols-11 gap-1", className),
		children: SCALE_STEPS.map((step) => {
			const c = scale[step];
			const onWhite = contrastRatio(c, WHITE);
			return /* @__PURE__ */ jsxs("li", {
				className: "min-w-0",
				"data-step": step,
				"data-marked": marked.includes(step) || void 0,
				children: [
					/* @__PURE__ */ jsx(IconName, {
						label: `${name}-${step} ${formatOklch(c)} · ${onWhite.toFixed(1)}:1 on white`,
						hint: true,
						children: /* @__PURE__ */ jsx("div", {
							className: cn("flex h-10 items-end justify-end rounded-[calc(var(--radius)*0.75)] p-1 text-[10px] font-medium tabular-nums ring-1 ring-black/5 ring-inset dark:ring-white/10", marked.includes(step) && "outline-2 outline-offset-1 outline-foreground", classNames?.swatch),
							style: {
								background: formatOklch(c),
								color: labelOn(c)
							},
							children: onWhite >= 4.5 ? "Aa" : ""
						})
					}),
					/* @__PURE__ */ jsx("div", {
						className: cn("mt-1 text-[11px] font-medium tabular-nums", classNames?.step),
						children: step
					}),
					/* @__PURE__ */ jsx(TruncatedText, {
						render: /* @__PURE__ */ jsx("div", {}),
						className: cn("font-mono text-[10px] text-muted-foreground", classNames?.value),
						children: formatHex(c)
					})
				]
			}, step);
		})
	});
}
/** One labelled colour chip with its OKLCH text. */
function Swatch({ color, label, className }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex min-w-0 items-center gap-2", className),
		children: [/* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: "size-5 shrink-0 rounded-[calc(var(--radius)*0.5)] ring-1 ring-black/10 ring-inset dark:ring-white/15",
			style: { background: formatOklch(color) }
		}), /* @__PURE__ */ jsxs("span", {
			className: "min-w-0",
			children: [/* @__PURE__ */ jsx(TruncatedText, {
				className: "block text-[12px] font-medium",
				children: label
			}), /* @__PURE__ */ jsx(TruncatedText, {
				className: "block font-mono text-[10.5px] text-muted-foreground",
				children: formatOklch(color)
			})]
		})]
	});
}
/** Every colour token of one scheme as a grid of swatches. */
function TokenGrid({ tokens, only = COLOR_TOKENS, className, renderToken }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "token-grid",
		className: cn("grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-x-3 gap-y-2", className),
		children: only.map((t) => /* @__PURE__ */ jsx("div", {
			"data-token": t,
			className: "min-w-0",
			children: renderToken ? renderToken(t, tokens[t]) : /* @__PURE__ */ jsx(Swatch, {
				color: tokens[t],
				label: `--${t}`
			})
		}, t))
	});
}
//#endregion
export { ScaleSwatches, Swatch, TokenGrid, labelOn };
