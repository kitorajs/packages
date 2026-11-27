"use client";
import { useWindowsContext } from "../react/context.js";
import { useDesktopSnapshot } from "../react/hooks.js";
import { useWindows } from "../react/provider.js";
import { rovingKeys } from "./taskbar.js";
import { useCallback, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/dock.tsx
/** Largest extra scale under the pointer, and how far (px) the magnification reaches either side. */
const DOCK_MAGNIFY = .55;
/** How far (px) the dock's magnification reaches either side of the pointer. */
const DOCK_MAGNIFY_RANGE_PX = 130;
/** The magnification of an icon `distance` px from the pointer: a cosine bump, 1 at the edge of the range. */
function dockScale(distance, magnify = DOCK_MAGNIFY, range = 130) {
	if (distance >= range) return 1;
	return 1 + magnify * Math.cos(distance / range * (Math.PI / 2));
}
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const ITEM = ".dkw-dock-item";
/** The dock. Render it inside `<Desktop>` (it is absolutely positioned at the bottom centre). */
function DesktopDock({ apps, magnify = true, className }) {
	const snapshot = useDesktopSnapshot();
	const api = useWindows();
	const { messages, registerTarget } = useWindowsContext();
	const bar = useRef(null);
	const minimized = snapshot.windows.filter((w) => w.state === "minimized" && w.owner === null);
	const byRecency = snapshot.mru.flatMap((id) => snapshot.windows.filter((w) => w.id === id));
	const launchOrFocus = (app) => {
		const windows = byRecency.filter((w) => w.data.app === app.id);
		const pick = windows.find((w) => w.state !== "minimized") ?? windows[0];
		if (pick) api.focus(pick.id);
		else app.launch();
	};
	const appTarget = useCallback((appId) => (el) => {
		if (!el) return;
		const stops = snapshot.windows.filter((w) => w.data.app === appId && w.state !== "minimized").map((w) => registerTarget(w.id, el));
		return () => stops.forEach((s) => s());
	}, [snapshot.windows, registerTarget]);
	const thumbTarget = useCallback((id) => (el) => el ? registerTarget(id, el) : void 0, [registerTarget]);
	const onMove = (e) => {
		if (!magnify || e.pointerType !== "mouse" || matchMedia(REDUCED_MOTION).matches) return;
		for (const el of e.currentTarget.querySelectorAll(ITEM)) {
			const r = el.getBoundingClientRect();
			el.style.setProperty("--dkw-mag", dockScale(Math.abs(e.clientX - (r.left + r.width / 2))).toFixed(3));
		}
	};
	const onLeave = () => {
		for (const el of bar.current?.querySelectorAll(ITEM) ?? []) el.style.setProperty("--dkw-mag", "1");
	};
	const onItemKey = (e) => {
		if (bar.current) rovingKeys(e, ITEM, bar.current);
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: bar,
		role: "toolbar",
		"aria-label": messages.dock,
		className: ["dkw-dock", className].filter(Boolean).join(" "),
		style: { zIndex: snapshot.windows.reduce((top, w) => Math.max(top, w.z ?? 0), 0) + 1 },
		onPointerMove: onMove,
		onPointerLeave: onLeave,
		children: [
			apps.map((app, index) => {
				const running = snapshot.windows.some((w) => w.data.app === app.id);
				return /* @__PURE__ */ jsxs("button", {
					ref: appTarget(app.id),
					type: "button",
					className: "dkw-dock-item",
					"aria-label": running ? `${app.label}, running` : app.label,
					"data-dock-app": app.id,
					"data-running": running ? "" : void 0,
					tabIndex: index === 0 ? 0 : -1,
					onClick: () => launchOrFocus(app),
					onKeyDown: onItemKey,
					children: [/* @__PURE__ */ jsx("span", {
						className: "dkw-dock-icon",
						"aria-hidden": "true",
						children: app.icon
					}), /* @__PURE__ */ jsx("span", {
						className: "dkw-dock-label",
						"aria-hidden": "true",
						children: app.label
					})]
				}, app.id);
			}),
			minimized.length > 0 ? /* @__PURE__ */ jsx("span", {
				className: "dkw-dock-sep",
				"aria-hidden": "true"
			}) : null,
			minimized.map((w) => /* @__PURE__ */ jsxs("button", {
				ref: thumbTarget(w.id),
				type: "button",
				className: "dkw-dock-item",
				"aria-label": messages.restore(w.title),
				"data-dock-window": w.id,
				tabIndex: -1,
				onClick: () => api.focus(w.id),
				onKeyDown: onItemKey,
				children: [/* @__PURE__ */ jsx("span", {
					className: "dkw-dock-icon",
					"aria-hidden": "true",
					children: /* @__PURE__ */ jsxs("span", {
						className: "dkw-dock-thumb",
						children: [/* @__PURE__ */ jsx("span", {}), /* @__PURE__ */ jsx("span", { children: w.data.icon })]
					})
				}), /* @__PURE__ */ jsx("span", {
					className: "dkw-dock-label",
					"aria-hidden": "true",
					children: w.title
				})]
			}, w.id))
		]
	});
}
//#endregion
export { DOCK_MAGNIFY, DOCK_MAGNIFY_RANGE_PX, DesktopDock, dockScale };
