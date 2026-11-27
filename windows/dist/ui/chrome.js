"use client";
import { useWindowManager } from "../react/hooks.js";
import { WindowControl, WindowTitle, useWindow } from "../react/parts.js";
import { CloseGlyph, FullscreenGlyph, MacCloseGlyph, MacMinimizeGlyph, MaximizeGlyph, MinimizeGlyph, RestoreGlyph, ZoomGlyph } from "./icons.js";
import { SystemMenuButton, SystemMenuTitleBar } from "./menus.js";
import { SnapMaximizeButton } from "./snap-flyout.js";
import { createContext, useContext, useMemo, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { createPortal } from "react-dom";
//#region src/ui/chrome.tsx
/**
* The presets: Kitora's neutral bar, macOS traffic lights, Windows 11 caption buttons, a Material top app bar, a GNOME header bar
* (centred title, one round close button), the classic Retro title bar (a navy band, bevelled buttons) and Terminal's one inverse line.
* The neutral, Material, GNOME, Retro and Terminal frames read the page's tokens, so they follow a design language's palette.
*/
const CHROME_PRESETS = [
	"neutral",
	"mac",
	"windows",
	"material",
	"gnome",
	"retro",
	"terminal"
];
/** Where a window's toolbar goes. */
const TOOLBAR_PLACEMENTS = ["below-title", "in-title"];
/** What a host runs along the desktop's bottom edge: nothing, a `DesktopDock` (macOS) or a `Taskbar` (Windows 11). A design language's layout preset names one (`appSwitcher`). */
const APP_SWITCHERS = [
	"none",
	"dock",
	"taskbar"
];
/** The chrome's toolbar placement and the element a toolbar portals into (in the title bar, or between it and the body). */
const ToolbarSlotContext = /* @__PURE__ */ createContext(null);
/**
* A window's toolbar. Put it anywhere in the window's content: the chrome renders it in a bar between the title bar and
* the body (it never scrolls away), or inside the title bar under `toolbar: "in-title"`, where its empty space still drags
* the window like the rest of the title bar (its buttons, fields and menus do not, as anywhere in a title bar).
* Outside a preset chrome it renders in place. It is a plain container: put a toolbar (`@kitora/ui/toolbar`) or
* buttons inside it.
*/
function WindowToolbar({ children, className }) {
	const frame = useContext(ToolbarSlotContext);
	const bar = /* @__PURE__ */ jsx("div", {
		className: className ? `dkw-toolbar ${className}` : "dkw-toolbar",
		"data-window-toolbar": frame?.placement ?? "",
		children
	});
	if (!frame) return bar;
	return frame.slot ? createPortal(bar, frame.slot) : null;
}
const DEFAULT_CONTROLS = {
	neutral: [
		"minimize",
		"maximize",
		"close"
	],
	mac: [
		"close",
		"minimize",
		"maximize"
	],
	windows: [
		"minimize",
		"maximize",
		"close"
	],
	material: [
		"minimize",
		"maximize",
		"close"
	],
	gnome: ["close"],
	retro: [
		"minimize",
		"maximize",
		"close"
	],
	terminal: [
		"minimize",
		"maximize",
		"close"
	]
};
function glyph(preset, action, maximized) {
	if (preset === "mac") {
		if (action === "close") return /* @__PURE__ */ jsx(MacCloseGlyph, {});
		if (action === "minimize") return /* @__PURE__ */ jsx(MacMinimizeGlyph, {});
		return /* @__PURE__ */ jsx(ZoomGlyph, {});
	}
	if (action === "close") return /* @__PURE__ */ jsx(CloseGlyph, {});
	if (action === "minimize") return /* @__PURE__ */ jsx(MinimizeGlyph, {});
	if (action === "fullscreen") return /* @__PURE__ */ jsx(FullscreenGlyph, {});
	return maximized ? /* @__PURE__ */ jsx(RestoreGlyph, {}) : /* @__PURE__ */ jsx(MaximizeGlyph, {});
}
/** The title bar's controls for one preset. */
function Controls({ preset, options }) {
	const { window: win, id } = useWindow();
	const manager = useWindowManager();
	if (!win) return null;
	const maximized = win.state === "maximized";
	const flyout = (options.snapLayouts ?? (preset === "mac" || preset === "windows")) && win.capabilities.maximizable;
	return /* @__PURE__ */ jsx("div", {
		className: "dkw-controls",
		"data-window-no-drag": "",
		children: (options.controls ?? DEFAULT_CONTROLS[preset]).map((control) => {
			if (typeof control !== "string") return /* @__PURE__ */ jsx("button", {
				type: "button",
				className: "dkw-btn",
				"aria-label": control.label,
				"data-window-control": control.key,
				"aria-pressed": control.pressed?.(win),
				onClick: () => control.onClick(id, manager),
				children: control.icon
			}, control.key);
			const shortcut = options.keyshortcuts?.[control];
			if (control === "maximize" && flyout) return /* @__PURE__ */ jsx(SnapMaximizeButton, {
				variant: preset === "mac" ? "mac" : "windows",
				className: "dkw-btn",
				keyshortcuts: shortcut,
				children: glyph(preset, control, maximized)
			}, control);
			return /* @__PURE__ */ jsx(WindowControl, {
				action: control,
				className: "dkw-btn",
				keyshortcuts: shortcut,
				children: glyph(preset, control, maximized)
			}, control);
		})
	});
}
/** One preset's frame: the title bar (with the toolbar slot for `in-title`) and the body. */
function ChromeFrame({ preset, options, window: win, children }) {
	const placement = options.toolbar ?? "below-title";
	const [slot, setSlot] = useState(null);
	const toolbar = useMemo(() => ({
		placement,
		slot
	}), [placement, slot]);
	const toolbarSlot = placement === "in-title" ? /* @__PURE__ */ jsx("div", {
		ref: setSlot,
		className: "dkw-toolbar-slot",
		"data-placement": "in-title"
	}) : null;
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SystemMenuTitleBar, {
			className: "dkw-titlebar",
			children: preset === "windows" ? /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(SystemMenuButton, {
					className: "dkw-btn dkw-icon",
					children: win.data.icon ?? /* @__PURE__ */ jsx(MaximizeGlyph, {})
				}),
				/* @__PURE__ */ jsx(WindowTitle, { className: "dkw-title" }),
				toolbarSlot,
				/* @__PURE__ */ jsx(Controls, {
					preset,
					options
				})
			] }) : preset === "mac" ? /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(Controls, {
					preset,
					options
				}),
				/* @__PURE__ */ jsx(WindowTitle, { className: "dkw-title" }),
				toolbarSlot
			] }) : preset === "gnome" ? /* @__PURE__ */ jsxs(Fragment, { children: [
				toolbarSlot,
				/* @__PURE__ */ jsx(WindowTitle, { className: "dkw-title" }),
				/* @__PURE__ */ jsx(Controls, {
					preset,
					options
				})
			] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
				win.data.icon ? /* @__PURE__ */ jsx("span", {
					className: "dkw-icon",
					"aria-hidden": "true",
					children: win.data.icon
				}) : null,
				/* @__PURE__ */ jsx(WindowTitle, { className: "dkw-title" }),
				toolbarSlot,
				/* @__PURE__ */ jsx(Controls, {
					preset,
					options
				})
			] })
		}),
		placement === "below-title" ? /* @__PURE__ */ jsx("div", {
			ref: setSlot,
			className: "dkw-toolbar-slot",
			"data-placement": "below-title"
		}) : null,
		/* @__PURE__ */ jsx("div", {
			className: "dkw-body",
			children: /* @__PURE__ */ jsx(ToolbarSlotContext.Provider, {
				value: toolbar,
				children
			})
		})
	] });
}
/** Builds one preset's chrome. */
function createChrome(preset, options = {}) {
	const render = (props) => /* @__PURE__ */ jsx(ChromeFrame, {
		...props,
		preset,
		options
	});
	return {
		name: preset,
		render
	};
}
/** The presets with their defaults. */
const neutralChrome = createChrome("neutral");
/** The macOS preset: traffic-light controls on the left, with the snap layouts flyout. */
const macChrome = createChrome("mac");
/** The Windows 11 preset: caption buttons on the right, with the snap layouts flyout. */
const windowsChrome = createChrome("windows");
/** The Material preset: a top app bar that reads the page's tokens. */
const materialChrome = createChrome("material");
/** The GNOME preset: a header bar with a centred title and one round close button. */
const gnomeChrome = createChrome("gnome");
/** The Retro preset: a classic navy title band with bevelled buttons. */
const retroChrome = createChrome("retro");
/** The Terminal preset: one inverse line as the title bar. */
const terminalChrome = createChrome("terminal");
/** Preset by name, for a switcher. */
const CHROMES = {
	neutral: neutralChrome,
	mac: macChrome,
	windows: windowsChrome,
	material: materialChrome,
	gnome: gnomeChrome,
	retro: retroChrome,
	terminal: terminalChrome
};
//#endregion
export { APP_SWITCHERS, CHROMES, CHROME_PRESETS, TOOLBAR_PLACEMENTS, WindowToolbar, createChrome, gnomeChrome, macChrome, materialChrome, neutralChrome, retroChrome, terminalChrome, windowsChrome };
