"use client";
import { useMessages } from "../react/messages.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Check, Circle, Loader2, Minus, Pause, X } from "lucide-react";
//#region src/fields/submit-phases.tsx
/** Status mark per phase status. */
const STATUS_ICON = {
	pending: Circle,
	running: Loader2,
	done: Check,
	failed: X,
	skipped: Minus,
	paused: Pause
};
/** Mark colour per phase status. */
const STATUS_CLASS = {
	pending: "text-muted-foreground",
	running: "animate-spin text-primary",
	done: "text-emerald-700 dark:text-emerald-400",
	failed: "text-destructive",
	skipped: "text-muted-foreground",
	paused: "text-amber-700 dark:text-amber-400"
};
/** Per-phase status list of a phased submit (status mark · label · items · error). */
function SubmitPhases({ phases, hideIdle = true, className }) {
	const msg = useMessages();
	if (hideIdle && phases.every((p) => p.status === "pending")) return null;
	return /* @__PURE__ */ jsx("ol", {
		"aria-label": msg.t("pipeline.label"),
		className: cn("flex flex-col gap-1 rounded-md border p-2 text-[13px]", className),
		children: phases.map((p) => {
			const Icon = STATUS_ICON[p.status];
			return /* @__PURE__ */ jsxs("li", {
				className: "flex flex-col gap-0.5",
				"data-phase": p.id,
				"data-status": p.status,
				children: [/* @__PURE__ */ jsxs("span", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ jsx(Icon, {
							className: cn("size-3.5 shrink-0", STATUS_CLASS[p.status]),
							"aria-hidden": true
						}),
						/* @__PURE__ */ jsx("span", {
							className: cn((p.status === "pending" || p.status === "skipped") && "text-muted-foreground", p.status === "skipped" && "line-through"),
							children: p.label
						}),
						/* @__PURE__ */ jsx("span", {
							className: "sr-only",
							children: ` — ${msg.t(`pipeline.${p.status}`)}`
						}),
						p.total > 0 ? /* @__PURE__ */ jsx("span", {
							className: "ms-auto text-xs tabular-nums text-muted-foreground",
							children: msg.t("pipeline.items", {
								done: p.done,
								total: p.total
							})
						}) : null
					]
				}), p.status === "failed" && p.error ? /* @__PURE__ */ jsx("span", {
					className: "ps-5.5 text-xs text-destructive",
					children: p.error.message
				}) : null]
			}, p.id);
		})
	});
}
//#endregion
export { SubmitPhases };
