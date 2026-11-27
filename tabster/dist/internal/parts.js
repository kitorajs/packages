"use client";
import "react";
import { DOCK_UI, useDock } from "@kitora/dock";
import { jsx } from "react/jsx-runtime";
//#region src/internal/parts.tsx
/** The props a Tabster header component receives for `group`. */
function useHeaderProps(group, panels) {
	const containerApi = useDock();
	const layout = containerApi.getLayout();
	return {
		api: { id: group.id },
		group,
		panels,
		activePanel: group.active ? layout.panels[group.active] : void 0,
		isGroupActive: layout.activeGroup === group.id,
		containerApi
	};
}
/** The dock's overflow button, shown only while the strip overflows (the tab strip alone otherwise). */
function OverflowWhenNeeded(props) {
	const Menu = DOCK_UI.OverflowMenu;
	return props.overflowing && Menu ? /* @__PURE__ */ jsx(Menu, { ...props }) : null;
}
/** The dock parts for a Tabster with these header components. */
function tabsterParts(Prefix, Suffix) {
	const GroupPrefix = Prefix ? function TabsterGroupPrefix({ group, panels }) {
		return /* @__PURE__ */ jsx(Prefix, { ...useHeaderProps(group, panels) });
	} : null;
	const GroupActions = Suffix ? function TabsterGroupSuffix({ group }) {
		const layout = useDock().getLayout();
		const panels = group.panels.flatMap((id) => layout.panels[id] ?? []);
		return /* @__PURE__ */ jsx(Suffix, { ...useHeaderProps(group, panels) });
	} : null;
	return {
		...DOCK_UI,
		GroupPrefix,
		GroupActions,
		OverflowMenu: OverflowWhenNeeded
	};
}
//#endregion
export { tabsterParts };
