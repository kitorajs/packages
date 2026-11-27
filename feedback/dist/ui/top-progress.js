"use client";
import { topProgress } from "../core/top-progress.js";
import { usePrefersReducedMotion, useTopProgress, useTopProgressLoading } from "../react/top-progress.js";
import { LinearProgress } from "./progress.js";
import { useEffect, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Affix } from "@kitora/ui/affix";
//#region src/ui/top-progress.tsx
/** The width the bar holds while loading under reduced motion, %. */
const TOP_PROGRESS_REDUCED_MOTION_VALUE = 30;
function defaultBusyTarget() {
	if (typeof document === "undefined") return null;
	return document.querySelector("main") ?? document.body;
}
/** The fixed bar along the top of the page; see the file header. */
function TopProgress({ store = topProgress, loading, delay = 150, size = "xs", tone = "default", zIndex = 100, withinPortal = true, busyTarget, label, className }) {
	useTopProgressLoading(store, loading, delay);
	const { value, phase } = useTopProgress(store);
	const reduced = usePrefersReducedMotion();
	const busy = phase === "loading";
	const [announcement, setAnnouncement] = useState("");
	useEffect(() => {
		if (!busy) return;
		const target = busyTarget?.() ?? defaultBusyTarget();
		target?.setAttribute("aria-busy", "true");
		if (label) setAnnouncement(label);
		return () => {
			target?.removeAttribute("aria-busy");
			setAnnouncement("");
		};
	}, [
		busy,
		busyTarget,
		label
	]);
	const shown = reduced && phase === "loading" ? 30 : value;
	const bar = phase === "idle" ? null : /* @__PURE__ */ jsx(Affix, {
		position: "top-start",
		offset: 0,
		zIndex,
		withinPortal,
		"aria-hidden": "true",
		"data-slot": "top-progress",
		"data-phase": phase,
		className: cn("pointer-events-none end-0 transition-opacity duration-300 motion-reduce:transition-none", phase === "done" && "opacity-0 delay-150", className),
		children: /* @__PURE__ */ jsx(LinearProgress, {
			value: shown,
			size,
			tone,
			classNames: {
				root: "text-[0px]",
				track: "rounded-none bg-transparent",
				bar: cn("rounded-none", reduced && "transition-none")
			}
		})
	});
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [bar, /* @__PURE__ */ jsx("span", {
		role: "status",
		"aria-live": "polite",
		className: "sr-only",
		"data-slot": "top-progress-status",
		children: announcement
	})] });
}
//#endregion
export { TOP_PROGRESS_REDUCED_MOTION_VALUE, TopProgress };
