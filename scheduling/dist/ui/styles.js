//#region src/ui/styles.ts
/** The classes for each event colour, light and dark. */
const COLOR_CLASSES = {
	blue: {
		tile: "border-s-blue-500 bg-blue-50 text-blue-950 dark:bg-blue-500/20 dark:text-blue-50",
		solid: "bg-blue-600 text-white",
		track: "bg-blue-500/35",
		dot: "bg-blue-500",
		fg: "text-blue-500"
	},
	violet: {
		tile: "border-s-violet-500 bg-violet-50 text-violet-950 dark:bg-violet-500/20 dark:text-violet-50",
		solid: "bg-violet-600 text-white",
		track: "bg-violet-500/35",
		dot: "bg-violet-500",
		fg: "text-violet-500"
	},
	green: {
		tile: "border-s-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-500/20 dark:text-emerald-50",
		solid: "bg-emerald-700 text-white",
		track: "bg-emerald-500/35",
		dot: "bg-emerald-500",
		fg: "text-emerald-500"
	},
	amber: {
		tile: "border-s-amber-500 bg-amber-50 text-amber-950 dark:bg-amber-500/20 dark:text-amber-50",
		solid: "bg-amber-500 text-amber-950",
		track: "bg-amber-500/35",
		dot: "bg-amber-500",
		fg: "text-amber-500"
	},
	rose: {
		tile: "border-s-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-500/20 dark:text-rose-50",
		solid: "bg-rose-600 text-white",
		track: "bg-rose-500/35",
		dot: "bg-rose-500",
		fg: "text-rose-500"
	},
	cyan: {
		tile: "border-s-cyan-500 bg-cyan-50 text-cyan-950 dark:bg-cyan-500/20 dark:text-cyan-50",
		solid: "bg-cyan-700 text-white",
		track: "bg-cyan-500/35",
		dot: "bg-cyan-500",
		fg: "text-cyan-500"
	},
	slate: {
		tile: "border-s-slate-500 bg-slate-100 text-slate-900 dark:bg-slate-500/25 dark:text-slate-50",
		solid: "bg-slate-500 text-white",
		track: "bg-slate-500/35",
		dot: "bg-slate-500",
		fg: "text-slate-500"
	}
};
/** The colour an event or task without `color` draws in. */
const DEFAULT_COLOR = "blue";
/** The classes for an event colour, or for {@link DEFAULT_COLOR} when unset. */
function colorOf(color) {
	return COLOR_CLASSES[color ?? "blue"];
}
/** Focus ring every interactive surface in the kit uses. */
const FOCUS_RING = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";
/**
* The calendar toolbar's outlined, small look (the ui Button `outline` / `sm` surface) for
* collections' `ToolbarButton`. Give it to any extra button a host puts in the row so Today,
* Previous, Next and that button match: `<ToolbarButton className={CALENDAR_TOOLBAR_BUTTON_CLASS}>`.
*/
const CALENDAR_TOOLBAR_BUTTON_CLASS = "rounded-md border border-border bg-card px-2.5 text-[12px] font-medium text-foreground shadow-[0_1px_1px_0_rgb(0_0_0/0.03)] hover:border-border-strong hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";
//#endregion
export { CALENDAR_TOOLBAR_BUTTON_CLASS, COLOR_CLASSES, DEFAULT_COLOR, FOCUS_RING, colorOf };
