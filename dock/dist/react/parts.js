"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { HEADLESS_CHROME } from "@kitora/windows";
//#region src/react/parts.tsx
function PassThroughMenu({ children }) {
	return /* @__PURE__ */ jsx(Fragment, { children });
}
function PlainWatermark({ group }) {
	return /* @__PURE__ */ jsx("div", {
		"data-dock-watermark": "",
		children: group ? "Empty group" : "No open panels"
	});
}
function PlainUnknownPanel({ panel, close }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-dock-unknown": "",
		children: [/* @__PURE__ */ jsxs("p", { children: [
			"This panel (",
			panel.component,
			") is not available."
		] }), /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: close,
			children: "Close"
		})]
	});
}
function PlainDropOverlay({ zone }) {
	return /* @__PURE__ */ jsx("div", {
		"data-dock-drop-preview": "",
		"data-zone": zone,
		style: {
			width: "100%",
			height: "100%",
			boxSizing: "border-box",
			border: "2px solid",
			opacity: .6
		}
	});
}
function PlainPanelError({ panel, retry }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-dock-panel-error": "",
		role: "alert",
		children: [/* @__PURE__ */ jsxs("p", { children: [panel.title, " failed to render."] }), /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: retry,
			children: "Retry"
		})]
	});
}
function PlainPanelPending({ panel }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-dock-panel-pending": "",
		"aria-busy": "true",
		children: [
			"Loading ",
			panel.title,
			"…"
		]
	});
}
function PlainBorderTab({ panel, icon }) {
	return /* @__PURE__ */ jsx(Fragment, { children: icon ?? panel.title.slice(0, 1).toUpperCase() });
}
function PlainBorderHeader({ panel, inline, unpinned, togglePin, hide }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-dock-border-header": "",
		"data-inline": inline ? "" : void 0,
		children: [
			inline ? null : /* @__PURE__ */ jsx("span", {
				"data-dock-border-title": "",
				children: panel.title
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: togglePin,
				"aria-pressed": !unpinned,
				children: unpinned ? "Pin" : "Unpin"
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: hide,
				children: "Hide"
			})
		]
	});
}
/** The headless defaults: no menus, no group actions, text watermark and placeholder. */
const HEADLESS_PARTS = {
	TabMenu: PassThroughMenu,
	OverflowMenu: null,
	GroupActions: null,
	GroupPrefix: null,
	Watermark: PlainWatermark,
	UnknownPanel: PlainUnknownPanel,
	renderTab: null,
	closeIcon: "×",
	DropOverlay: PlainDropOverlay,
	PanelError: PlainPanelError,
	PanelPending: PlainPanelPending,
	BorderTab: PlainBorderTab,
	BorderHeader: PlainBorderHeader,
	floatChrome: HEADLESS_CHROME
};
//#endregion
export { HEADLESS_PARTS };
