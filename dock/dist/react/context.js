"use client";
import { createContext, useContext } from "react";
//#region src/react/context.ts
const DockContext = /* @__PURE__ */ createContext(null);
const DockStaticContext = /* @__PURE__ */ createContext(null);
/** The nearest dock's layout-independent half; throws a setup error outside one. */
function useDockStatic() {
	const value = useContext(DockStaticContext);
	if (!value) throw new Error("@kitora/dock: dock parts must be rendered inside <Dock>");
	return value;
}
/** The nearest dock; throws a setup error outside one (a programming error, never a runtime state). */
function useDockContext() {
	const value = useContext(DockContext);
	if (!value) throw new Error("@kitora/dock: useDock / usePanel must be used inside <Dock>");
	return value;
}
/** The imperative API of the nearest dock (DK121). */
function useDock() {
	return useDockContext().api;
}
const PanelContext = /* @__PURE__ */ createContext(null);
/** The panel this content renders in. */
function usePanel() {
	const value = useContext(PanelContext);
	if (!value) throw new Error("@kitora/dock: usePanel must be used inside a dock panel");
	return value;
}
/** A panel id made safe for a DOM id (spaces and other separators become `_`). */
const domSafe = (panel) => panel.replace(/[^\w.-]/g, "_");
/** DOM id of a panel's tab. */
const tabDomId = (prefix, panel) => `${prefix}tab-${domSafe(panel)}`;
/** DOM id of a panel's tabpanel element. */
const panelDomId = (prefix, panel) => `${prefix}panel-${domSafe(panel)}`;
//#endregion
export { DockContext, DockStaticContext, PanelContext, panelDomId, tabDomId, useDock, useDockContext, useDockStatic, usePanel };
