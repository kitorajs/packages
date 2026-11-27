"use client";
import { groupActivityByDay } from "../core/audit.js";
import { useChatFormatters } from "../react/formatters.js";
import { useControllable } from "../react/controllable.js";
import { ChatAvatar, RenderedText } from "./parts.js";
import { useMemo } from "react";
import { useDefaultTimeZone } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/activity.tsx
/** A feed of activity events under day headings on a timeline rail, with optional kind filter chips. Takes plain data, no chat store. */
function ActivityFeed({ events, users, kinds, icon, onSelect, now, className, kind: kindProp, defaultKind = null, onKindChange }) {
	const fmt = useChatFormatters();
	const timeZone = useDefaultTimeZone();
	const [kind, setKind] = useControllable({
		value: kindProp,
		defaultValue: defaultKind,
		onChange: onKindChange
	});
	const days = useMemo(() => groupActivityByDay(kind ? events.filter((e) => e.kind === kind) : events, timeZone), [
		events,
		kind,
		timeZone
	]);
	const user = (id) => users.find((u) => u.id === id) ?? {
		id,
		name: "Someone",
		handle: "someone"
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("text-[13px]", className),
		children: [
			kinds?.length ? /* @__PURE__ */ jsx("div", {
				role: "toolbar",
				"aria-label": "Filter activity",
				className: "mb-2 flex flex-wrap gap-1",
				children: [{
					id: "",
					label: "All"
				}, ...kinds].map((k) => {
					const on = (kind ?? "") === k.id;
					return /* @__PURE__ */ jsx("button", {
						type: "button",
						"aria-pressed": on,
						"data-state": on ? "on" : "off",
						onClick: () => setKind(k.id || null),
						className: cn("h-6 rounded-full border px-2.5 text-xs", on ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:border-border-strong hover:text-foreground"),
						children: k.label
					}, k.id || "all");
				})
			}) : null,
			days.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "py-6 text-center text-xs text-muted-foreground",
				children: "No activity."
			}) : null,
			days.map((d) => /* @__PURE__ */ jsxs("section", {
				"aria-label": fmt.day(d.dayStart, now),
				children: [/* @__PURE__ */ jsx("h3", {
					className: "sticky top-0 z-10 bg-background/95 py-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase backdrop-blur",
					children: fmt.day(d.dayStart, now)
				}), /* @__PURE__ */ jsx("ol", {
					className: "relative ms-3 border-s pb-2",
					children: d.events.map((e) => {
						const a = user(e.actorId);
						const Row = onSelect ? "button" : "div";
						return /* @__PURE__ */ jsxs("li", {
							"data-kind": e.kind,
							className: "relative ps-5",
							children: [/* @__PURE__ */ jsx("span", {
								className: "absolute top-1.5 -start-[11px] grid size-[21px] place-items-center rounded-full border bg-background text-muted-foreground [&_svg]:size-3",
								children: icon ? icon(e) : /* @__PURE__ */ jsx(ChatAvatar, {
									user: a,
									size: 17,
									className: "[&>span]:rounded-full"
								})
							}), /* @__PURE__ */ jsxs(Row, {
								type: onSelect ? "button" : void 0,
								onClick: onSelect ? () => onSelect(e) : void 0,
								className: cn("block w-full rounded-md px-2 py-1.5 text-start", onSelect && "hover:bg-muted/60"),
								children: [/* @__PURE__ */ jsxs("span", {
									className: "flex items-baseline gap-1",
									children: [/* @__PURE__ */ jsxs("span", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ jsx("span", {
												className: "font-semibold",
												children: a.name
											}),
											" ",
											/* @__PURE__ */ jsx("span", {
												className: "text-muted-foreground",
												children: e.verb
											}),
											" ",
											/* @__PURE__ */ jsx("span", {
												className: "font-medium",
												children: e.target
											})
										]
									}), /* @__PURE__ */ jsx("time", {
										dateTime: new Date(e.at).toISOString(),
										className: "shrink-0 text-[11px] text-muted-foreground tabular-nums",
										children: fmt.relative(e.at, now)
									})]
								}), e.detail ? /* @__PURE__ */ jsx("span", {
									className: "mt-1 block rounded-md border bg-muted/40 px-2 py-1 text-xs leading-5 text-foreground/80",
									children: /* @__PURE__ */ jsx(RenderedText, {
										text: e.detail,
										users
									})
								}) : null]
							})]
						}, e.id);
					})
				})]
			}, d.dayStart))
		]
	});
}
//#endregion
export { ActivityFeed };
