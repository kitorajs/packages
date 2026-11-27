"use client";
import { worldToScreen } from "../core/camera.js";
import { estimateMeasurer } from "../core/text.js";
import { layoutMindMap, linkPath, nearestInDirection } from "../core/tree.js";
import { DEFAULT_MIND_SIZING, addMindChild, addMindSibling, branchColors, descendantCount, findMindNode, focusAfterRemove, mindAccess, removeMindNode, renameMindNode, toggleMindNode } from "../core/mindmap.js";
import { pageFontMeasurer } from "../dom/measure.js";
import { commandFor, strokeOf } from "./keys.js";
import { NO_PAN_ATTR, usePanZoom } from "./pan-zoom.js";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useHydrated } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/mindmap.tsx
/**
* The mind map's default keys (XMind-style), in the keyboard kit's grammar. Pass `keymap` to rebind;
* `addNext` adds a sibling, or a child when the root is selected.
*/
const MIND_MAP_KEYMAP = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"],
	addChild: ["Tab"],
	addNext: ["Enter"],
	remove: ["Delete", "Backspace"],
	toggle: ["Space"],
	rename: ["F2"],
	toRoot: ["Escape"]
};
const MIND_DIRECTIONS = {
	up: "up",
	down: "down",
	left: "left",
	right: "right"
};
let counter = 0;
const defaultMindId = () => `m_${Date.now().toString(36)}_${(counter++).toString(36)}`;
/** Mind map state: the tree, layout, selection, in-place editing, XMind-style keys and pan/zoom. Draw it with `MindMapCanvas`. */
function useMindMap(options) {
	const [own, setOwn] = useState(() => options.root ?? options.defaultRoot ?? {
		id: "root",
		text: "Central topic",
		children: []
	});
	const root = options.root ?? own;
	const onChange = useRef(options.onChange);
	onChange.current = options.onChange;
	const hydrated = useHydrated();
	const ownMeasurer = options.measurer;
	const measurer = useMemo(() => ownMeasurer ?? (hydrated ? pageFontMeasurer() : estimateMeasurer), [ownMeasurer, hydrated]);
	const createId = options.createId ?? defaultMindId;
	const [ownSelected, setOwnSelected] = useState(() => options.defaultSelectedId ?? root.id);
	const selectedId = options.selectedId ?? ownSelected;
	const onSelected = useRef(options.onSelectedIdChange);
	onSelected.current = options.onSelectedIdChange;
	const setSelected = useCallback((id) => {
		setOwnSelected(id);
		onSelected.current?.(id);
	}, []);
	const [editingId, setEditing] = useState(null);
	const [editSeed, setSeed] = useState(null);
	const pan = usePanZoom();
	const sizing = options.sizing ?? DEFAULT_MIND_SIZING;
	const balanced = options.balanced ?? true;
	const layout = useMemo(() => layoutMindMap(root, mindAccess(root, sizing, measurer), {
		balanced,
		siblingGap: options.siblingGap ?? 10,
		levelGap: options.levelGap ?? 44
	}), [
		root,
		sizing,
		measurer,
		balanced,
		options.siblingGap,
		options.levelGap
	]);
	const colors = useMemo(() => branchColors(root), [root]);
	const commit = useCallback((next) => {
		setOwn(next);
		onChange.current?.(next);
	}, []);
	const sel = layout.nodes.has(selectedId) ? selectedId : root.id;
	const view = useRef({
		pan,
		layout
	});
	view.current = {
		pan,
		layout
	};
	useEffect(() => {
		const { pan: p } = view.current;
		const n = layout.nodes.get(sel);
		if (!n || p.viewport.w === 0) return;
		const tl = worldToScreen(p.camera, {
			x: n.x,
			y: n.y
		});
		const br = worldToScreen(p.camera, {
			x: n.x + n.w,
			y: n.y + n.h
		});
		const margin = 24;
		let dx = 0;
		let dy = 0;
		if (tl.x < margin) dx = margin - tl.x;
		else if (br.x > p.viewport.w - margin) dx = p.viewport.w - margin - br.x;
		if (tl.y < margin) dy = margin - tl.y;
		else if (br.y > p.viewport.h - margin) dy = p.viewport.h - margin - br.y;
		if (dx !== 0 || dy !== 0) p.setCamera({
			...p.camera,
			x: p.camera.x + dx,
			y: p.camera.y + dy
		});
	}, [sel, layout]);
	const fitted = useRef(false);
	const viewportW = pan.viewport.w;
	useEffect(() => {
		if (fitted.current || viewportW === 0) return;
		fitted.current = true;
		view.current.pan.fit(view.current.layout.bounds, 40);
	}, [viewportW]);
	const target = (id) => id ?? sel;
	const api = {
		root,
		layout,
		colors,
		selectedId: sel,
		editingId,
		editSeed,
		pan,
		select: setSelected,
		addChild(parentId) {
			const id = createId();
			commit(addMindChild(root, target(parentId), {
				id,
				text: options.newTopicText ?? "New topic",
				children: []
			}));
			setSelected(id);
			setSeed(null);
			setEditing(id);
		},
		addSibling(id) {
			const nid = createId();
			commit(addMindSibling(root, target(id), {
				id: nid,
				text: options.newTopicText ?? "New topic",
				children: []
			}));
			setSelected(nid);
			setSeed(null);
			setEditing(nid);
		},
		remove(id) {
			const t = target(id);
			if (t === root.id) return;
			const next = focusAfterRemove(root, t);
			commit(removeMindNode(root, t));
			if (next) setSelected(next);
		},
		toggle: (id) => commit(toggleMindNode(root, target(id))),
		startEdit(id, seed) {
			setSelected(target(id));
			setSeed(seed ?? null);
			setEditing(target(id));
		},
		commitEdit(text) {
			if (editingId && text.trim() !== "" && text !== findMindNode(root, editingId)?.text) commit(renameMindNode(root, editingId, text.trim()));
			setEditing(null);
			setSeed(null);
		},
		cancelEdit() {
			setEditing(null);
			setSeed(null);
		},
		move(direction) {
			const next = nearestInDirection(layout, sel, direction);
			if (next) setSelected(next);
		},
		fit: () => pan.fit(layout.bounds, 40),
		onKeyDown(e) {
			if (editingId) return;
			const command = commandFor(strokeOf(e.nativeEvent), options.keymap ? {
				...MIND_MAP_KEYMAP,
				...options.keymap
			} : MIND_MAP_KEYMAP);
			const dir = command ? MIND_DIRECTIONS[command] : void 0;
			if (dir) api.move(dir);
			else if (command === "addChild") api.addChild();
			else if (command === "addNext") {
				if (sel === root.id) api.addChild();
				else api.addSibling();
			} else if (command === "remove") api.remove();
			else if (command === "toggle") api.toggle();
			else if (command === "rename") api.startEdit();
			else if (command === "toRoot") setSelected(root.id);
			else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) api.startEdit(void 0, e.key);
			else return;
			e.preventDefault();
		}
	};
	return api;
}
/** The id of the topic an event landed in (its treeitem's `data-topic-id`), or undefined outside every topic. */
function topicIdAt(target) {
	return target instanceof Element ? target.closest("[data-topic-id]")?.dataset.topicId : void 0;
}
/** The headless mind map: a `tree` with one `treeitem` per topic, focus tracked by aria-activedescendant. */
function MindMapCanvas({ controller: c, renderTopic, renderLink, className, classNames = {}, label = "Mind map", children }) {
	const prefix = useId();
	const domId = (id) => `${prefix}-${id}`;
	const nodes = [];
	const walk = (n) => {
		const laid = c.layout.nodes.get(n.id);
		if (!laid) return;
		nodes.push({
			node: n,
			laid
		});
		if (!n.collapsed) n.children.forEach(walk);
	};
	walk(c.root);
	const b = c.layout.bounds;
	return /* @__PURE__ */ jsxs("div", {
		ref: c.pan.ref,
		...c.pan.surfaceProps,
		className,
		"data-mindmap": "",
		children: [/* @__PURE__ */ jsx("div", {
			role: "tree",
			"aria-label": label,
			tabIndex: 0,
			"aria-activedescendant": domId(c.selectedId),
			onKeyDown: c.onKeyDown,
			onPointerDown: (e) => {
				const id = topicIdAt(e.target);
				if (id === void 0) return;
				e.stopPropagation();
				c.select(id);
			},
			onDoubleClick: (e) => {
				const id = topicIdAt(e.target);
				if (id !== void 0) c.startEdit(id);
			},
			className: classNames.surface,
			style: {
				position: "absolute",
				inset: 0,
				outline: "none"
			},
			children: /* @__PURE__ */ jsxs("div", {
				style: c.pan.worldStyle,
				children: [/* @__PURE__ */ jsx("svg", {
					"aria-hidden": true,
					style: {
						position: "absolute",
						left: b.x,
						top: b.y,
						width: Math.max(1, b.w),
						height: Math.max(1, b.h),
						overflow: "visible"
					},
					viewBox: `${b.x} ${b.y} ${Math.max(1, b.w)} ${Math.max(1, b.h)}`,
					children: c.layout.links.map((link) => {
						const color = c.colors.get(link.to) ?? "#94a3b8";
						const path = linkPath(link, false);
						return renderLink ? /* @__PURE__ */ jsx("g", { children: renderLink({
							link,
							color,
							path
						}) }, link.to) : /* @__PURE__ */ jsx("path", {
							d: path,
							fill: "none",
							stroke: color,
							strokeWidth: 2,
							strokeLinecap: "round",
							className: classNames.link
						}, link.to);
					})
				}), nodes.map(({ node, laid }) => {
					const isRoot = node.id === c.root.id;
					const selected = node.id === c.selectedId;
					const color = c.colors.get(node.id) ?? "#64748b";
					const editing = c.editingId === node.id;
					const hiddenCount = node.collapsed ? descendantCount(node) : 0;
					return /* @__PURE__ */ jsx("div", {
						id: domId(node.id),
						role: "treeitem",
						"aria-level": laid.depth + 1,
						"aria-selected": selected,
						"aria-expanded": node.children.length > 0 ? !node.collapsed : void 0,
						"aria-label": node.text,
						"data-topic-id": node.id,
						"data-depth": laid.depth,
						"data-root": isRoot ? "" : void 0,
						"data-selected": selected ? "" : void 0,
						"data-collapsed": node.collapsed ? "" : void 0,
						[NO_PAN_ATTR]: "",
						className: classNames.topic,
						style: topicStyle(laid, color),
						children: editing ? /* @__PURE__ */ jsx(TopicEditor, {
							className: classNames.editor,
							initial: c.editSeed ?? node.text,
							selectAll: c.editSeed === null,
							onCommit: c.commitEdit,
							onCancel: c.cancelEdit
						}) : renderTopic ? renderTopic({
							node,
							laid,
							isRoot,
							selected,
							color,
							hiddenCount,
							controller: c
						}) : node.text
					}, node.id);
				})]
			})
		}), children]
	});
}
function topicStyle(laid, color) {
	return {
		position: "absolute",
		left: laid.x,
		top: laid.y,
		width: laid.w,
		height: laid.h,
		"--topic-color": color
	};
}
function TopicEditor({ initial, selectAll, onCommit, onCancel, className }) {
	const ref = useRef(null);
	const done = useRef(false);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		el.focus({ preventScroll: true });
		if (selectAll) el.select();
		else el.setSelectionRange(el.value.length, el.value.length);
	}, [selectAll]);
	const finish = (commit) => {
		if (done.current) return;
		done.current = true;
		const tree = ref.current?.closest("[role=tree]");
		if (commit) onCommit(ref.current?.value ?? initial);
		else onCancel();
		tree?.focus({ preventScroll: true });
	};
	return /* @__PURE__ */ jsx("input", {
		ref,
		"aria-label": "Topic text",
		defaultValue: initial,
		className,
		onBlur: () => finish(true),
		onKeyDown: (e) => {
			e.stopPropagation();
			if (e.key === "Enter" || e.key === "Tab") {
				e.preventDefault();
				finish(true);
			} else if (e.key === "Escape") {
				e.preventDefault();
				finish(false);
			}
		}
	});
}
//#endregion
export { MIND_MAP_KEYMAP, MindMapCanvas, useMindMap };
