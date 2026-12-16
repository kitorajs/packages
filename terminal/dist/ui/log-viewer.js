"use client";
import { LogView, useLogViewer } from "../react/log-viewer.js";
import { useDefaultLocale, useHydrated } from "@kitora/primitives/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ArrowDown, Check, ChevronDown, ChevronRight, ChevronUp, Clock, Copy, Download, ListEnd, WrapText } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/log-viewer.tsx
/** Default level colours, light and dark. Merge your own through `levelClassNames`. */
const LOG_LEVEL_STYLES = {
	trace: {
		text: "text-zinc-500 dark:text-zinc-400",
		toggle: "data-[active]:bg-zinc-500/10 data-[active]:text-zinc-700 dark:data-[active]:text-zinc-300"
	},
	debug: {
		text: "text-sky-700 dark:text-sky-400",
		toggle: "data-[active]:bg-sky-500/10 data-[active]:text-sky-800 dark:data-[active]:text-sky-300"
	},
	info: {
		text: "text-emerald-700 dark:text-emerald-400",
		toggle: "data-[active]:bg-emerald-500/10 data-[active]:text-emerald-800 dark:data-[active]:text-emerald-300"
	},
	warn: {
		text: "text-amber-800 dark:text-amber-400",
		toggle: "data-[active]:bg-amber-500/15 data-[active]:text-amber-800 dark:data-[active]:text-amber-300",
		row: "bg-amber-500/[0.06]"
	},
	error: {
		text: "text-red-700 dark:text-red-400",
		toggle: "data-[active]:bg-red-500/10 data-[active]:text-red-800 dark:data-[active]:text-red-300",
		row: "bg-red-500/[0.07]"
	},
	fatal: {
		text: "rounded-sm bg-red-600 px-0.5 text-white",
		toggle: "data-[active]:bg-red-600/15 data-[active]:text-red-800 dark:data-[active]:text-red-200",
		row: "bg-red-500/[0.12]"
	}
};
const FALLBACK_LEVEL_STYLE = {
	text: "text-muted-foreground",
	toggle: "data-[active]:bg-muted data-[active]:text-foreground"
};
/**
* Characters a styled row spends before its message: expander 2ch, time 12ch, level 5ch, source
* 10ch, plus the gaps and side padding. The wrap maths subtracts this from the list width.
*/
const LOG_VIEWER_WRAP_INDENT = 36;
const iconButton = "inline-flex h-7 min-w-7 shrink-0 items-center justify-center gap-1 rounded-md px-1.5 text-[12px] text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-muted aria-pressed:text-foreground [&_svg]:size-3.5";
const inputClass = "h-7 min-w-0 rounded-md border bg-background px-2 font-mono text-[12px] outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring data-[invalid]:border-red-500 data-[invalid]:ring-red-500/30 [&::-webkit-search-cancel-button]:hidden";
function levelStyle(level, overrides) {
	return overrides?.[level] ?? LOG_LEVEL_STYLES[level] ?? FALLBACK_LEVEL_STYLE;
}
/**
* The preset's line height: 24 px, so each row's expander is a 24 px tap target with rows that far apart (WCAG 2.5.8).
* The headless `useLogViewer` keeps its own default; a `lineHeight` passed here wins.
*/
const PRESET_LINE_HEIGHT = 24;
/** The styled log viewer. Pass hook options (entries / lines / source…) or a `viewer` from `useLogViewer`. */
function LogViewer(props) {
	const locale = useDefaultLocale();
	const hydrated = useHydrated();
	const own = useLogViewer(props.viewer ? {} : {
		lineHeight: PRESET_LINE_HEIGHT,
		...props
	});
	const viewer = props.viewer ?? own;
	const { classNames: cx, levelClassNames } = props;
	const levelNames = [...viewer.levels.map((l) => l.name), ...[...viewer.counts.keys()].filter((k) => !viewer.levels.some((l) => l.name === k))];
	return /* @__PURE__ */ jsxs(LogView.Root, {
		viewer,
		style: { "--dk-log-line": `${viewer.lineHeight}px` },
		className: cn("flex h-full min-h-0 flex-col bg-background font-mono text-[12px] text-foreground", props.className, cx?.root),
		children: [
			props.toolbar === false ? null : /* @__PURE__ */ jsxs(LogView.Toolbar, {
				className: cn("flex shrink-0 flex-wrap items-center gap-1 border-b px-1.5 py-1", cx?.toolbar),
				children: [
					props.toolbarStart,
					/* @__PURE__ */ jsx("div", {
						className: "flex max-w-full min-w-0 flex-wrap items-center gap-0.5",
						children: levelNames.map((level) => /* @__PURE__ */ jsx(LogView.LevelToggle, {
							level,
							className: cn("inline-flex h-6 shrink-0 items-center gap-1 rounded px-1.5 text-[11px] font-medium text-muted-foreground data-[empty]:italic outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", levelStyle(level, levelClassNames).toggle, cx?.levelToggle),
							children: ({ label, count }) => /* @__PURE__ */ jsxs(Fragment, { children: [label, /* @__PURE__ */ jsx("span", {
								className: "tabular-nums",
								children: count.toLocaleString(locale)
							})] })
						}, level))
					}),
					/* @__PURE__ */ jsx("div", { className: "mx-1 h-4 w-px shrink-0 bg-border" }),
					/* @__PURE__ */ jsx(LogView.Filter, { className: cn(inputClass, "w-20 min-w-0 flex-1 basis-24 sm:max-w-40", cx?.filter) }),
					/* @__PURE__ */ jsxs("div", {
						className: "flex min-w-fit flex-1 basis-32 items-center sm:max-w-56",
						children: [
							/* @__PURE__ */ jsx(LogView.Search, { className: cn(inputClass, "w-full min-w-16", cx?.search) }),
							/* @__PURE__ */ jsx(LogView.SearchCount, { className: "px-1.5 text-[11px] whitespace-nowrap text-muted-foreground tabular-nums data-[empty]:text-red-700 dark:data-[empty]:text-red-400" }),
							/* @__PURE__ */ jsx(IconName, {
								label: "Previous hit",
								children: /* @__PURE__ */ jsx(LogView.SearchStep, {
									direction: -1,
									className: cn(iconButton, cx?.button),
									children: /* @__PURE__ */ jsx(ChevronUp, {})
								})
							}),
							/* @__PURE__ */ jsx(IconName, {
								label: "Next hit",
								children: /* @__PURE__ */ jsx(LogView.SearchStep, {
									direction: 1,
									className: cn(iconButton, cx?.button),
									children: /* @__PURE__ */ jsx(ChevronDown, {})
								})
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "ml-auto flex shrink-0 items-center gap-0.5",
						children: [
							props.toolbarEnd,
							/* @__PURE__ */ jsx(IconName, {
								label: "Relative / absolute timestamps",
								children: /* @__PURE__ */ jsx(LogView.TimeToggle, {
									"aria-label": "Relative timestamps",
									className: cn(iconButton, cx?.button),
									children: /* @__PURE__ */ jsx(Clock, {})
								})
							}),
							/* @__PURE__ */ jsx(IconName, {
								label: "Wrap long lines",
								children: /* @__PURE__ */ jsx(LogView.WrapToggle, {
									className: cn(iconButton, cx?.button),
									children: /* @__PURE__ */ jsx(WrapText, {})
								})
							}),
							/* @__PURE__ */ jsx(IconName, {
								label: "Follow tail",
								children: /* @__PURE__ */ jsx(LogView.FollowButton, {
									className: cn(iconButton, cx?.button),
									children: /* @__PURE__ */ jsx(ListEnd, {})
								})
							}),
							/* @__PURE__ */ jsx(IconName, {
								label: "Export visible lines",
								children: /* @__PURE__ */ jsx(LogView.ExportButton, {
									className: cn(iconButton, cx?.button),
									children: /* @__PURE__ */ jsx(Download, {})
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "relative min-h-0 flex-1",
				children: [/* @__PURE__ */ jsx(LogView.List, {
					wrapIndent: 36,
					className: cn("absolute inset-0 py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", cx?.list),
					empty: props.empty ?? /* @__PURE__ */ jsx("div", {
						className: "absolute inset-0 grid place-items-center font-sans text-[13px] text-muted-foreground",
						children: "No lines match."
					}),
					renderRow: props.renderRow ?? ((row) => /* @__PURE__ */ jsx(LogViewerRow, {
						row,
						classNames: cx,
						levelClassNames
					}))
				}), /* @__PURE__ */ jsx(LogView.JumpToLatest, {
					className: cn("absolute bottom-3 left-1/2 inline-flex h-7 -translate-x-1/2 items-center gap-1.5 rounded-full border bg-background/95 px-3 font-sans text-[12px] font-medium shadow-md backdrop-blur outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[new]:border-primary/40 data-[new]:text-primary", cx?.jump),
					children: (n) => /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ArrowDown, { className: "size-3.5" }), n > 0 ? `Jump to latest (${n.toLocaleString(locale)} new)` : "Jump to latest"] })
				})]
			}),
			props.status === false ? null : /* @__PURE__ */ jsx(LogView.Status, {
				className: cn("flex h-6 shrink-0 items-center gap-3 border-t px-2 font-sans text-[11px] text-muted-foreground tabular-nums", cx?.status),
				children: ({ visible, total, filterMs, following, live }) => /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsxs("bdi", { children: [
						visible.toLocaleString(locale),
						" of ",
						total.toLocaleString(locale),
						" lines"
					] }) }),
					/* @__PURE__ */ jsxs("span", { children: [
						"filtered in ",
						hydrated ? filterMs < 1 ? filterMs.toFixed(2) : filterMs.toFixed(1) : "–",
						" ms"
					] }),
					props.statusEnd,
					live ? /* @__PURE__ */ jsxs("span", {
						className: cn("ml-auto inline-flex items-center gap-1", following && "text-emerald-700 dark:text-emerald-400"),
						children: [/* @__PURE__ */ jsx("span", { className: cn("size-1.5 rounded-full bg-current", following && "animate-pulse") }), following ? "following" : "paused"]
					}) : null
				] })
			})
		]
	});
}
/** The preset's row; exported so a custom `renderRow` can wrap or tweak it. */
function LogViewerRow({ row, classNames: cx, levelClassNames }) {
	const style = levelStyle(row.entry.level, levelClassNames);
	return /* @__PURE__ */ jsxs(LogView.Row, {
		className: cn("group relative px-2 hover:bg-muted/60 data-[hit]:bg-yellow-400/10 data-[active-hit]:bg-yellow-400/25 data-[active-hit]:shadow-[inset_2px_0_0_var(--color-yellow-500)]", style.row, cx?.row),
		children: [/* @__PURE__ */ jsxs(LogView.Line, {
			className: "flex gap-2",
			children: [
				/* @__PURE__ */ jsx(LogView.Expander, {
					className: "inline-flex h-[var(--dk-log-line,24px)] w-6 shrink-0 items-center justify-center rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[disabled]:w-6 data-[disabled]:shrink-0",
					children: (open) => /* @__PURE__ */ jsx(ChevronRight, { className: cn("size-3 transition-transform", open && "rotate-90") })
				}),
				/* @__PURE__ */ jsx(LogView.Time, { className: cn("w-[12ch] shrink-0 text-muted-foreground tabular-nums", cx?.time) }),
				/* @__PURE__ */ jsx(LogView.Level, { className: cn("w-[5ch] shrink-0 self-start text-center text-[11px] font-semibold", style.text, cx?.level) }),
				/* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					render: (p) => /* @__PURE__ */ jsx(LogView.Source, {
						...p,
						title: void 0
					}),
					className: cn("w-[10ch] shrink-0 text-violet-700 dark:text-violet-400", cx?.source),
					children: row.entry.source ?? ""
				}),
				/* @__PURE__ */ jsx(LogView.Message, {
					markClassName: "rounded-[2px] bg-yellow-300/70 text-foreground data-[active]:bg-orange-400 data-[active]:text-black dark:bg-yellow-500/40 dark:data-[active]:bg-orange-400",
					className: cn("min-w-0 flex-1 overflow-hidden", cx?.message)
				}),
				/* @__PURE__ */ jsx(LogView.CopyButton, {
					className: "absolute top-0.5 right-1 hidden h-4 items-center gap-1 rounded border bg-background px-1 font-sans text-[10px] text-muted-foreground shadow-sm group-hover:inline-flex hover:text-foreground focus-visible:inline-flex data-[copied]:inline-flex data-[copied]:text-emerald-700 dark:data-[copied]:text-emerald-400",
					children: (copied) => copied ? /* @__PURE__ */ jsx(Check, { className: "size-3" }) : /* @__PURE__ */ jsx(Copy, { className: "size-3" })
				})
			]
		}), /* @__PURE__ */ jsx(LogView.Detail, { className: cn("ml-[calc(2ch+0.5rem)] border-l pl-3 text-[12px] [&_[data-kind=boolean]]:text-violet-700 [&_[data-kind=close]]:text-muted-foreground [&_[data-kind=null]]:text-muted-foreground [&_[data-kind=number]]:text-sky-700 [&_[data-kind=object]]:text-muted-foreground [&_[data-kind=array]]:text-muted-foreground [&_[data-kind=string]]:text-emerald-700 [&_[data-log-detail-key]]:text-foreground/70 dark:[&_[data-kind=boolean]]:text-violet-400 dark:[&_[data-kind=number]]:text-sky-400 dark:[&_[data-kind=string]]:text-emerald-400", cx?.detail) })]
	});
}
//#endregion
export { LOG_LEVEL_STYLES, LOG_VIEWER_WRAP_INDENT, LogViewer, LogViewerRow };
