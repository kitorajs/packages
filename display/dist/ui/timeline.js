"use client";
import { groupConsecutive } from "../core/groups.js";
import { useDisplayAdapters } from "../react/adapters.js";
import { createContext, useContext } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/timeline.tsx
/** The timeline dot tones, matching the badge tones. */
const TIMELINE_TONES = [
	"neutral",
	"info",
	"success",
	"warning",
	"danger",
	"accent"
];
/** The timeline densities: `default`, or `compact` for activity feeds. */
const TIMELINE_DENSITIES = ["default", "compact"];
const TONE_DOT = {
	neutral: "bg-muted text-muted-foreground ring-border",
	info: "bg-sky-500/12 text-sky-700 ring-sky-500/30 dark:text-sky-300",
	success: "bg-emerald-500/12 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300",
	warning: "bg-amber-500/14 text-amber-700 ring-amber-500/35 dark:text-amber-300",
	danger: "bg-rose-500/12 text-rose-700 ring-rose-500/30 dark:text-rose-300",
	accent: "bg-violet-500/12 text-violet-700 ring-violet-500/30 dark:text-violet-300"
};
const TimelineContext = /* @__PURE__ */ createContext({
	compact: false,
	now: void 0
});
function TimelineRoot({ children, now, density = "default", className }) {
	return /* @__PURE__ */ jsx(TimelineContext.Provider, {
		value: {
			compact: density === "compact",
			now
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("text-[13px]", className),
			"data-timeline": "",
			"data-density": density,
			children
		})
	});
}
/** A heading and the ordered list of its items; consecutive groups are spaced apart. */
function TimelineGroup({ children, name, label = "Timeline", className, headingClassName }) {
	return /* @__PURE__ */ jsxs("section", {
		"aria-label": name,
		className: cn("[&+&]:mt-3", className),
		children: [name ? /* @__PURE__ */ jsx("h4", {
			className: cn("mb-1.5 text-[11.5px] font-medium tracking-wide text-muted-foreground uppercase", headingClassName),
			children: name
		}) : null, /* @__PURE__ */ jsx("ol", {
			"aria-label": name ? void 0 : label,
			className: "relative",
			children
		})]
	});
}
function TimelineItem({ children, connector = true, tone = "neutral", className }) {
	const { compact } = useContext(TimelineContext);
	return /* @__PURE__ */ jsxs("li", {
		className: cn("relative flex gap-3", connector ? compact ? "pb-2.5" : "pb-4" : "pb-0", className),
		"data-tone": tone,
		children: [connector ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: cn("absolute top-0 bottom-0 w-px bg-border", compact ? "top-5 start-[9px]" : "top-7 start-[13px]")
		}) : null, children]
	});
}
function TimelineDot({ icon, tone = "neutral", className }) {
	const { compact } = useContext(TimelineContext);
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		className: cn("relative z-[1] flex shrink-0 items-center justify-center rounded-full ring-1 [&_svg]:size-3.5", compact ? "size-[19px] [&_svg]:size-3" : "size-[27px]", TONE_DOT[tone], className),
		children: icon ?? /* @__PURE__ */ jsx("span", { className: cn("rounded-full bg-current", compact ? "size-1.5" : "size-2") })
	});
}
function TimelineContent({ title, actor, time, children, className, titleClassName, bodyClassName }) {
	const { compact } = useContext(TimelineContext);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("min-w-0 flex-1", compact ? "pt-px" : "pt-1", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-baseline gap-2",
			children: [/* @__PURE__ */ jsxs("div", {
				className: cn("min-w-0 flex-1 leading-snug", titleClassName),
				children: [actor ? /* @__PURE__ */ jsx("span", {
					className: "me-1 font-medium",
					children: actor
				}) : null, /* @__PURE__ */ jsx("span", {
					className: actor ? "text-muted-foreground" : "font-medium",
					children: title
				})]
			}), time]
		}), children ? /* @__PURE__ */ jsx("div", {
			className: cn("mt-1 text-muted-foreground", bodyClassName),
			children
		}) : null]
	});
}
/** A `<time>`: relative to the root's `now` when it has one, else absolute; the absolute form is the tooltip. */
function TimelineTime({ time, label, className }) {
	const { now } = useContext(TimelineContext);
	const { formatters } = useDisplayAdapters();
	const absolute = time ? formatters.dateTime(time) : void 0;
	const text = label ?? (time && now ? formatters.relativeTime(time, now) : absolute);
	return /* @__PURE__ */ jsx(IconName, {
		label: absolute,
		hint: true,
		children: /* @__PURE__ */ jsx("time", {
			dateTime: time?.toISOString(),
			className: cn("shrink-0 text-[11.5px] whitespace-nowrap text-muted-foreground tabular-nums", className),
			children: text
		})
	});
}
/** The preset: events grouped by `group`, each an Item with its Dot and Content › Time. Built only from the public parts. */
function TimelinePreset({ events, label, classNames, renderEvent, className, ...root }) {
	const groups = groupConsecutive(events, (e) => e.group);
	return /* @__PURE__ */ jsx(TimelineRoot, {
		...root,
		className: cn(className, classNames?.root),
		children: groups.map((group, g) => /* @__PURE__ */ jsx(TimelineGroup, {
			name: group.name,
			label,
			headingClassName: classNames?.heading,
			children: group.items.map((event, i) => /* @__PURE__ */ jsxs(TimelineItem, {
				tone: event.tone,
				connector: i < group.items.length - 1,
				className: classNames?.item,
				children: [/* @__PURE__ */ jsx(TimelineDot, {
					icon: event.icon,
					tone: event.tone,
					className: classNames?.dot
				}), renderEvent ? renderEvent(event) : /* @__PURE__ */ jsx(TimelineContent, {
					title: event.title,
					actor: event.actor,
					time: event.time || event.timeLabel ? /* @__PURE__ */ jsx(TimelineTime, {
						time: event.time,
						label: event.timeLabel,
						className: classNames?.time
					}) : null,
					titleClassName: classNames?.title,
					bodyClassName: classNames?.body,
					children: event.body
				})]
			}, event.id))
		}, `${group.name ?? ""}-${g}`))
	});
}
/** A vertical list of events on a rail, grouped under headings, with times absolute or relative to `now`. Compose your own from `Timeline.Root`, `Group`, `Item`, `Dot`, `Content` and `Time`. */
const Timeline = /* @__PURE__ */ Object.assign(TimelinePreset, {
	Root: TimelineRoot,
	Group: TimelineGroup,
	Item: TimelineItem,
	Dot: TimelineDot,
	Content: TimelineContent,
	Time: TimelineTime
});
//#endregion
export { TIMELINE_DENSITIES, TIMELINE_TONES, Timeline };
