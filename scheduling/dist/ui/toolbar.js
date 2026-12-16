"use client";
import { VIEW_SHORTCUTS } from "../react/use-calendar-shortcuts.js";
import { CalendarButton } from "./calendar-button.js";
import { Segmented } from "./segmented.js";
import { useLayoutEffect, useRef, useState } from "react";
import { directionOf } from "@kitora/keyboard/roving";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/toolbar.tsx
/** The text of each view's segment in the view switcher. */
const VIEW_LABELS = {
	month: "Month",
	week: "Week",
	day: "Day",
	agenda: "Agenda",
	timeline: "Timeline"
};
/** The shortcut for a view, for a tooltip ("W"); the bindings themselves live in `useCalendarShortcuts`. */
function viewKey(view) {
	return VIEW_SHORTCUTS[view];
}
/** Previous / Next as one joined pair. */
function StepButtons({ onPrev, onNext, className, classNames }) {
	const ref = useRef(null);
	const [rtl, setRtl] = useState(false);
	useLayoutEffect(() => {
		if (ref.current) setRtl(directionOf(ref.current) === "rtl");
	}, []);
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: cn("flex", className),
		"data-sched-part": "step",
		children: [/* @__PURE__ */ jsx(IconName, {
			label: rtl ? "Previous (→)" : "Previous (←)",
			children: /* @__PURE__ */ jsx(CalendarButton, {
				className: cn("w-7 rounded-e-none px-0", classNames?.prev),
				onClick: onPrev,
				"aria-label": "Previous",
				"data-sched-part": "prev",
				children: /* @__PURE__ */ jsx(ChevronLeft, { className: "size-4 rtl:rotate-180" })
			})
		}), /* @__PURE__ */ jsx(IconName, {
			label: rtl ? "Next (←)" : "Next (→)",
			children: /* @__PURE__ */ jsx(CalendarButton, {
				className: cn("-ms-px w-7 rounded-s-none px-0", classNames?.next),
				onClick: onNext,
				"aria-label": "Next",
				"data-sched-part": "next",
				children: /* @__PURE__ */ jsx(ChevronRight, { className: "size-4 rtl:rotate-180" })
			})
		})]
	});
}
/** The range title, announced politely when it changes. */
function ToolbarTitle({ children, className }) {
	return /* @__PURE__ */ jsx(TruncatedText, {
		render: (props) => /* @__PURE__ */ jsx("h2", {
			...props,
			children: props.children
		}),
		className: cn("text-[14px] font-semibold tabular-nums", className),
		"aria-live": "polite",
		"data-sched-part": "title",
		children
	});
}
/** The views as a segmented toggle group (`aria-pressed` items). Renders nothing for a single view. */
function ViewSwitcher({ view, views, onViewChange, labels, className, classNames }) {
	if (views.length < 2) return null;
	const text = {
		...VIEW_LABELS,
		...labels
	};
	const titles = Object.fromEntries(views.map((v) => [v, `${text[v]} (${viewKey(v)})`]));
	return /* @__PURE__ */ jsx(Segmented, {
		value: view,
		options: views,
		onChange: onViewChange,
		labels: text,
		titles,
		label: "View",
		className,
		classNames
	});
}
/** The standard one-row layout: Today, Previous / Next, the title, extras, the view switcher. */
function CalendarToolbar({ title, view, views, onViewChange, onPrev, onNext, onToday, children, className }) {
	return /* @__PURE__ */ jsxs(ToolbarFrame, {
		className,
		children: [
			/* @__PURE__ */ jsx(IconName, {
				label: "Today (T)",
				hint: true,
				children: /* @__PURE__ */ jsx(CalendarButton, {
					onClick: onToday,
					"data-sched-part": "today",
					children: "Today"
				})
			}),
			/* @__PURE__ */ jsx(StepButtons, {
				onPrev,
				onNext
			}),
			/* @__PURE__ */ jsx(ToolbarTitle, { children: title }),
			/* @__PURE__ */ jsxs("div", {
				className: "ms-auto flex items-center gap-2",
				children: [children, /* @__PURE__ */ jsx(ViewSwitcher, {
					view,
					views,
					onViewChange
				})]
			})
		]
	});
}
/** The toolbar's row: a labelled `role="toolbar"` strip. */
function ToolbarFrame({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex min-h-10 flex-wrap items-center gap-2 border-b px-2 py-1.5 text-[13px]", className),
		role: "toolbar",
		"aria-label": "Calendar",
		"data-sched-part": "toolbar",
		children
	});
}
//#endregion
export { CalendarToolbar, StepButtons, ToolbarFrame, ToolbarTitle, VIEW_LABELS, ViewSwitcher, viewKey };
