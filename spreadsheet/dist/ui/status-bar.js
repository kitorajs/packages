"use client";
import { useSpreadsheetState } from "../react/store-hooks.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { useDefaultLocale } from "@kitora/primitives/react";
//#region src/ui/status-bar.tsx
/** Number format for the status bar's stats (up to 4 fraction digits). */
const statFormat = /* @__PURE__ */ new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
/** `children` sit after the selection size. Selection size plus Sum / Average / Count of its numbers, like the bar under Excel. */
function SpreadsheetStatusBar({ className, children }) {
	const { store, state } = useSpreadsheetState();
	const locale = useDefaultLocale();
	const stats = store.selectionStats();
	const range = store.currentRange();
	const cells = state.selection.ranges.reduce((n, r) => n + (r.r1 - r.r0 + 1) * (r.c1 - r.c0 + 1), 0);
	return /* @__PURE__ */ jsxs("div", {
		"data-testid": "status-bar",
		className: cn("flex h-6 items-center gap-3 border-t bg-muted/30 px-2 text-[12px] text-muted-foreground tabular-nums", className),
		children: [
			/* @__PURE__ */ jsxs("span", { children: [state.selection.ranges.length > 1 ? `${state.selection.ranges.length} ranges · ` : "", cells > 1 ? `${(range.r1 - range.r0 + 1).toLocaleString(locale)}R × ${(range.c1 - range.c0 + 1).toLocaleString(locale)}C` : store.nameBoxText()] }),
			children,
			/* @__PURE__ */ jsxs("span", {
				className: "ml-auto flex gap-3",
				children: [
					stats && stats.numbers > 1 ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("span", { children: ["Sum ", /* @__PURE__ */ jsx("b", {
						className: "font-medium text-foreground",
						children: statFormat.format(stats.sum)
					})] }), /* @__PURE__ */ jsxs("span", { children: ["Average ", /* @__PURE__ */ jsx("b", {
						className: "font-medium text-foreground",
						children: statFormat.format(stats.sum / stats.numbers)
					})] })] }) : null,
					stats && stats.count > 1 ? /* @__PURE__ */ jsxs("span", { children: ["Count ", /* @__PURE__ */ jsx("b", {
						className: "font-medium text-foreground",
						children: stats.count.toLocaleString(locale)
					})] }) : null,
					/* @__PURE__ */ jsxs("span", { children: [
						state.rows.toLocaleString(locale),
						" × ",
						state.cols,
						" cells"
					] })
				]
			})
		]
	});
}
//#endregion
export { SpreadsheetStatusBar };
