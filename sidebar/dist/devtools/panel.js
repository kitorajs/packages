"use client";
import { INITIAL_SIDEBAR_STATE } from "../core/state.js";
import { matchActive } from "../core/match.js";
import { loadSidebar, toSnapshot } from "../core/persist.js";
import { useSidebar, useSidebarContext, useSidebarSelector } from "../react/context.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/devtools/panel.tsx
/** Marks the panel (and only the devtools module contains it, which the size check uses). */
const SIDEBAR_DEVTOOLS_ATTR = "data-sidebar-devtools";
function Row({ name, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex gap-2 border-b border-current/10 py-1 last:border-b-0",
		children: [/* @__PURE__ */ jsx("dt", {
			className: "w-28 shrink-0 text-current/60",
			children: name
		}), /* @__PURE__ */ jsx("dd", {
			className: "min-w-0 flex-1 break-words",
			children
		})]
	});
}
const list = (ids) => ids.length === 0 ? "—" : ids.join(", ");
/** The devtools panel for the nearest `SidebarProvider`; see the file header. */
function SidebarDevtools({ nav, persist, className }) {
	const { store, location, collapse, side, railWidth, query } = useSidebarContext();
	const api = useSidebar();
	const state = useSidebarSelector((s) => s);
	const [copied, setCopied] = useState(false);
	const snapshot = JSON.stringify(toSnapshot(state));
	const stored = persist ? loadSidebar(persist.storage, persist.key) : null;
	const match = nav ? matchActive(nav, location) : null;
	return /* @__PURE__ */ jsxs("section", {
		[SIDEBAR_DEVTOOLS_ATTR]: "",
		"aria-label": "Sidebar devtools",
		className: ["rounded-lg border p-2 font-mono text-[11.5px]", className].filter(Boolean).join(" "),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "mb-1 flex items-center gap-1.5",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "me-auto font-sans text-[12px] font-semibold",
					children: "Sidebar devtools"
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: "h-6 rounded border px-1.5 font-sans hover:bg-current/5",
					onClick: () => store.dispatch({
						type: "replace",
						state: INITIAL_SIDEBAR_STATE
					}),
					children: "Reset"
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: "h-6 rounded border px-1.5 font-sans hover:bg-current/5",
					onClick: () => store.dispatch({ type: "collapse-all" }),
					children: "Collapse all"
				}),
				/* @__PURE__ */ jsx("button", {
					type: "button",
					className: "h-6 rounded border px-1.5 font-sans hover:bg-current/5",
					onClick: () => {
						navigator.clipboard?.writeText(snapshot);
						setCopied(true);
					},
					children: copied ? "Copied" : "Copy snapshot"
				})
			]
		}), /* @__PURE__ */ jsxs("dl", { children: [
			/* @__PURE__ */ jsxs(Row, {
				name: "band · mode",
				children: [
					api.band,
					" · ",
					api.mode
				]
			}),
			/* @__PURE__ */ jsxs(Row, {
				name: "collapse · side",
				children: [
					collapse,
					" · ",
					side,
					" · rail ",
					railWidth,
					"px"
				]
			}),
			/* @__PURE__ */ jsx(Row, {
				name: "collapsed",
				children: String(state.collapsed)
			}),
			/* @__PURE__ */ jsx(Row, {
				name: "sheet open",
				children: String(state.mobileOpen)
			}),
			/* @__PURE__ */ jsxs(Row, {
				name: "width",
				children: [state.width, "px"]
			}),
			/* @__PURE__ */ jsx(Row, {
				name: "panel",
				children: state.panel ?? "—"
			}),
			/* @__PURE__ */ jsx(Row, {
				name: "expanded",
				children: list(state.expanded)
			}),
			/* @__PURE__ */ jsx(Row, {
				name: "closed sections",
				children: list(state.collapsedSections)
			}),
			/* @__PURE__ */ jsx(Row, {
				name: "hidden sections",
				children: list(state.hiddenSections)
			}),
			/* @__PURE__ */ jsx(Row, {
				name: "recents",
				children: list(state.recents)
			}),
			/* @__PURE__ */ jsx(Row, {
				name: "filter",
				children: query === "" ? "—" : `“${query}”`
			}),
			/* @__PURE__ */ jsx(Row, {
				name: "location",
				children: location || "—"
			}),
			nav ? /* @__PURE__ */ jsx(Row, {
				name: "active match",
				children: match ? `${match.id} (ancestors: ${list(match.ancestors)})` : "none"
			}) : null,
			/* @__PURE__ */ jsx(Row, {
				name: "snapshot",
				children: snapshot
			}),
			stored ? /* @__PURE__ */ jsxs(Row, {
				name: "stored",
				children: [
					persist?.key,
					": ",
					stored.status
				]
			}) : null
		] })]
	});
}
//#endregion
export { SIDEBAR_DEVTOOLS_ATTR, SidebarDevtools };
