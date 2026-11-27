"use client";
import { KEYBOARD_REGION_ATTR, TASKBAR_REGION } from "../core/vocabulary.js";
import { useWindowsContext } from "../react/context.js";
import { useDesktopSnapshot } from "../react/hooks.js";
import { useWindows } from "../react/provider.js";
import { useCallback } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/taskbar.tsx
/** What a taskbar button's click does to its window (W65). Exported for the dock and for tests. */
function taskbarToggle(win, api) {
	if (win.state !== "minimized" && win.focused) api.minimize(win.id);
	else api.focus(win.id);
}
/**
* Moves focus between a toolbar's buttons with the arrow keys, Home and End (the toolbar pattern).
* `container` holds the buttons; default the element the handler is on (a wrapper around them),
* or pass the toolbar when the handler sits on each button.
*/
function rovingKeys(e, selector, container = e.currentTarget) {
	const items = [...container.querySelectorAll(selector)];
	const at = items.findIndex((el) => el === e.target);
	if (at < 0) return;
	const rtl = getComputedStyle(container).direction === "rtl";
	const step = {
		ArrowRight: rtl ? -1 : 1,
		ArrowLeft: rtl ? 1 : -1,
		Home: -at,
		End: items.length - 1 - at
	}[e.key];
	if (step === void 0) return;
	e.preventDefault();
	items[(at + step + items.length) % items.length]?.focus();
}
/** One button per top-level window (owned windows ride with their owner, as on the OSes). */
function Taskbar({ start, tray, labels = true, peek = true, className }) {
	const snapshot = useDesktopSnapshot();
	const api = useWindows();
	const { messages, registerTarget } = useWindowsContext();
	const target = useCallback((id) => (el) => el ? registerTarget(id, el) : void 0, [registerTarget]);
	const tops = snapshot.windows.filter((w) => w.owner === null);
	const stop = tops.find((w) => w.focused) ?? tops[0];
	return /* @__PURE__ */ jsxs("div", {
		role: "toolbar",
		"aria-label": messages.taskbar,
		className: ["dkw-taskbar", className].filter(Boolean).join(" "),
		"data-labels": String(labels),
		[KEYBOARD_REGION_ATTR]: TASKBAR_REGION,
		children: [
			start,
			/* @__PURE__ */ jsx("div", {
				role: "presentation",
				className: "dkw-taskbar-apps",
				onKeyDown: (e) => rovingKeys(e, ".dkw-task"),
				children: tops.map((w) => /* @__PURE__ */ jsxs("button", {
					ref: target(w.id),
					type: "button",
					className: "dkw-task",
					"aria-pressed": w.focused && w.state !== "minimized",
					"data-window-task": w.id,
					"data-attention": w.attention ? "" : void 0,
					"data-state": w.state,
					tabIndex: w === stop ? 0 : -1,
					onClick: () => taskbarToggle(w, api),
					children: [w.data.icon ? /* @__PURE__ */ jsx("span", {
						className: "dkw-task-icon",
						"aria-hidden": "true",
						children: w.data.icon
					}) : null, /* @__PURE__ */ jsx("span", {
						className: "dkw-task-label",
						children: w.title
					})]
				}, w.id))
			}),
			tray ? /* @__PURE__ */ jsx("div", {
				className: "dkw-tray",
				children: tray
			}) : null,
			peek ? /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "dkw-peek",
				"aria-label": messages.showDesktop,
				onClick: () => api.showDesktop()
			}) : null
		]
	});
}
//#endregion
export { Taskbar, rovingKeys, taskbarToggle };
