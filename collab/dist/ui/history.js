"use client";
import { useHistory } from "../react/index.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Redo2, Undo2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { IconName } from "@kitora/ui/icon-name";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/history.tsx
/** Row states. Canonical list. */
const HISTORY_ROW_STATES = {
	applied: "applied",
	current: "current",
	undone: "undone"
};
/** A row's state from its position and the applied count. */
function rowState(position, index) {
	if (position === index - 1) return HISTORY_ROW_STATES.current;
	return position < index ? HISTORY_ROW_STATES.applied : HISTORY_ROW_STATES.undone;
}
const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
/** Undo and Redo buttons with their shortcuts in the tooltip. */
function HistoryControls({ source, labels, icons, className, classNames }) {
	const snap = useHistory(source);
	const mod = isMac() ? "⌘" : "Ctrl+";
	const undo = labels?.undo ?? "Undo";
	const redo = labels?.redo ?? "Redo";
	return /* @__PURE__ */ jsxs("div", {
		"data-can-undo": snap.canUndo || void 0,
		"data-can-redo": snap.canRedo || void 0,
		className: cn("flex items-center gap-0.5", className),
		children: [/* @__PURE__ */ jsx(IconName, {
			label: `${undo} (${mod}Z)`,
			children: /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "icon-sm",
				"aria-label": undo,
				disabled: !snap.canUndo,
				onClick: () => source.undo(),
				className: classNames?.undo,
				children: icons?.undo ?? /* @__PURE__ */ jsx(Undo2, {})
			})
		}), /* @__PURE__ */ jsx(IconName, {
			label: `${redo} (${isMac() ? "⇧⌘Z" : "Ctrl+Y"})`,
			children: /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "icon-sm",
				"aria-label": redo,
				disabled: !snap.canRedo,
				onClick: () => source.redo(),
				className: classNames?.redo,
				children: icons?.redo ?? /* @__PURE__ */ jsx(Redo2, {})
			})
		})]
	});
}
/** A range input over the history: drag to scrub through time. */
function HistoryScrubber({ source, className }) {
	const snap = useHistory(source);
	return /* @__PURE__ */ jsx("input", {
		type: "range",
		"aria-label": "Time travel",
		min: 0,
		max: snap.entries.length,
		value: snap.index,
		disabled: snap.entries.length === 0,
		onChange: (e) => source.goto(Number(e.currentTarget.value)),
		className: cn("h-1.5 w-full cursor-pointer accent-primary disabled:cursor-default disabled:opacity-40", className)
	});
}
/** Default "12:04:31" timestamp (24-hour, compact). */
function formatClock(at) {
	return new Date(at).toLocaleTimeString(void 0, {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: false
	});
}
/** Every step, newest at the bottom; click one to travel to it. */
function HistoryList({ source, formatTime = formatClock, renderEntry, emptyLabel = "Nothing to undo yet", className, classNames }) {
	const snap = useHistory(source);
	const row = "flex h-7 w-full items-center gap-2 rounded-md px-2 text-left text-[12px] outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[state=current]:bg-primary/10 data-[state=current]:font-medium data-[state=undone]:text-muted-foreground/60 data-[state=undone]:line-through decoration-muted-foreground/40";
	return /* @__PURE__ */ jsxs("ol", {
		"aria-label": "History",
		className: cn("flex flex-col gap-px", className),
		children: [
			/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				"data-state": snap.index === 0 ? HISTORY_ROW_STATES.current : HISTORY_ROW_STATES.applied,
				"aria-current": snap.index === 0 ? "step" : void 0,
				onClick: () => source.goto(0),
				className: cn(row, classNames?.row),
				children: [/* @__PURE__ */ jsx("span", { className: "size-1.5 shrink-0 rounded-full bg-muted-foreground/40" }), /* @__PURE__ */ jsx("span", {
					className: "flex-1 text-muted-foreground",
					children: "Start"
				})]
			}) }),
			snap.entries.length === 0 ? /* @__PURE__ */ jsx("li", {
				className: "px-2 py-1 text-[12px] text-muted-foreground",
				children: emptyLabel
			}) : null,
			snap.entries.map((entry, i) => {
				const state = rowState(i, snap.index);
				return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", {
					type: "button",
					"data-state": state,
					"aria-current": state === HISTORY_ROW_STATES.current ? "step" : void 0,
					onClick: () => source.goto(i + 1),
					className: cn(row, classNames?.row),
					children: renderEntry ? renderEntry(entry, state) : /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("span", { className: cn("size-1.5 shrink-0 rounded-full", state === HISTORY_ROW_STATES.undone ? "bg-muted-foreground/30" : "bg-primary") }),
						/* @__PURE__ */ jsx(TruncatedText, {
							measure: "rest",
							className: "flex-1",
							children: entry.label
						}),
						entry.size > 1 ? /* @__PURE__ */ jsxs("span", {
							className: "rounded bg-muted px-1 text-[10px] text-muted-foreground tabular-nums",
							children: ["×", entry.size]
						}) : null,
						/* @__PURE__ */ jsx("span", {
							className: "text-[11px] text-muted-foreground tabular-nums",
							children: formatTime(entry.at)
						})
					] })
				}) }, entry.id);
			})
		]
	});
}
/** The preset: header with Undo / Redo and a step count, the scrubber, and the step list. Built only from the parts above. */
function HistoryPanel({ source, title = "History", formatTime, renderEntry, emptyLabel, hideScrubber = false, className, classNames }) {
	const snap = useHistory(source);
	return /* @__PURE__ */ jsxs("section", {
		"aria-label": title,
		"data-empty": snap.entries.length === 0 || void 0,
		className: cn("flex min-h-0 flex-col rounded-lg border bg-card text-[13px]", className),
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: cn("flex h-9 shrink-0 items-center gap-2 border-b px-2", classNames?.header),
				children: [
					/* @__PURE__ */ jsx("span", {
						className: cn("font-medium", classNames?.title),
						children: title
					}),
					/* @__PURE__ */ jsxs("span", {
						className: cn("text-[11px] text-muted-foreground tabular-nums", classNames?.count),
						children: [
							snap.index,
							"/",
							snap.entries.length
						]
					}),
					/* @__PURE__ */ jsx(HistoryControls, {
						source,
						className: cn("ml-auto", classNames?.controls)
					})
				]
			}),
			hideScrubber ? null : /* @__PURE__ */ jsx("div", {
				className: "border-b px-2.5 py-2",
				children: /* @__PURE__ */ jsx(HistoryScrubber, {
					source,
					className: classNames?.scrubber
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "min-h-0 flex-1 overflow-y-auto p-1",
				children: /* @__PURE__ */ jsx(HistoryList, {
					source,
					formatTime,
					renderEntry,
					emptyLabel,
					className: classNames?.list,
					classNames: { row: classNames?.row }
				})
			})
		]
	});
}
//#endregion
export { HISTORY_ROW_STATES, HistoryControls, HistoryList, HistoryPanel, HistoryScrubber, formatClock, rowState };
