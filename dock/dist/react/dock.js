"use client";
import { SIDES } from "../core/vocabulary.js";
import { borderOf, emptyLayout, floatOf, groupOf, reduce } from "../core/reduce.js";
import { DEFAULT_ZONE_GEOMETRY, previewRect } from "../core/hit-test.js";
import { restore, serialize } from "../core/persist.js";
import { createLayout } from "../core/build.js";
import { allGroups, groupsUnder } from "../core/outline.js";
import { keyboardDockStep, keyboardDockTarget } from "../core/keyboard-dock.js";
import { createPanelHost } from "../dom/keep-alive.js";
import { observeBox } from "../dom/measure.js";
import { canAnimateCommit } from "../dom/transition.js";
import { createDockAnnouncer } from "../dom/announce.js";
import { DockContext, DockStaticContext, PanelContext, useDockContext } from "./context.js";
import { defaultAccept, dragSourceOf, dropAction, floatDropAt, overFromElement, resolveDrop } from "./drop.js";
import { BorderView } from "./border.js";
import { layoutExtrasFrom, layoutSpecFrom } from "./declarative.js";
import { carriesDockPayload, readDockPanel } from "./external.js";
import { FloatLayer, PopoutPortals } from "./floats.js";
import { GroupView, groupSlice } from "./group.js";
import { PanelErrorBoundary, PanelEventsContext, createPanelEvents, usePanelTransitions } from "./lifecycle.js";
import { DEFAULT_DOCK_MESSAGES, describeAction, wherePhrase } from "./messages.js";
import { HEADLESS_PARTS } from "./parts.js";
import { SplitView } from "./split-view.js";
import { DndProvider } from "@kitora/dnd";
import { layerZIndex } from "@kitora/overlay";
import { Suspense, memo, useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal, flushSync } from "react-dom";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/dock.tsx
/** Default delay before a change is written to `storage`, ms: one write per burst of changes (a sash drag commits once anyway). */
const DOCK_SAVE_DELAY_MS = 300;
/** A store that never changes: with `useSyncExternalStore`, true on the client and false in any server render (DK116). */
const subscribeNever = () => () => void 0;
const onClient = () => true;
const onServer = () => false;
/** Keyboard docking keys (DK104) → cursor steps; Tab and Shift+Tab are read separately. */
const GRAB_ARROWS = {
	ArrowLeft: "left",
	ArrowRight: "right",
	ArrowUp: "up",
	ArrowDown: "down"
};
const isLayout = (value) => "nodes" in value && "panels" in value;
/**
* Panels whose content should be mounted now, given what already is. Border views count
* like tabs. The result keeps `previous`'s order and appends newcomers, so the keyed panel portals never
* reorder when panels move: a reordered keyed child is a React placement, which re-runs the content's
* effects and ref callbacks under StrictMode (a playing video would restart).
*/
function wantedMounted(layout, panels, previous) {
	const want = /* @__PURE__ */ new Set();
	const consider = (id, active) => {
		const panel = layout.panels[id];
		if (!panel) return;
		const lifecycle = panel.lifecycle ?? panels[panel.component]?.lifecycle ?? "lazy";
		if (lifecycle === "eager" || active || lifecycle === "lazy" && previous.has(id)) want.add(id);
	};
	for (const node of Object.values(layout.nodes)) if (node.kind === "group") for (const id of node.panels) consider(id, node.active === id);
	for (const side of SIDES) {
		const border = layout.borders?.[side];
		if (border) for (const id of border.panels) consider(id, border.open === id);
	}
	const out = new Set([...previous].filter((id) => want.has(id)));
	for (const id of want) out.add(id);
	return out;
}
/** Same members in the same order (the order is the portals' order). */
const sameSet = (a, b) => {
	if (a.size !== b.size) return false;
	const bs = [...b];
	return [...a].every((x, i) => bs[i] === x);
};
/** Every node id at or below `id`. */
function subtree(layout, id, out = /* @__PURE__ */ new Set()) {
	out.add(id);
	const node = layout.nodes[id];
	if (node?.kind === "split") for (const c of node.children) subtree(layout, c, out);
	return out;
}
/** One panel's content, memoised on its own state (DK113), with its boundary, suspense and events (DK88–DK90). */
const PanelBody = /* @__PURE__ */ memo(function PanelBody({ panel, def, isActive, isVisible, group, side, api, parts, host, report }) {
	const [events] = useState(() => createPanelEvents(report));
	const handle = useMemo(() => ({
		id: panel.id,
		isActive,
		isVisible,
		close: () => api.closePanel(panel.id),
		setTitle: (title) => api.rename(panel.id, title)
	}), [
		panel.id,
		isActive,
		isVisible,
		api
	]);
	const location = useMemo(() => group !== null ? {
		type: "group",
		group
	} : {
		type: "border",
		side: side ?? "left"
	}, [group, side]);
	usePanelTransitions(events, panel.id, isVisible, isActive, location);
	useEffect(() => isVisible ? observeBox(host.elementFor(panel.id), (width, height) => events.emit({
		type: "resized",
		panel: panel.id,
		width,
		height
	})) : void 0, [
		isVisible,
		host,
		panel.id,
		events
	]);
	const { UnknownPanel, PanelPending } = parts;
	return /* @__PURE__ */ jsx(PanelEventsContext.Provider, {
		value: events,
		children: /* @__PURE__ */ jsx(PanelContext.Provider, {
			value: handle,
			children: /* @__PURE__ */ jsx(PanelErrorBoundary, {
				panel,
				parts,
				children: /* @__PURE__ */ jsx(Suspense, {
					fallback: /* @__PURE__ */ jsx(PanelPending, { panel }),
					children: def ? /* @__PURE__ */ jsx(def.component, {
						id: panel.id,
						params: panel.params ?? {},
						title: panel.title,
						isActive,
						api
					}) : /* @__PURE__ */ jsx(UnknownPanel, {
						panel,
						close: () => void api.closePanel(panel.id)
					})
				})
			})
		})
	});
});
/** Every mounted panel's content, portaled into its keep-alive element. */
function PanelPortals({ report }) {
	const { layout, panels, host, mounted, api, parts } = useDockContext();
	if (!host) return null;
	const shown = layout.maximized ? subtree(layout, layout.maximized) : null;
	return [...mounted].map((id) => {
		const panel = layout.panels[id];
		if (!panel) return null;
		const group = groupOf(layout, id);
		const side = group ? null : borderOf(layout, id);
		const isActive = group ? group.active === id : side !== null && layout.borders?.[side]?.open === id;
		const isVisible = isActive && (group === null || shown === null || shown.has(group.id));
		return createPortal(/* @__PURE__ */ jsx(PanelBody, {
			panel,
			def: panels[panel.component],
			isActive,
			isVisible,
			group: group?.id ?? null,
			side,
			api,
			parts,
			host,
			report
		}), host.elementFor(id), id);
	});
}
/** Renders one node: a split through `SplitView` (the repo's one splitter), a group through `GroupView`. `path` is the maximised node's ancestry. */
function NodeView({ id, path }) {
	const { layout, api, mounted } = useDockContext();
	const node = layout.nodes[id];
	if (!node) return null;
	if (node.kind === "group") return /* @__PURE__ */ jsx(GroupView, { ...groupSlice(layout, node, mounted) });
	const children = node.children.flatMap((c) => {
		const child = layout.nodes[c];
		return child ? [child] : [];
	});
	const label = (n) => {
		if (n.kind === "split") return "split";
		return (n.active ? layout.panels[n.active] : void 0)?.title ?? "group";
	};
	const only = path ? children.findIndex((c) => path.has(c.id)) : -1;
	return /* @__PURE__ */ jsx(SplitView, {
		orientation: node.orientation,
		sizes: node.sizes,
		collapsed: children.map((c) => c.collapsed ?? false),
		panes: children.map((c) => c.pane),
		basisPx: node.basisPx,
		paneLabels: children.map(label),
		only: only >= 0 ? only : void 0,
		onSizesChange: (change) => api.dispatch({
			type: "resize",
			split: node.id,
			sizes: change.sizes,
			collapsed: change.collapsed,
			basisPx: change.basisPx
		}),
		children: children.map((c) => /* @__PURE__ */ jsx(NodeView, {
			id: c.id,
			path
		}, c.id))
	});
}
/** The maximised node and its ancestors (what `SplitView`'s `only` keeps), or null when nothing is maximised. */
function maximisedPath(layout) {
	const target = layout.maximized;
	if (!target || !layout.root) return null;
	const path = /* @__PURE__ */ new Set();
	const walk = (id) => {
		if (id === target) {
			path.add(id);
			return true;
		}
		const node = layout.nodes[id];
		if (node?.kind === "split" && node.children.some(walk)) {
			path.add(id);
			return true;
		}
		return false;
	};
	return walk(layout.root) ? path : null;
}
/** The drop overlay (DK33): fixed, in viewport px, in the overlay kit's `overlay` band, so it paints above the dock and its floats. */
function DropOverlayPortal({ drop, parts }) {
	if (!drop || typeof document === "undefined") return null;
	const { DropOverlay } = parts;
	const r = drop.preview;
	return createPortal(/* @__PURE__ */ jsx("div", {
		"data-dock-drop-overlay": "",
		"data-zone": drop.zone,
		"aria-hidden": "true",
		style: {
			position: "fixed",
			left: r.left,
			top: r.top,
			width: r.width,
			height: r.height,
			zIndex: layerZIndex("overlay"),
			pointerEvents: "none"
		},
		children: /* @__PURE__ */ jsx(DropOverlay, {
			zone: drop.zone,
			rect: r
		})
	}), document.body);
}
const rectOfElement = (el) => {
	if (!el) return null;
	const r = el.getBoundingClientRect();
	return r.width > 0 || r.height > 0 ? {
		left: r.left,
		top: r.top,
		width: r.width,
		height: r.height
	} : null;
};
/** A stable key for a drop, so the overlay re-renders only when what it shows changes. */
const dropKey = (d) => d ? `${d.zone}|${JSON.stringify(d.target)}|${Math.round(d.preview.left)},${Math.round(d.preview.top)},${Math.round(d.preview.width)},${Math.round(d.preview.height)}` : "";
/**
* A docking layout of tab groups, splits, borders and floating windows, driven by one reducer.
* Controlled with `layout` + `onLayoutChange`, or uncontrolled from `defaultLayout` or `<DockSplit>` / `<DockGroup>` / `<DockPanel>` children.
*/
function Dock({ panels, layout: controlledLayout, defaultLayout, onLayoutChange, onAction, beforeClose, accept = defaultAccept, geometry: geometryOverrides, animate = true, onExternalDrop, storage, migrators = [], onRestore, onPanelEvent, parts: partOverrides, label = "Dock", popoutHost, onPopoutBlocked, messages: messageOverrides, announce: announceProp, ref, children, className, style }) {
	const [initial] = useState(() => {
		if (defaultLayout) return isLayout(defaultLayout) ? defaultLayout : createLayout(defaultLayout);
		const spec = layoutSpecFrom(children);
		const extras = layoutExtrasFrom(children);
		return spec || extras.borders ? createLayout(spec, extras) : emptyLayout();
	});
	const [own, setOwn] = useState(initial);
	const layout = controlledLayout ?? own;
	const latest = useRef(layout);
	const geometry = useMemo(() => ({
		...DEFAULT_ZONE_GEOMETRY,
		...geometryOverrides
	}), [geometryOverrides]);
	const messages = useMemo(() => ({
		...DEFAULT_DOCK_MESSAGES,
		...messageOverrides
	}), [messageOverrides]);
	const liveProps = () => ({
		controlled: controlledLayout !== void 0,
		onLayoutChange,
		onAction,
		beforeClose,
		onPanelEvent,
		onRestore,
		onExternalDrop,
		migrators,
		panels,
		accept,
		geometry,
		animate,
		popoutHost,
		onPopoutBlocked,
		messages,
		announce: announceProp
	});
	const live = useRef(liveProps());
	useLayoutEffect(() => {
		latest.current = layout;
		live.current = liveProps();
	});
	const rootRef = useRef(null);
	const mainRef = useRef(null);
	const idPrefix = useId();
	const idPrefixRef = useRef(idPrefix);
	const popouts = useRef(/* @__PURE__ */ new Map());
	const [, setPopoutTick] = useState(0);
	const [grab, setGrab] = useState(null);
	const grabRef = useRef(grab);
	grabRef.current = grab;
	const focusAfter = useRef(null);
	const [speaker] = useState(() => createDockAnnouncer(() => rootRef.current));
	const [api] = useState(() => {
		const listeners = /* @__PURE__ */ new Set();
		const say = (message) => (live.current.announce ?? speaker)(message);
		const dispatch = (action) => {
			const current = latest.current;
			const next = reduce(current, action);
			if (next === current) return false;
			if (live.current.onAction?.(action, next) === false) return false;
			latest.current = next;
			if (!live.current.controlled) setOwn(next);
			live.current.onLayoutChange?.(next, action);
			for (const l of listeners) l(next, action);
			const said = describeAction(action, current, next, live.current.messages);
			if (said) say(said);
			return true;
		};
		/** The float a dispatch just opened (the one id not there before). */
		const newFloat = (before) => Object.keys(latest.current.floats ?? {}).find((id) => !(id in (before.floats ?? {}))) ?? null;
		const floatInPage = (id) => {
			const panel = latest.current.panels[id];
			if (!dispatch({
				type: "float",
				panel: id
			})) return null;
			if (panel) {
				say(live.current.messages.popoutBlocked(panel.title));
				live.current.onPopoutBlocked?.(panel);
			}
			return "float";
		};
		const tabFor = (id) => {
			const root = rootRef.current;
			const sel = (el) => el ? Array.from(el.querySelectorAll("[data-dock-tab], [data-dock-border-tab]")).find((t) => (t.getAttribute("data-dock-tab") ?? t.getAttribute("data-dock-border-tab")) === id) : void 0;
			return sel(root) ?? [...popouts.current.values()].map((w) => sel(w.container)).find((t) => t !== void 0) ?? null;
		};
		const add = (panel, to) => {
			const def = live.current.panels[panel.component];
			return dispatch({
				type: "add-panel",
				panel: {
					kind: def?.kind,
					title: def?.title,
					...panel
				},
				to
			});
		};
		const restoreSize = () => dispatch({ type: "restore-size" });
		return {
			getLayout: () => latest.current,
			dispatch,
			addPanel: add,
			closePanel: async (id) => {
				const panel = latest.current.panels[id];
				if (!panel) return false;
				const ask = live.current.beforeClose;
				if (ask && !await ask(panel)) return false;
				return dispatch({
					type: "close-panel",
					panel: id
				});
			},
			movePanel: (id, to) => dispatch({
				type: "move-panel",
				panel: id,
				to
			}),
			activate: (id) => dispatch({
				type: "activate",
				panel: id
			}),
			split: (id, side) => dispatch({
				type: "split",
				panel: id,
				side
			}),
			rename: (id, title) => dispatch({
				type: "rename",
				panel: id,
				title
			}),
			setParams: (id, params) => dispatch({
				type: "set-params",
				panel: id,
				params
			}),
			save: () => serialize(latest.current),
			load: (json) => {
				const result = restore(json, {
					fallback: latest.current,
					components: Object.keys(live.current.panels),
					migrators: live.current.migrators
				});
				if (result.outcome !== "rejected") dispatch({
					type: "load",
					layout: result.layout
				});
				return result;
			},
			reset: () => void dispatch({
				type: "reset",
				layout: initial
			}),
			panel: (id) => latest.current.panels[id],
			maximize: (node, mode) => dispatch({
				type: "maximize",
				node,
				mode
			}),
			restoreSize,
			toggleMaximize: (node, mode) => {
				const current = latest.current;
				return current.maximized === node && (current.maximizeMode ?? "group") === (mode ?? "group") ? restoreSize() : dispatch({
					type: "maximize",
					node,
					mode
				});
			},
			setBorder: (side, change) => dispatch({
				type: "set-border",
				side,
				...change
			}),
			toggleBorder: (side) => {
				const border = latest.current.borders?.[side];
				if (!border) return false;
				const reopen = border.last ?? border.panels[0] ?? null;
				return dispatch({
					type: "set-border",
					side,
					open: border.open === null ? reopen : null
				});
			},
			setViewMode: (id, mode) => dispatch({
				type: "set-view-mode",
				panel: id,
				mode
			}),
			setLayoutLocked: (locked) => dispatch({
				type: "set-layout-locked",
				locked
			}),
			float: (id, bounds) => {
				const from = latest.current;
				const ok = dispatch({
					type: "float",
					panel: id,
					bounds
				});
				if (ok) focusAfter.current = {
					panel: id,
					from
				};
				return ok;
			},
			popout: async (id, kind = "window") => {
				const panel = latest.current.panels[id];
				const doc = rootRef.current?.ownerDocument;
				if (!panel || !doc) return null;
				const host = live.current.popoutHost;
				if (!host) return floatInPage(id);
				if (reduce(latest.current, {
					type: "popout",
					panel: id,
					kind
				}) === latest.current) return null;
				let win = null;
				try {
					win = await host.open({
						id: `${idPrefixRef.current}popout-${id}`,
						title: panel.title,
						kind,
						bounds: null,
						document: doc
					});
				} catch {
					win = null;
				}
				if (!win) return floatInPage(id);
				const before = latest.current;
				if (!dispatch({
					type: "popout",
					panel: id,
					kind
				})) {
					win.close();
					return null;
				}
				const fid = newFloat(before);
				if (fid === null) {
					win.close();
					return null;
				}
				popouts.current.set(fid, win);
				setPopoutTick((n) => n + 1);
				win.onClose(() => {
					if (!popouts.current.delete(fid)) return;
					flushSync(() => {
						dispatch({
							type: "dock",
							float: fid
						});
						setPopoutTick((n) => n + 1);
					});
				});
				return "popout";
			},
			dockFloat: (fid, to) => {
				const float = latest.current.floats?.[fid];
				const first = float ? groupsUnder(latest.current, float.root)[0]?.active : null;
				const win = popouts.current.get(fid);
				const from = latest.current;
				const ok = win ? flushSync(() => dispatch({
					type: "dock",
					float: fid,
					to
				})) : dispatch({
					type: "dock",
					float: fid,
					to
				});
				if (ok && win) {
					popouts.current.delete(fid);
					win.close();
					setPopoutTick((n) => n + 1);
				}
				if (ok && first) focusAfter.current = {
					panel: first,
					from
				};
				return ok;
			},
			startKeyboardDock: (id) => {
				const current = latest.current;
				const panel = current.panels[id];
				const home = groupOf(current, id);
				const start = home && floatOf(current, home.id) === null ? home : allGroups(current).find((g) => floatOf(current, g.id) === null) ?? home;
				if (!panel || !start || current.locked || panel.draggable === false) return false;
				setGrab({
					panel: id,
					cursor: {
						kind: "group",
						group: start.id,
						zone: "center"
					}
				});
				say(live.current.messages.grabbed(panel.title));
				return true;
			},
			focusPanel: (id) => {
				const tab = tabFor(id);
				if (!tab) return false;
				tab.focus();
				return true;
			},
			element: () => rootRef.current,
			announce: say,
			subscribe: (listener) => {
				listeners.add(listener);
				return () => void listeners.delete(listener);
			}
		};
	});
	useImperativeHandle(ref, () => ({
		...api,
		addPanel: (panel, to) => api.addPanel({
			...panel,
			params: panel.params
		}, to)
	}), [api]);
	const [mounted, setMounted] = useState(() => wantedMounted(layout, panels, /* @__PURE__ */ new Set()));
	const wanted = wantedMounted(layout, panels, mounted);
	if (!sameSet(wanted, mounted)) setMounted(wanted);
	const [host] = useState(() => typeof document === "undefined" ? null : createPanelHost(document));
	const panelKey = Object.keys(layout.panels).join("\n");
	useLayoutEffect(() => {
		if (!host) return;
		const keep = new Set(panelKey ? panelKey.split("\n") : []);
		for (const id of host.ids()) if (!keep.has(id)) host.release(id);
	}, [host, panelKey]);
	const restoredRef = useRef(storage === void 0);
	useEffect(() => {
		if (!storage) return;
		let cancelled = false;
		Promise.resolve().then(() => storage.load()).then((json) => {
			if (cancelled) return;
			const result = restore(json ?? null, {
				fallback: latest.current,
				components: Object.keys(live.current.panels),
				migrators: live.current.migrators
			});
			if (result.outcome !== "rejected") api.dispatch({
				type: "load",
				layout: result.layout
			});
			live.current.onRestore?.(result);
		}, () => void 0).finally(() => {
			if (!cancelled) restoredRef.current = true;
		});
		return () => {
			cancelled = true;
		};
	}, [storage, api]);
	useEffect(() => {
		if (!storage || !restoredRef.current) return;
		const timer = setTimeout(() => void storage.save(serialize(layout)), 300);
		return () => clearTimeout(timer);
	}, [storage, layout]);
	const [drop, setDrop] = useState(null);
	const dropRef = useRef(null);
	const showDrop = (next) => {
		if (dropKey(next) === dropKey(dropRef.current)) return;
		dropRef.current = next;
		setDrop(next);
	};
	const rectOf = (key) => {
		const root = rootRef.current;
		if (!root) return null;
		const q = (selector) => root.querySelector(selector);
		const esc = (v) => typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(v) : v.replace(/["\\]/g, "\\$&");
		switch (key.kind) {
			case "main": return rectOfElement(mainRef.current);
			case "body": return rectOfElement(q(`[data-dock-group-body="${esc(key.group)}"]`));
			case "strip": return rectOfElement(q(`[data-dock-strip-tail="${esc(key.group)}"]`));
			case "border": return rectOfElement(q(`[data-dock-border-drop="${key.side}"]`));
			case "item": return rectOfElement(q(`[data-dock-tab="${esc(key.panel)}"], [data-dock-border-tab="${esc(key.panel)}"]`));
		}
	};
	/** The dock is laid out right to left (DK108); read at drag time, so a `dir` change needs no re-render. */
	const isRtl = () => {
		const root = rootRef.current;
		return root !== null && root.ownerDocument.defaultView?.getComputedStyle(root).direction === "rtl";
	};
	const resolveSource = (dragged, over, position, pointer) => {
		const current = latest.current;
		const { geometry: g, accept: a } = live.current;
		const found = resolveDrop({
			layout: current,
			source: dragged,
			over,
			position,
			pointer,
			geometry: g,
			accept: a,
			rectOf,
			rtl: isRtl()
		});
		if (found || over !== null) return found;
		const dock = rectOfElement(rootRef.current);
		return dock ? floatDropAt(current, dragged, pointer, dock, a) : null;
	};
	const resolveFor = (source, over, position, pointer) => {
		if (!pointer) return null;
		const dragged = source ? dragSourceOf(latest.current, source.id) : null;
		if (source && !dragged) return null;
		return resolveSource(dragged, over, position, pointer);
	};
	/** DK57: a float's window dragged by its title bar over `under`. */
	const resolveFloat = (fid, under, pointer) => {
		const current = latest.current;
		const float = current.floats?.[fid];
		if (!float) return null;
		const hit = overFromElement(under, pointer);
		return hit ? resolveSource({
			kind: "float",
			float: fid,
			groups: groupsUnder(current, float.root)
		}, hit.over, hit.position, pointer) : null;
	};
	const fromState = (state) => state.source ? resolveFor(state.source, state.over?.id ?? null, state.over?.position ?? null, state.pointer) : null;
	/** Applies a drop's action, inside a view transition when allowed (DK37). */
	const commit = (action) => {
		const doc = rootRef.current?.ownerDocument;
		if (live.current.animate && doc && canAnimateCommit(doc)) {
			doc.startViewTransition(() => flushSync(() => void api.dispatch(action)));
			return;
		}
		api.dispatch(action);
	};
	const handlers = useRef({
		fromState,
		resolveFor,
		commit,
		showDrop
	});
	handlers.current = {
		fromState,
		resolveFor,
		commit,
		showDrop
	};
	/** DK41: the engine ends a drop outside every target as invalid; the dock floats it instead. */
	const onDragEnd = (reason) => {
		const d = dropRef.current;
		handlers.current.showDrop(null);
		if (d?.zone === "float" && reason !== "escape" && reason !== "source-removed" && reason !== "programmatic") handlers.current.commit(d.action);
	};
	const [dndOptions] = useState(() => ({
		onBeforeDragStart: () => {
			if (latest.current.maximized) flushSync(() => void api.dispatch({ type: "restore-size" }));
		},
		project: (op, input) => handlers.current.resolveFor(input.source, input.over.id, input.over.position, input.pointer) ? op : null
	}));
	const onExternalOver = (e) => {
		if (!carriesDockPayload(e.dataTransfer, live.current.onExternalDrop !== void 0)) return;
		const pointer = {
			x: e.clientX,
			y: e.clientY
		};
		const target = e.target instanceof Element ? e.target : null;
		const hit = overFromElement(target, pointer);
		const next = hit ? resolveFor(null, hit.over, hit.position, pointer) : null;
		showDrop(next);
		if (next) {
			e.preventDefault();
			e.dataTransfer.dropEffect = "copy";
		}
	};
	const onNativeDrop = (e) => {
		const d = dropRef.current;
		showDrop(null);
		if (!d) return;
		e.preventDefault();
		const panel = readDockPanel(e.dataTransfer) ?? live.current.onExternalDrop?.(e.dataTransfer, d.target) ?? null;
		if (panel) api.addPanel(panel, d.target);
	};
	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		const onKey = (e) => {
			if (e.key === "Escape" && !e.defaultPrevented && latest.current.maximized && latest.current.maximizeMode === "zen") {
				e.preventDefault();
				api.restoreSize();
			}
		};
		root.addEventListener("keydown", onKey);
		return () => root.removeEventListener("keydown", onKey);
	}, [api]);
	const groupRects = useCallback(() => {
		const root = rootRef.current;
		const current = latest.current;
		if (!root) return [];
		return allGroups(current).flatMap((g) => {
			const r = rectOfElement(Array.from(root.querySelectorAll("[data-dock-group-body]")).find((el) => el.getAttribute("data-dock-group-body") === g.id));
			return r ? [{
				id: g.id,
				rect: r
			}] : [];
		});
	}, []);
	const grabDrop = (panel, cursor) => {
		const current = latest.current;
		const target = keyboardDockTarget(cursor, isRtl());
		const where = wherePhrase(current, target, live.current.messages);
		const source = current.panels[panel];
		if (!source) return {
			drop: null,
			where
		};
		const { geometry: g, accept: a } = live.current;
		const action = dropAction({
			kind: "panel",
			panel: source
		}, cursor.kind === "group" && cursor.zone !== "center" ? {
			...target,
			...target.type === "split" ? { size: g.splitShare } : {}
		} : target.type === "root" ? {
			...target,
			size: g.rootShare
		} : target);
		const to = action.type === "move-panel" ? action.to : target;
		if (!(a({
			kind: "panel",
			panel: source
		}, to, current) && reduce(current, action) !== current)) return {
			drop: null,
			where
		};
		const rect = (cursor.kind === "group" ? rectOf({
			kind: "body",
			group: cursor.group
		}) : rectOf({ kind: "main" })) ?? {
			left: 0,
			top: 0,
			width: 0,
			height: 0
		};
		const preview = cursor.kind === "root" ? previewRect(rect, cursor.side, g.rootShare) : cursor.zone === "center" ? rect : previewRect(rect, cursor.zone, g.splitShare);
		return {
			drop: {
				zone: cursor.kind === "root" ? `root-${cursor.side}` : cursor.zone,
				target: to,
				action,
				preview
			},
			where
		};
	};
	const onGrabKey = (e) => {
		const held = grabRef.current;
		if (!held) return;
		const title = latest.current.panels[held.panel]?.title ?? held.panel;
		const step = e.key === "Tab" ? e.shiftKey ? "previous" : "next" : GRAB_ARROWS[e.key] ?? null;
		if (step === null && e.key !== "Enter" && e.key !== " " && e.key !== "Escape") return;
		e.preventDefault();
		e.stopPropagation();
		if (e.key === "Escape") {
			setGrab(null);
			showDrop(null);
			api.announce(live.current.messages.cancelled(title));
			api.focusPanel(held.panel);
			return;
		}
		if (step === null) {
			const { drop: d } = grabDrop(held.panel, held.cursor);
			setGrab(null);
			showDrop(null);
			if (d) {
				focusAfter.current = {
					panel: held.panel,
					from: latest.current
				};
				commit(d.action);
			} else api.focusPanel(held.panel);
			return;
		}
		const cursor = keyboardDockStep(held.cursor, step, groupRects());
		const next = grabDrop(held.panel, cursor);
		setGrab({
			panel: held.panel,
			cursor
		});
		showDrop(next.drop);
		api.announce(next.drop ? live.current.messages.over(next.where) : live.current.messages.cannotDrop(next.where));
	};
	const grabKeys = useRef({
		onGrabKey,
		start: () => grab ? showDrop(grabDrop(grab.panel, grab.cursor).drop) : void 0
	});
	grabKeys.current = {
		onGrabKey,
		start: () => grab ? showDrop(grabDrop(grab.panel, grab.cursor).drop) : void 0
	};
	const grabbing = grab !== null;
	useEffect(() => {
		const doc = rootRef.current?.ownerDocument;
		if (!grabbing || !doc) return;
		grabKeys.current.start();
		const onKey = (e) => grabKeys.current.onGrabKey(e);
		doc.addEventListener("keydown", onKey, true);
		return () => doc.removeEventListener("keydown", onKey, true);
	}, [grabbing]);
	useLayoutEffect(() => {
		const request = focusAfter.current;
		if (request === null || layout === request.from) return;
		focusAfter.current = null;
		api.focusPanel(request.panel);
	});
	useEffect(() => {
		const view = rootRef.current?.ownerDocument.defaultView;
		if (!view) return;
		const onHide = () => {
			if (popouts.current.size === 0) return;
			for (const [fid, win] of popouts.current) {
				popouts.current.delete(fid);
				api.dispatch({
					type: "dock",
					float: fid
				});
				win.close();
			}
			if (storage) storage.save(serialize(latest.current));
		};
		view.addEventListener("pagehide", onHide);
		return () => view.removeEventListener("pagehide", onHide);
	}, [api, storage]);
	const [report] = useState(() => (event) => live.current.onPanelEvent?.(event));
	const parts = useMemo(() => ({
		...HEADLESS_PARTS,
		...partOverrides
	}), [partOverrides]);
	const value = useMemo(() => ({
		layout,
		api,
		panels,
		parts,
		host,
		mounted,
		idPrefix,
		label
	}), [
		layout,
		api,
		panels,
		parts,
		host,
		mounted,
		idPrefix,
		label
	]);
	const staticValue = useMemo(() => ({
		api,
		panels,
		parts,
		host,
		idPrefix,
		label
	}), [
		api,
		panels,
		parts,
		host,
		idPrefix,
		label
	]);
	const path = maximisedPath(layout);
	const client = useSyncExternalStore(subscribeNever, onClient, onServer);
	const renderTree = (root) => /* @__PURE__ */ jsx(NodeView, {
		id: root,
		path: null
	});
	const floats = Object.entries(layout.floats ?? {});
	const inPage = floats.filter(([id, f]) => !f.popout || !popouts.current.has(id));
	const outOfPage = floats.filter(([id, f]) => f.popout !== void 0 && popouts.current.has(id));
	const { Watermark } = parts;
	const border = (side) => layout.borders?.[side] ? /* @__PURE__ */ jsx(BorderView, { side }) : null;
	return /* @__PURE__ */ jsx(DockStaticContext.Provider, {
		value: staticValue,
		children: /* @__PURE__ */ jsx(DockContext.Provider, {
			value,
			children: /* @__PURE__ */ jsxs(DndProvider, {
				a11y: false,
				autoScroll: false,
				onBeforeDragStart: dndOptions.onBeforeDragStart,
				project: dndOptions.project,
				onMove: () => {
					const d = dropRef.current;
					if (d) handlers.current.commit(d.action);
				},
				onDragStart: (state) => handlers.current.showDrop(handlers.current.fromState(state)),
				onDragMove: (state) => handlers.current.showDrop(handlers.current.fromState(state)),
				onDragOver: (state) => handlers.current.showDrop(handlers.current.fromState(state)),
				onDragEnd: (event) => onDragEnd(event.reason),
				children: [/* @__PURE__ */ jsxs("div", {
					ref: rootRef,
					"data-dock": "",
					"data-maximized": layout.maximized ? layout.maximizeMode ?? "group" : void 0,
					"data-locked": layout.locked ? "" : void 0,
					className,
					onDragOver: onExternalOver,
					onDragLeave: (e) => {
						if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) showDrop(null);
					},
					onDrop: onNativeDrop,
					style: {
						position: "relative",
						width: "100%",
						height: "100%",
						minWidth: 0,
						minHeight: 0,
						display: "flex",
						flexDirection: "column",
						...style
					},
					children: [
						border("top"),
						/* @__PURE__ */ jsxs("div", {
							"data-dock-row": "",
							style: {
								display: "flex",
								flex: "1 1 auto",
								minWidth: 0,
								minHeight: 0
							},
							children: [
								border("left"),
								/* @__PURE__ */ jsxs("div", {
									"data-dock-center": "",
									style: {
										display: "flex",
										flexDirection: "column",
										flex: "1 1 auto",
										minWidth: 0,
										minHeight: 0
									},
									children: [/* @__PURE__ */ jsx("div", {
										ref: mainRef,
										"data-dock-main": "",
										style: {
											position: "relative",
											display: "flex",
											flex: "1 1 auto",
											minWidth: 0,
											minHeight: 0
										},
										children: layout.root === null ? /* @__PURE__ */ jsx(Watermark, { group: null }) : /* @__PURE__ */ jsx(NodeView, {
											id: layout.root,
											path
										})
									}), border("bottom")]
								}),
								border("right")
							]
						}),
						/* @__PURE__ */ jsx(FloatLayer, {
							layout,
							floats: inPage,
							chrome: parts.floatChrome,
							renderTree,
							onBounds: (fid, bounds) => void api.dispatch({
								type: "set-float-bounds",
								float: fid,
								bounds
							}),
							onClose: (fid) => void api.dockFloat(fid),
							resolveFloat,
							showDrop,
							commit: (d) => commit(d.action)
						}),
						/* @__PURE__ */ jsx("div", {
							hidden: true,
							"data-dock-park": "",
							ref: (el) => {
								host?.setParking(el);
							}
						})
					]
				}), client ? /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx(PanelPortals, { report }),
					/* @__PURE__ */ jsx(PopoutPortals, {
						floats: outOfPage,
						windows: popouts.current,
						renderTree
					}),
					/* @__PURE__ */ jsx(DropOverlayPortal, {
						drop,
						parts
					})
				] }) : null]
			})
		})
	});
}
//#endregion
export { DOCK_SAVE_DELAY_MS, Dock };
