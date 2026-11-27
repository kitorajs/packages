"use client";
import { DRAG_REGION_ATTR, TITLEBAR_ATTR } from "../dom/attrs.js";
import { WindowFrameContext, useWindowsContext } from "./context.js";
import { useWindowView } from "./hooks.js";
import { useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/parts.tsx
/** Title-bar button actions (W97, W125). */
const WINDOW_ACTIONS = [
	"minimize",
	"maximize",
	"close",
	"fullscreen"
];
/** The window a part sits in; throws outside a window, since a part without one has nothing to act on. */
function useFrame() {
	const frame = useContext(WindowFrameContext);
	if (!frame) throw new Error("@kitora/windows: window parts must be inside a <Window>.");
	return frame;
}
/** The current window's snapshot and its actions, for custom chrome and content (W123). */
function useWindow() {
	const { id, titleId } = useFrame();
	const { manager, binding, messages } = useWindowsContext();
	return {
		id,
		titleId,
		window: useWindowView(id),
		messages,
		minimize: () => manager.minimize(id),
		toggleMaximize: () => manager.toggleMaximize(id),
		restore: () => manager.restore(id),
		close: () => manager.close(id),
		fullscreen: () => binding?.fullscreen(id) ?? manager.fullscreen(id),
		snap: (zone) => manager.snap(id, zone),
		setAlwaysOnTop: (on) => manager.setTier(id, on ? "above" : "normal")
	};
}
/** The title bar: dragging it moves the window, double-clicking maximises (dom layer). */
function WindowTitleBar(props) {
	return /* @__PURE__ */ jsx("div", {
		...props,
		[TITLEBAR_ATTR]: ""
	});
}
/** An extra drag region (W124): a toolbar, or the whole top of a frameless window. */
function WindowDragRegion(props) {
	return /* @__PURE__ */ jsx("div", {
		...props,
		[DRAG_REGION_ATTR]: ""
	});
}
/** The title text. The window's dialog role is named by `aria-label` from the title (W94), so a frameless window without this part is still named. */
function WindowTitle(props) {
	const { titleId, window: win } = useWindow();
	return /* @__PURE__ */ jsx("span", {
		...props,
		id: titleId,
		children: win?.title ?? ""
	});
}
/** The accessible name of `action` for `win` (maximise reads "Restore" while maximised). */
function actionLabel(action, win, messages) {
	if (action === "maximize") return win.state === "maximized" ? messages.restore(win.title) : messages.maximize(win.title);
	return messages[action](win.title);
}
/** Whether the window's capabilities allow `action`. */
function actionEnabled(action, win) {
	if (action === "close") return win.capabilities.closable;
	if (action === "minimize") return win.capabilities.minimizable;
	return win.capabilities.maximizable;
}
/** A title-bar button (W97): named from the catalog, keyboard reachable, disabled when the window cannot do it. */
function WindowControl({ action, keyshortcuts, children, ...rest }) {
	const api = useWindow();
	const win = api.window;
	if (!win) return null;
	const run = () => {
		if (action === "minimize") api.minimize();
		else if (action === "maximize") api.toggleMaximize();
		else if (action === "close") api.close();
		else api.fullscreen();
	};
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		...rest,
		"aria-label": actionLabel(action, win, api.messages),
		"aria-keyshortcuts": keyshortcuts,
		disabled: !actionEnabled(action, win),
		"data-window-action": action,
		onClick: run,
		children
	});
}
/** The default chrome: a title bar with the title and minimise, maximise and close, unstyled. */
const HEADLESS_CHROME = {
	name: "headless",
	render: ({ children }) => /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(WindowTitleBar, { children: [
		/* @__PURE__ */ jsx(WindowTitle, {}),
		/* @__PURE__ */ jsx(WindowControl, {
			action: "minimize",
			children: "–"
		}),
		/* @__PURE__ */ jsx(WindowControl, {
			action: "maximize",
			children: "□"
		}),
		/* @__PURE__ */ jsx(WindowControl, {
			action: "close",
			children: "×"
		})
	] }), /* @__PURE__ */ jsx("div", {
		"data-window-body": "",
		children
	})] })
};
/** No chrome at all (W124): the content draws everything and marks its own `WindowDragRegion`. */
const FRAMELESS_CHROME = {
	name: "frameless",
	render: ({ children }) => children
};
//#endregion
export { FRAMELESS_CHROME, HEADLESS_CHROME, WINDOW_ACTIONS, WindowControl, WindowDragRegion, WindowTitle, WindowTitleBar, actionEnabled, actionLabel, useWindow };
