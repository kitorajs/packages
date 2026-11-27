"use client";
import { TITLEBAR_ATTR } from "../dom/attrs.js";
import { useWindowsContext } from "../react/context.js";
import { useDesktopSnapshot } from "../react/hooks.js";
import { useWindow } from "../react/parts.js";
import { useWindows } from "../react/provider.js";
import { CheckGlyph } from "./icons.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ContextMenu, Menu } from "@kitora/primitives/react";
//#region src/ui/menus.tsx
/** The system menu's entries for the current window. Shared by the context menu and the icon menu. */
function SystemMenuItems() {
	const api = useWindow();
	const { manager } = useWindowsContext();
	const win = api.window;
	if (!win) return null;
	const m = api.messages;
	const maximized = win.state === "maximized";
	const fixed = maximized || win.state === "fullscreen";
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			disabled: win.state === "normal",
			onClick: api.restore,
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), m.restore(win.title)]
		}),
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			disabled: !win.capabilities.movable || fixed,
			onClick: () => manager.startMode(win.id, "move"),
			"data-window-menu": "move",
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), m.move]
		}),
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			disabled: !win.capabilities.resizable || fixed || win.collapsed,
			onClick: () => manager.startMode(win.id, "size"),
			"data-window-menu": "size",
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), m.size]
		}),
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			disabled: !win.capabilities.minimizable,
			onClick: api.minimize,
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), m.minimize(win.title)]
		}),
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			disabled: !win.capabilities.maximizable || maximized,
			onClick: api.toggleMaximize,
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), m.maximize(win.title)]
		}),
		/* @__PURE__ */ jsxs(Menu.CheckboxItem, {
			className: "dkw-menu-item",
			closeOnClick: true,
			checked: win.tier === "above",
			onCheckedChange: (on) => api.setAlwaysOnTop(on),
			children: [/* @__PURE__ */ jsx("span", {
				className: "dkw-menu-check",
				children: /* @__PURE__ */ jsx(Menu.CheckboxItemIndicator, { children: /* @__PURE__ */ jsx(CheckGlyph, {}) })
			}), m.alwaysOnTop]
		}),
		/* @__PURE__ */ jsx(Menu.Separator, { className: "dkw-menu-sep" }),
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			disabled: !win.capabilities.closable,
			onClick: () => void api.close(),
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), m.close(win.title)]
		})
	] });
}
function MenuSurface({ children }) {
	return /* @__PURE__ */ jsx(Menu.Portal, { children: /* @__PURE__ */ jsx(Menu.Positioner, {
		className: "dkw-positioner",
		sideOffset: 4,
		align: "start",
		children: /* @__PURE__ */ jsx(Menu.Popup, {
			className: "dkw-pop dkw-menu",
			children
		})
	}) });
}
/** A title bar whose right-click opens the system menu (W112). Carries the dom layer's title-bar marker. */
function SystemMenuTitleBar(props) {
	return /* @__PURE__ */ jsxs(ContextMenu.Root, { children: [/* @__PURE__ */ jsx(ContextMenu.Trigger, {
		...props,
		[TITLEBAR_ATTR]: ""
	}), /* @__PURE__ */ jsx(MenuSurface, { children: /* @__PURE__ */ jsx(SystemMenuItems, {}) })] });
}
/** A button (the Windows preset's app icon) that opens the system menu on click (W112). */
function SystemMenuButton({ className, children }) {
	const api = useWindow();
	if (!api.window) return null;
	return /* @__PURE__ */ jsxs(Menu.Root, { children: [/* @__PURE__ */ jsx(Menu.Trigger, {
		className,
		"aria-label": api.messages.systemMenu(api.window.title),
		"data-window-no-drag": "",
		children
	}), /* @__PURE__ */ jsx(MenuSurface, { children: /* @__PURE__ */ jsx(SystemMenuItems, {}) })] });
}
/** The desktop's Window menu (W72): lists every window (focused checked) and the arrange commands. */
function WindowListMenu({ className, children }) {
	const snapshot = useDesktopSnapshot();
	const api = useWindows();
	const { messages } = useWindowsContext();
	return /* @__PURE__ */ jsxs(Menu.Root, { children: [/* @__PURE__ */ jsx(Menu.Trigger, {
		className,
		children: children ?? messages.windowList
	}), /* @__PURE__ */ jsxs(MenuSurface, { children: [
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			onClick: () => api.cascade(),
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), messages.cascade]
		}),
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			onClick: () => api.tile("grid"),
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), messages.tileGrid]
		}),
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			onClick: () => api.tile("columns"),
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), messages.tileColumns]
		}),
		/* @__PURE__ */ jsxs(Menu.Item, {
			className: "dkw-menu-item",
			onClick: () => api.showDesktop(),
			children: [/* @__PURE__ */ jsx("span", { className: "dkw-menu-check" }), messages.showDesktop]
		}),
		snapshot.windows.length > 0 ? /* @__PURE__ */ jsx(Menu.Separator, { className: "dkw-menu-sep" }) : null,
		/* @__PURE__ */ jsx(Menu.RadioGroup, {
			value: snapshot.focused ?? "",
			onValueChange: (id) => typeof id === "string" && api.focus(id),
			children: snapshot.windows.map((w) => /* @__PURE__ */ jsxs(Menu.RadioItem, {
				value: w.id,
				className: "dkw-menu-item",
				closeOnClick: true,
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "dkw-menu-check",
						children: /* @__PURE__ */ jsx(Menu.RadioItemIndicator, { children: /* @__PURE__ */ jsx(CheckGlyph, {}) })
					}),
					w.title,
					w.state === "minimized" ? /* @__PURE__ */ jsx("span", {
						className: "dkw-kbd",
						children: messages.minimized
					}) : null
				]
			}, w.id))
		})
	] })] });
}
//#endregion
export { SystemMenuButton, SystemMenuTitleBar, WindowListMenu };
