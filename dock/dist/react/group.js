"use client";
import { SIDES } from "../core/vocabulary.js";
import { floatOf } from "../core/reduce.js";
import { groupsInOrder } from "../core/outline.js";
import { PANEL_ATTR } from "../dom/keep-alive.js";
import { observeSize } from "../dom/measure.js";
import { groupCommands, isGroupLocked, tabCommands } from "./commands.js";
import { panelDomId, tabDomId, useDockStatic } from "./context.js";
import { DOCK_DRAG_TYPES, GROUP_DRAG_TYPE, PANEL_DRAG_TYPE, bodyTargetId, groupDragId, stripTargetId } from "./drop.js";
import { useDraggable, useDroppable, useSortable } from "@kitora/dnd";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/group.tsx
/** The dnd container every group's strip drag source registers in. */
const GROUPS_CONTAINER = "dock::groups";
function Tab({ panel, group, locked, index, vertical, renaming, onRenameDone, startRename, onKeyDown }) {
	const { api, parts, idPrefix } = useDockStatic();
	const isActive = group.active === panel.id;
	const fixed = locked || panel.draggable === false;
	const { ref, isDragging } = useSortable({
		id: panel.id,
		container: group.id,
		index,
		data: panel.id,
		type: PANEL_DRAG_TYPE,
		accepts: DOCK_DRAG_TYPES,
		axis: vertical ? "y" : "x",
		disabled: fixed || renaming,
		dropDisabled: locked
	});
	const canClose = !locked && panel.closable !== false;
	const close = () => void api.closePanel(panel.id);
	const onAuxClick = (e) => {
		if (e.button === 1 && canClose) {
			e.preventDefault();
			close();
		}
	};
	const body = {
		panel,
		group,
		isActive,
		isRenaming: renaming,
		close,
		startRename: () => startRename(panel.id)
	};
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "tab",
		id: tabDomId(idPrefix, panel.id),
		"aria-selected": isActive,
		"aria-controls": panelDomId(idPrefix, panel.id),
		tabIndex: isActive ? 0 : -1,
		"data-dock-tab": panel.id,
		"data-active": isActive ? "" : void 0,
		"data-dragging": isDragging ? "" : void 0,
		"data-kind": panel.kind,
		title: panel.title,
		onClick: () => api.activate(panel.id),
		onKeyDown,
		onAuxClick,
		onMouseDown: (e) => {
			if (e.button === 1) e.preventDefault();
		},
		onDoubleClick: () => startRename(panel.id),
		children: renaming ? /* @__PURE__ */ jsx(RenameInput, {
			title: panel.title,
			onDone: onRenameDone
		}) : parts.renderTab ? parts.renderTab(body) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
			"data-dock-tab-title": "",
			children: panel.title
		}), canClose ? /* @__PURE__ */ jsx("span", {
			"data-dock-tab-close": "",
			"aria-hidden": "true",
			onPointerDown: (e) => e.stopPropagation(),
			onClick: (e) => {
				e.stopPropagation();
				close();
			},
			children: parts.closeIcon
		}) : null] })
	});
}
/** Inline rename (DK25): Enter or blur commits, Escape cancels. */
function RenameInput({ title, onDone }) {
	const [value, setValue] = useState(title);
	const done = useRef(false);
	const finish = (next) => {
		if (done.current) return;
		done.current = true;
		onDone(next);
	};
	return /* @__PURE__ */ jsx("input", {
		"data-dock-tab-rename": "",
		"aria-label": "Rename tab",
		ref: (el) => {
			if (el && !done.current && el.ownerDocument.activeElement !== el) {
				el.focus();
				el.select();
			}
		},
		value,
		onChange: (e) => setValue(e.target.value),
		onKeyDown: (e) => {
			e.stopPropagation();
			if (e.key === "Enter") finish(value);
			else if (e.key === "Escape") finish(null);
		},
		onBlur: () => finish(value),
		onClick: (e) => e.stopPropagation(),
		onPointerDown: (e) => e.stopPropagation()
	});
}
/** The strip's empty area: a container drop target, so a drop past the last tab appends; a double-click maximises (DK44). */
function StripTail({ group, locked }) {
	const { api } = useDockStatic();
	const { ref, isOver } = useDroppable({
		id: stripTargetId(group.id),
		kind: "container",
		accepts: DOCK_DRAG_TYPES,
		disabled: locked
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		"data-dock-strip-tail": group.id,
		"data-over": isOver ? "" : void 0,
		onDoubleClick: () => void api.toggleMaximize(group.id)
	});
}
/** The slice of `layout` group `group` renders from. */
function groupSlice(layout, group, mounted) {
	const maximised = layout.maximized === group.id ? layout.maximizeMode === "zen" ? "zen" : "group" : null;
	return {
		group,
		panels: group.panels.flatMap((id) => layout.panels[id] ?? []),
		order: groupsInOrder(layout).findIndex((g) => g.id === group.id) + 1,
		isActiveGroup: layout.activeGroup === group.id,
		locked: isGroupLocked(layout, group),
		layoutLocked: layout.locked === true,
		maximised,
		isRoot: layout.root === group.id,
		float: floatOf(layout, group.id),
		borders: SIDES.filter((side) => layout.borders?.[side] !== void 0).join(" "),
		mountedHere: group.panels.filter((id) => mounted.has(id)).join("\n")
	};
}
/** Two slices render the same: every field equal, the panels compared one by one (panel objects are shared when unchanged). */
function sameSlice(a, b) {
	return a.group === b.group && a.panels.length === b.panels.length && a.panels.every((p, i) => p === b.panels[i]) && a.order === b.order && a.isActiveGroup === b.isActiveGroup && a.locked === b.locked && a.layoutLocked === b.layoutLocked && a.maximised === b.maximised && a.isRoot === b.isRoot && a.float === b.float && a.borders === b.borders && a.mountedHere === b.mountedHere;
}
function GroupViewImpl({ group, panels, order, isActiveGroup, locked, maximised: maximisedAs, mountedHere }) {
	const { api, parts, host, idPrefix, label } = useDockStatic();
	const [renaming, setRenaming] = useState(null);
	const [menuPanel, setMenuPanel] = useState(null);
	const [, setMenuTick] = useState(0);
	const [overflowing, setOverflowing] = useState(false);
	const bodyRef = useRef(null);
	const sectionRef = useRef(null);
	const listRef = useRef(null);
	const position = group.tabPosition ?? "top";
	const vertical = position === "left" || position === "right";
	const active = panels.find((p) => p.id === group.active);
	const maximised = maximisedAs !== null;
	const zen = maximisedAs === "zen";
	const groupDrag = useDraggable({
		id: groupDragId(group.id),
		container: GROUPS_CONTAINER,
		index: Math.max(0, order - 1),
		data: group.id,
		type: GROUP_DRAG_TYPE,
		disabled: locked || panels.every((p) => p.draggable === false)
	});
	const bodyDrop = useDroppable({
		id: bodyTargetId(group.id),
		kind: "container",
		accepts: DOCK_DRAG_TYPES
	});
	useLayoutEffect(() => {
		const body = bodyRef.current;
		if (!host || !body) return;
		for (const id of mountedHere ? mountedHere.split("\n") : []) {
			host.attach(id, body);
			const el = host.elementFor(id);
			el.id = panelDomId(idPrefix, id);
			el.setAttribute("role", "tabpanel");
			el.setAttribute("aria-labelledby", tabDomId(idPrefix, id));
			el.tabIndex = 0;
			el.hidden = id !== group.active;
		}
	}, [
		host,
		mountedHere,
		group.active,
		idPrefix
	]);
	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;
		const onFocus = () => {
			const live = api.getLayout();
			const current = live.nodes[group.id];
			if (live.activeGroup !== group.id && current?.kind === "group" && current.active) api.activate(current.active);
		};
		section.addEventListener("focusin", onFocus);
		return () => section.removeEventListener("focusin", onFocus);
	}, [api, group.id]);
	useLayoutEffect(() => {
		const body = bodyRef.current;
		return () => {
			if (!host || !body) return;
			const ids = Array.from(body.children, (el) => el.getAttribute(PANEL_ATTR));
			for (const id of ids) if (id !== null) host.park(id);
		};
	}, [host]);
	useLayoutEffect(() => {
		const list = listRef.current;
		if (!group.active || !list) return;
		const tab = list.ownerDocument.getElementById(tabDomId(idPrefix, group.active));
		if (!tab) return;
		const l = list.getBoundingClientRect();
		const t = tab.getBoundingClientRect();
		if (vertical) {
			if (t.top < l.top) list.scrollTop -= l.top - t.top;
			else if (t.bottom > l.bottom) list.scrollTop += t.bottom - l.bottom;
		} else if (t.left < l.left) list.scrollLeft -= l.left - t.left;
		else if (t.right > l.right) list.scrollLeft += t.right - l.right;
	}, [
		group.active,
		idPrefix,
		vertical
	]);
	const tabCount = group.panels.length;
	const checkOverflow = useCallback((el) => {
		setOverflowing(vertical ? el.scrollHeight > el.clientHeight + 1 : el.scrollWidth > el.clientWidth + 1);
	}, [vertical]);
	const listCallback = useCallback((el) => {
		listRef.current = el;
		if (!el) return void 0;
		return observeSize(el, vertical ? "vertical" : "horizontal", () => checkOverflow(el));
	}, [vertical, checkOverflow]);
	useLayoutEffect(() => {
		if (listRef.current) checkOverflow(listRef.current);
	}, [tabCount, checkOverflow]);
	/** A tab to focus after the next commit (a keyboard move re-orders the DOM and drops focus). */
	const pendingFocus = useRef(null);
	useLayoutEffect(() => {
		const id = pendingFocus.current;
		if (id === null) return;
		pendingFocus.current = null;
		listRef.current?.ownerDocument.getElementById(tabDomId(idPrefix, id))?.focus();
	});
	const focusTab = (id) => {
		api.activate(id);
		listRef.current?.ownerDocument.getElementById(tabDomId(idPrefix, id))?.focus();
	};
	const onKeyDown = (e) => {
		const id = (e.target instanceof Element ? e.target.closest("[data-dock-tab]") : null)?.getAttribute("data-dock-tab");
		if (!id || renaming || e.defaultPrevented) return;
		const at = group.panels.indexOf(id);
		const rtl = !vertical && listRef.current?.ownerDocument.defaultView?.getComputedStyle(listRef.current).direction === "rtl";
		const prevKey = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
		const nextKey = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
		if ((e.key === " " || e.key === "Enter") && !e.ctrlKey && !e.metaKey && !e.altKey) {
			if (api.startKeyboardDock(id)) e.preventDefault();
			return;
		}
		const n = group.panels.length;
		if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === "PageUp" || e.key === "PageDown")) {
			e.preventDefault();
			const index = e.key === "PageUp" ? Math.max(0, at - 1) : Math.min(n - 1, at + 1);
			if (api.movePanel(id, {
				type: "group",
				group: group.id,
				index
			})) pendingFocus.current = id;
			return;
		}
		let next = null;
		if (e.key === prevKey) next = (at - 1 + n) % n;
		else if (e.key === nextKey) next = (at + 1) % n;
		else if (e.key === "Home") next = 0;
		else if (e.key === "End") next = n - 1;
		if (next !== null) {
			e.preventDefault();
			const target = group.panels[next];
			if (target) focusTab(target);
			return;
		}
		if (e.key === "Delete") {
			e.preventDefault();
			const neighbour = group.panels[at + 1] ?? group.panels[at - 1];
			api.closePanel(id).then((closed) => {
				if (closed && neighbour) focusTab(neighbour);
			});
		} else if (e.key === "F2") {
			e.preventDefault();
			setRenaming(id);
		}
	};
	const onRenameDone = (id) => (title) => {
		setRenaming(null);
		if (title !== null) api.rename(id, title);
		listRef.current?.ownerDocument.getElementById(tabDomId(idPrefix, id))?.focus();
	};
	const layout = api.getLayout();
	const menuTarget = menuPanel && group.panels.includes(menuPanel) ? menuPanel : group.active;
	const commands = menuTarget ? tabCommands(layout, api, group, menuTarget, setRenaming) : [];
	const { TabMenu, OverflowMenu, GroupActions, GroupPrefix, Watermark } = parts;
	const regionLabel = `${label} group ${order}${active ? `: ${active.title}` : ""}`;
	return /* @__PURE__ */ jsxs("section", {
		role: "region",
		"aria-label": regionLabel,
		"data-kb-region": "dock-group",
		"data-dock-group": group.id,
		"data-tab-position": position,
		"data-active-group": isActiveGroup ? "" : void 0,
		"data-locked": locked ? "" : void 0,
		"data-maximized": maximised ? zen ? "zen" : "group" : void 0,
		"data-empty": panels.length === 0 ? "" : void 0,
		ref: sectionRef,
		children: [/* @__PURE__ */ jsx(TabMenu, {
			commands,
			label: menuTarget ? `${panels.find((p) => p.id === menuTarget)?.title ?? menuTarget} tab menu` : "Tab menu",
			children: /* @__PURE__ */ jsxs("div", {
				ref: groupDrag.ref,
				"data-dock-tabstrip": "",
				"data-dragging": groupDrag.isDragging ? "" : void 0,
				hidden: zen,
				onContextMenuCapture: (e) => {
					const tab = e.target instanceof Element ? e.target.closest("[data-dock-tab]") : null;
					setMenuPanel(tab?.getAttribute("data-dock-tab") ?? group.active);
					setMenuTick((n) => n + 1);
				},
				children: [
					GroupPrefix ? /* @__PURE__ */ jsx("div", {
						"data-dock-group-prefix": "",
						children: /* @__PURE__ */ jsx(GroupPrefix, {
							group,
							panels
						})
					}) : null,
					/* @__PURE__ */ jsxs("div", {
						ref: listCallback,
						role: "tablist",
						"aria-label": `Tabs, group ${order}`,
						"aria-orientation": vertical ? "vertical" : "horizontal",
						"data-dock-tablist": "",
						"data-dnd-a11y": "none",
						children: [panels.map((panel, index) => /* @__PURE__ */ jsx(Tab, {
							panel,
							group,
							locked,
							index,
							vertical,
							renaming: renaming === panel.id,
							onRenameDone: onRenameDone(panel.id),
							startRename: setRenaming,
							onKeyDown
						}, panel.id)), /* @__PURE__ */ jsx(StripTail, {
							group,
							locked
						})]
					}),
					OverflowMenu || GroupActions ? /* @__PURE__ */ jsxs("div", {
						"data-dock-group-actions": "",
						children: [OverflowMenu ? /* @__PURE__ */ jsx(OverflowMenu, {
							group,
							panels,
							overflowing,
							onSelect: (p) => focusTab(p.id)
						}) : null, GroupActions ? /* @__PURE__ */ jsx(GroupActions, {
							group,
							commands: groupCommands(layout, api, group)
						}) : null]
					}) : null
				]
			})
		}), /* @__PURE__ */ jsxs("div", {
			ref: bodyDrop.ref,
			"data-dock-group-body": group.id,
			"data-over": bodyDrop.isOver ? "" : void 0,
			children: [
				panels.length === 0 ? /* @__PURE__ */ jsx(Watermark, { group }) : null,
				zen ? /* @__PURE__ */ jsx("button", {
					type: "button",
					"data-dock-zen-exit": "",
					onClick: () => void api.restoreSize(),
					children: "Leave zen mode (Esc)"
				}) : null,
				/* @__PURE__ */ jsx("div", {
					ref: bodyRef,
					"data-dock-group-panels": ""
				})
			]
		})]
	});
}
/** A group re-renders only when its slice changes (`sameSlice`), never because another group did (DK112). */
const GroupView = /* @__PURE__ */ memo(GroupViewImpl, sameSlice);
//#endregion
export { GroupView, groupSlice };
