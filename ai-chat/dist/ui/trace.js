"use client";
import { useDisclosure } from "../react/use-disclosure.js";
import { Children, createContext, useContext, useEffect, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Bot, Check, ChevronRight, Clock, Loader2, Minus, X } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Shimmer } from "@kitora/ui/shimmer";
//#region src/ui/trace.tsx
/** "4.2s", "1m 3s": short durations for reasoning, tool and step timings. */
function formatDuration(ms) {
	if (ms < 1e3) return `${Math.max(0, Math.round(ms))}ms`;
	const s = ms / 1e3;
	if (s < 60) return `${s < 10 ? s.toFixed(1) : Math.round(s)}s`;
	return `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`;
}
/** The one status map: the word for each status and the tinted badge `ToolCallCard` draws it in. */
const TRACE_STATUS = {
	pending: {
		label: "Waiting",
		className: "text-amber-700 bg-amber-500/10 dark:text-amber-300",
		iconClassName: ""
	},
	running: {
		label: "Running",
		className: "text-sky-700 bg-sky-500/10 dark:text-sky-300",
		iconClassName: "text-sky-700 dark:text-sky-300"
	},
	done: {
		label: "Done",
		className: "text-emerald-700 bg-emerald-500/10 dark:text-emerald-300",
		iconClassName: "text-emerald-700 dark:text-emerald-300"
	},
	error: {
		label: "Failed",
		className: "text-red-700 bg-red-500/10 dark:text-red-300",
		iconClassName: "text-red-700 dark:text-red-300"
	},
	skipped: {
		label: "Skipped",
		className: "text-muted-foreground bg-muted",
		iconClassName: ""
	}
};
/** A tool call's status as a step status (`result` is `done`). */
function toolStepStatus(status) {
	return status === "result" ? "done" : status;
}
/** The status icon (decorative: the status is always also in text). Spins while running, unless the reader asked for less motion. */
function TraceStatusIcon({ status, className }) {
	switch (status) {
		case "pending": return /* @__PURE__ */ jsx(Clock, {
			"aria-hidden": true,
			className
		});
		case "running": return /* @__PURE__ */ jsx(Loader2, {
			"aria-hidden": true,
			className: cn("animate-spin motion-reduce:animate-none", className)
		});
		case "done": return /* @__PURE__ */ jsx(Check, {
			"aria-hidden": true,
			className
		});
		case "error": return /* @__PURE__ */ jsx(X, {
			"aria-hidden": true,
			className
		});
		case "skipped": return /* @__PURE__ */ jsx(Minus, {
			"aria-hidden": true,
			className
		});
	}
}
/** The status of a list of steps: failed if one failed, running while one runs or some are done and some wait, done when all are. */
function traceStatusOf(statuses) {
	if (statuses.includes("error")) return "error";
	if (statuses.includes("running")) return "running";
	const finished = statuses.filter((s) => s === "done" || s === "skipped").length;
	if (statuses.length > 0 && finished === statuses.length) return "done";
	return finished > 0 ? "running" : "pending";
}
/** True inside a `Trace` or `TraceSteps` list, where a step is an `<li>`; a step drawn on its own is a `<div>`. */
const InListContext = /* @__PURE__ */ createContext(false);
/** The current time, refreshed every second while `active` (null until mounted, so a server render and hydration agree). */
function useTicker(active) {
	const [now, setNow] = useState(null);
	useEffect(() => {
		setNow(Date.now());
		if (!active) return;
		const id = setInterval(() => setNow(Date.now()), 1e3);
		return () => clearInterval(id);
	}, [active]);
	return now;
}
/** An ordered list of steps: compose `TraceStep`s, or pass `steps` as data. */
function Trace({ label = "Steps", steps, status, className, children, ...props }) {
	const state = status ?? (steps ? traceStatusOf(steps.map((s) => s.status)) : void 0);
	return /* @__PURE__ */ jsx(InListContext.Provider, {
		value: true,
		children: /* @__PURE__ */ jsx("ol", {
			"aria-label": label,
			"data-slot": "trace",
			"data-state": state,
			className: cn("my-1 flex flex-col gap-0.5", className),
			...props,
			children: children ?? steps?.map((step) => /* @__PURE__ */ jsx(TraceDataStep, { step }, step.id))
		})
	});
}
/** A data step with the streaming pattern: open while it runs, and the reader's click wins. */
function TraceDataStep({ step }) {
	const [userOpen, setUserOpen] = useState();
	const nested = step.children && step.children.length > 0;
	return /* @__PURE__ */ jsxs(TraceStep, {
		status: step.status,
		title: step.title,
		description: step.description,
		icon: step.icon,
		startedAt: step.startedAt,
		endedAt: step.endedAt,
		open: userOpen ?? step.status === "running",
		onOpenChange: setUserOpen,
		"data-step-id": step.id,
		children: [step.detail !== void 0 && step.detail !== null ? /* @__PURE__ */ jsx(TraceDetail, { children: step.detail }) : null, nested ? /* @__PURE__ */ jsx(TraceSteps, { children: step.children?.map((child) => /* @__PURE__ */ jsx(TraceDataStep, { step: child }, child.id)) }) : null]
	});
}
/** One step: icon, title (shimmering while running), status in text, duration, description, and folded detail or nested steps. */
function TraceStep({ status = "pending", title, description, icon, startedAt, endedAt, statusLabel, open: openProp, defaultOpen, onOpenChange, className, children, ...props }) {
	const inList = useContext(InListContext);
	const { open, triggerProps, regionProps } = useDisclosure({
		open: openProp,
		defaultOpen,
		onOpenChange
	});
	const collapsible = Children.toArray(children).length > 0;
	const now = useTicker(status === "running" && startedAt !== void 0 && endedAt === void 0);
	const end = endedAt ?? (status === "running" ? now : null);
	const duration = startedAt !== void 0 && end !== null && end !== void 0 ? formatDuration(end - startedAt) : null;
	const spoken = statusLabel === false ? null : statusLabel ?? TRACE_STATUS[status].label.toLowerCase();
	const Item = inList ? "li" : "div";
	const summary = /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("span", {
		className: "flex min-w-0 items-center gap-1.5",
		children: [
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: cn("contents", icon ? void 0 : TRACE_STATUS[status].iconClassName),
				children: icon ?? /* @__PURE__ */ jsx(TraceStatusIcon, {
					status,
					className: "size-3.5 shrink-0"
				})
			}),
			/* @__PURE__ */ jsx(TruncatedText, {
				measure: "rest",
				children: /* @__PURE__ */ jsx(Shimmer, {
					active: status === "running",
					children: title
				})
			}),
			spoken ? /* @__PURE__ */ jsxs("span", {
				className: "sr-only",
				children: [", ", spoken]
			}) : null
		]
	}), duration ? /* @__PURE__ */ jsx("span", {
		"data-slot": "trace-step-duration",
		className: "shrink-0 text-[11px] tabular-nums",
		children: duration
	}) : null] });
	return /* @__PURE__ */ jsxs(Item, {
		"data-slot": "trace-step",
		"data-status": status,
		"data-state": collapsible ? triggerProps["data-state"] : void 0,
		className,
		...props,
		children: [
			collapsible ? /* @__PURE__ */ jsxs("button", {
				type: "button",
				...triggerProps,
				className: "group/fold relative flex h-6 max-w-full items-center gap-1 rounded-md pe-1.5 text-[12px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:after:absolute pointer-coarse:after:inset-x-[min(0px,calc((100%-44px)/2))] pointer-coarse:after:inset-y-[min(0px,calc((100%-44px)/2))]",
				children: [/* @__PURE__ */ jsx(ChevronRight, {
					"aria-hidden": true,
					className: cn("size-3.5 shrink-0 transition-transform rtl:-scale-x-100", open && "rotate-90")
				}), summary]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "flex h-6 max-w-full items-center gap-1 pe-1.5 text-[12px] text-muted-foreground",
				children: [/* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: "size-3.5 shrink-0"
				}), summary]
			}),
			description !== void 0 && description !== null ? /* @__PURE__ */ jsx("div", {
				"data-slot": "trace-step-description",
				className: "ps-[38px] text-[11px] leading-snug break-words text-muted-foreground",
				children: description
			}) : null,
			collapsible ? /* @__PURE__ */ jsx("div", {
				...regionProps,
				children: open ? children : null
			}) : null
		]
	});
}
/** A step's folded detail (arguments, output, thinking text): muted, on the indent line. */
function TraceDetail({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "trace-detail",
		className: cn("mt-1 ms-[7px] border-s-2 ps-3 text-[12px] leading-relaxed whitespace-pre-wrap text-muted-foreground", className),
		...props
	});
}
/** Nested steps under a step, on the indent line. */
function TraceSteps({ label, className, ...props }) {
	return /* @__PURE__ */ jsx(InListContext.Provider, {
		value: true,
		children: /* @__PURE__ */ jsx("ol", {
			"aria-label": label,
			"data-slot": "trace-steps",
			className: cn("mt-1 ms-[7px] flex flex-col gap-0.5 border-s-2 ps-3", className),
			...props
		})
	});
}
/** A numbered plan with its progress: waiting steps show their number, the others their status icon. */
function TracePlan({ steps, title = "Plan", label = "Plan", progress = true, announce = false, className }) {
	const done = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "trace-plan",
		className: cn("my-1.5 rounded-lg border bg-card p-2.5 text-[12px]", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-1 flex items-center gap-2",
				children: [/* @__PURE__ */ jsx("span", {
					className: "font-medium",
					children: title
				}), progress ? /* @__PURE__ */ jsxs("span", {
					"data-slot": "trace-plan-progress",
					className: "ms-auto text-[11px] text-muted-foreground tabular-nums",
					children: [
						done,
						" of ",
						steps.length,
						" done"
					]
				}) : null]
			}),
			/* @__PURE__ */ jsx(Trace, {
				label,
				status: traceStatusOf(steps.map((s) => s.status)),
				className: "my-0",
				children: steps.map((step, i) => /* @__PURE__ */ jsx(TraceStep, {
					status: step.status,
					title: step.title,
					description: step.description,
					"data-step-id": step.id,
					icon: step.status === "pending" ? /* @__PURE__ */ jsx("span", {
						className: "inline-flex size-3.5 shrink-0 items-center justify-center rounded-full border text-[9px] leading-none tabular-nums",
						children: i + 1
					}) : void 0
				}, step.id))
			}),
			announce ? /* @__PURE__ */ jsx("span", {
				role: "status",
				"aria-live": "polite",
				className: "sr-only",
				children: done > 0 ? `Step ${done} of ${steps.length} done` : ""
			}) : null
		]
	});
}
/** A work queue: finished items fold into one "3 done" step, then the running and failed ones, then the queued ones. */
function TraceQueue({ items, title = "Queue", label = "Queue", className }) {
	const done = items.filter((i) => i.status === "done");
	const active = items.filter((i) => i.status === "running" || i.status === "error");
	const queued = items.filter((i) => i.status === "queued");
	const step = (item) => /* @__PURE__ */ jsx(TraceStep, {
		status: item.status === "queued" ? "pending" : item.status,
		statusLabel: item.status === "queued" ? "queued" : void 0,
		title: item.title,
		description: item.description,
		"data-step-id": item.id
	}, item.id);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "trace-queue",
		className: cn("my-1.5 rounded-lg border bg-card p-2.5 text-[12px]", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "mb-1 flex items-center gap-2",
			children: [/* @__PURE__ */ jsx("span", {
				className: "font-medium",
				children: title
			}), /* @__PURE__ */ jsxs("span", {
				"data-slot": "trace-queue-counts",
				className: "ms-auto text-[11px] text-muted-foreground tabular-nums",
				children: [
					active.filter((i) => i.status === "running").length,
					" running · ",
					queued.length,
					" queued"
				]
			})]
		}), /* @__PURE__ */ jsxs(Trace, {
			label,
			status: traceStatusOf(items.map((i) => i.status === "queued" ? "pending" : i.status)),
			className: "my-0",
			children: [
				done.length > 0 ? /* @__PURE__ */ jsx(TraceStep, {
					status: "done",
					title: `${done.length} done`,
					statusLabel: false,
					"data-step-id": "done",
					children: /* @__PURE__ */ jsx(TraceSteps, { children: done.map(step) })
				}) : null,
				active.map(step),
				queued.map(step)
			]
		})]
	});
}
/** A subagent as one step whose detail is its own trace; open while it runs until the reader toggles it. */
function TraceSubagent({ name, avatar, steps, summary, status, startedAt, endedAt, open, defaultOpen, onOpenChange, className }) {
	const [userOpen, setUserOpen] = useState(defaultOpen);
	const state = status ?? traceStatusOf(steps.map((s) => s.status));
	const setOpen = (next) => {
		setUserOpen(next);
		onOpenChange?.(next);
	};
	return /* @__PURE__ */ jsx(TraceStep, {
		"data-slot": "trace-subagent",
		status: state,
		title: name,
		description: summary,
		icon: avatar ?? /* @__PURE__ */ jsx(Bot, { className: "size-3.5 shrink-0" }),
		startedAt,
		endedAt,
		open: open ?? userOpen ?? state === "running",
		onOpenChange: setOpen,
		className,
		children: /* @__PURE__ */ jsx(TraceSteps, { children: steps.map((step) => /* @__PURE__ */ jsx(TraceDataStep, { step }, step.id)) })
	});
}
//#endregion
export { TRACE_STATUS, Trace, TraceDetail, TracePlan, TraceQueue, TraceStatusIcon, TraceStep, TraceSteps, TraceSubagent, formatDuration, toolStepStatus, traceStatusOf };
