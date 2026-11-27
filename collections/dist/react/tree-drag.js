"use client";
import { isBranch } from "../core/model.js";
import { fromTreeNodes, toTreeNodes } from "../core/tree-nodes.js";
import { useId, useMemo, useRef } from "react";
import { directionOf } from "@kitora/keyboard/roving";
import { DEFAULT_TREE_INDENT, SPRING_DWELL_MS, applyTreeMove, isDropIntoDescendant, projectTreeDrop, runMoveChoice, springLoad, stackedPreview, withTreeDestination } from "@kitora/dnd";
//#region src/react/tree-drag.ts
/** Marks the tree's `role="tree"` element while dragging is on; its value is the drag container id. */
const TREE_DRAG_ATTR = "data-tree-drag";
/** The `role="tree"` element of drag container `container`, or null (no DOM, or not mounted). */
function treeRootOf(container) {
	if (typeof document === "undefined") return null;
	for (const el of document.querySelectorAll(`[${TREE_DRAG_ATTR}]`)) if (el.getAttribute("data-tree-drag") === container) return el;
	return null;
}
/** English labels, for `useTreeView` without the styled parts. */
const TREE_DRAG_LABELS = {
	moveUp: "Move up",
	moveDown: "Move down",
	moveToTop: "Move to the top level",
	moveOutOf: (parent) => `Move out of ${parent}`,
	moveInto: (folder) => `Move into ${folder}`,
	placement: (parent, index, total) => `${parent === null ? "at the top level" : `into ${parent}`}, position ${index} of ${total}`,
	items: (item, count) => count > 1 ? `${item} and ${count - 1} more` : item,
	moved: (items, placement) => `Moved ${items} ${placement}.`,
	over: (items, placement) => `${items}: ${placement}.`
};
/** The middle share of a branch row that means "drop into it" (the rest splits into before and after). */
const INSIDE_BAND = .25;
/** The preview of a multi-row drag: the rows stacked with a count badge. Pure, so it is tree-shaken when unused. */
const STACKED = /* @__PURE__ */ stackedPreview();
/** The flat rows the tree layer projects over, from the TreeView's visible rows. */
function flatRows(rows, nodes) {
	return rows.flatMap((row) => {
		const node = nodes.get(row.item.id);
		if (!node) return [];
		const childCount = node.children.length;
		return [{
			id: row.item.id,
			data: row.item,
			parentId: row.parentId,
			depth: row.level - 1,
			index: row.posinset - 1,
			childCount,
			expanded: childCount === 0 || row.expanded,
			node
		}];
	});
}
/** Every node of `nodes` by id, and each one's parent id. */
function indexNodes(nodes) {
	const byId = /* @__PURE__ */ new Map();
	const parentOf = /* @__PURE__ */ new Map();
	const walk = (list, parent) => {
		for (const node of list) {
			byId.set(node.id, node);
			parentOf.set(node.id, parent);
			walk(node.children, node.id);
		}
	};
	walk(nodes, null);
	return {
		byId,
		parentOf
	};
}
/** The drag half of `useTreeView`; null while dragging is off (`draggable` unset, or a filter is active). */
function useTreeDrag(input) {
	const container = useId();
	const latest = useRef(input);
	latest.current = input;
	const nodes = useMemo(() => toTreeNodes(input.tree), [input.tree]);
	const index = useMemo(() => indexNodes(nodes), [nodes]);
	const flat = useMemo(() => flatRows(input.rows, index.byId), [input.rows, index]);
	const derived = useRef({
		nodes,
		index,
		flat
	});
	derived.current = {
		nodes,
		index,
		flat
	};
	const pending = useRef(null);
	const said = useRef(null);
	const enabled = input.draggable !== void 0 && input.draggable !== false && input.filter === "";
	const spring = input.springLoad ?? SPRING_DWELL_MS;
	const api = useMemo(() => {
		const labels = () => latest.current.labels ?? TREE_DRAG_LABELS;
		const itemOf = (id) => derived.current.index.byId.get(id)?.data;
		const labelOf = (id) => itemOf(id)?.label ?? id;
		const canDrag = (id) => {
			const { draggable, renaming } = latest.current;
			const item = itemOf(id);
			if (!item || item.disabled || id === renaming) return false;
			return typeof draggable === "function" ? draggable(item) : draggable === true;
		};
		const takesChildren = (id) => {
			if (id === null) return true;
			const item = itemOf(id);
			if (!item) return false;
			const { canHaveChildren, loaded } = latest.current;
			if (canHaveChildren && !canHaveChildren(item)) return false;
			if (item.hasChildren && !(item.children && item.children.length > 0) && !loaded.has(id)) return false;
			return true;
		};
		const depthOf = (id) => {
			let depth = 0;
			let at = id === null ? null : derived.current.index.parentOf.get(id) ?? null;
			if (id === null) return -1;
			while (at !== null) {
				depth += 1;
				at = derived.current.index.parentOf.get(at) ?? null;
			}
			return depth;
		};
		const allowed = (ids, target, position, parentId) => {
			const { canDrop, maxDepth } = latest.current;
			if (!takesChildren(parentId)) return false;
			if (maxDepth !== void 0 && depthOf(parentId) + 1 > maxDepth) return false;
			const op = {
				ids,
				from: {
					container,
					index: 0
				},
				to: {
					container,
					target,
					position
				},
				operation: "move"
			};
			if (isDropIntoDescendant(derived.current.nodes, op)) return false;
			return canDrop ? canDrop({
				ids,
				target,
				position,
				parentId
			}) : true;
		};
		const parentAfter = (target, position) => target === null ? null : position === "inside" ? target : derived.current.index.parentOf.get(target) ?? null;
		/** "into Documents, position 2 of 5" for the lead row after `op`. */
		const placementAfter = (op) => {
			const lead = op.ids[0];
			if (lead === void 0) return null;
			let next;
			try {
				next = applyTreeMove(derived.current.nodes, op);
			} catch {
				return null;
			}
			const where = indexNodes(next);
			const parent = where.parentOf.get(lead) ?? null;
			const siblings = parent === null ? next : where.byId.get(parent)?.children ?? [];
			const at = siblings.findIndex((n) => n.id === lead);
			return at < 0 ? null : labels().placement(parent === null ? null : labelOf(parent), at + 1, siblings.length);
		};
		const projectInput = (input) => {
			const choice = pending.current;
			if (choice) {
				const parentId = parentAfter(choice.target, choice.position);
				return {
					depth: depthOf(parentId) + 1,
					parentId,
					target: choice.target,
					position: choice.position,
					after: -1
				};
			}
			const { maxDepth } = latest.current;
			const root = treeRootOf(container);
			const direction = root ? directionOf(root) : "ltr";
			const p = projectTreeDrop({
				rows: derived.current.flat,
				ids: input.source.ids,
				over: input.over,
				offsetX: input.pointer.x - input.origin.x,
				indent: DEFAULT_TREE_INDENT,
				maxDepth,
				direction
			});
			if (!p) return null;
			return allowed(input.source.ids, p.target, p.position, p.parentId) ? p : null;
		};
		const choicesFor = (id) => {
			const { byId, parentOf } = derived.current.index;
			if (!byId.has(id) || !canDrag(id)) return [];
			const l = labels();
			const parent = parentOf.get(id) ?? null;
			const siblings = parent === null ? derived.current.nodes : byId.get(parent)?.children ?? [];
			const at = siblings.findIndex((n) => n.id === id);
			const out = [];
			const add = (choice) => {
				if (allowed([id], choice.target, choice.position, parentAfter(choice.target, choice.position))) out.push(choice);
			};
			const prev = siblings[at - 1];
			const next = siblings[at + 1];
			if (prev) add({
				key: "up",
				label: l.moveUp,
				target: prev.id,
				position: "before",
				steer: {
					target: prev.id,
					position: "before"
				}
			});
			if (next) add({
				key: "down",
				label: l.moveDown,
				target: next.id,
				position: "after",
				steer: {
					target: next.id,
					position: "after"
				}
			});
			if (parent !== null) {
				add({
					key: "out",
					label: l.moveOutOf(labelOf(parent)),
					target: parent,
					position: "after",
					steer: {
						target: parent,
						position: "after"
					}
				});
				const lastRoot = derived.current.flat.filter((r) => r.depth === 0).at(-1);
				if (lastRoot && parentOf.get(parent) !== null) add({
					key: "top",
					label: l.moveToTop,
					target: null,
					position: "inside",
					steer: {
						target: lastRoot.id,
						position: "after"
					}
				});
			}
			for (const row of derived.current.flat) {
				if (row.id === id || row.id === parent || !isBranch(row.data) && !latest.current.canHaveChildren) continue;
				add({
					key: `into:${row.id}`,
					label: l.moveInto(row.data.label),
					target: row.id,
					position: "inside",
					steer: {
						target: row.id,
						position: "inside"
					}
				});
			}
			return out;
		};
		const plugins = spring === false ? [] : [springLoad({
			dwellMs: spring,
			canExpand: (id) => derived.current.flat.some((r) => r.id === id && !r.expanded) || latest.current.rows.some((r) => r.item.id === id && r.branch && !r.expanded),
			expand: (id) => latest.current.open(id)
		})];
		const activation = latest.current.activation;
		return {
			container,
			indent: DEFAULT_TREE_INDENT,
			provider: {
				activation: activation ? {
					mouse: activation,
					pen: activation
				} : void 0,
				plugins,
				selection: (id) => {
					const { multiple, selected, rows } = latest.current;
					if (!multiple || !selected.has(id)) return [id];
					return [id, ...rows.map((r) => r.item.id).filter((x) => x !== id && selected.has(x) && canDrag(x))];
				},
				project: (op, projectInputs) => {
					const p = projectInput(projectInputs);
					if (!p) {
						said.current = null;
						return null;
					}
					const next = withTreeDestination(op, p);
					said.current = placementAfter(next);
					return next;
				},
				onMove: (op) => {
					const { onMove, onApplied } = latest.current;
					const before = derived.current.nodes;
					if (isDropIntoDescendant(before, op)) return;
					const after = applyTreeMove(before, op);
					if (after === before) return;
					onApplied();
					if (op.to.position === "inside" && op.to.target !== null) latest.current.open(op.to.target);
					onMove?.(fromTreeNodes(after), op);
				},
				onDragEnd: ({ source }) => {
					pending.current = null;
					const lead = source.ids[0];
					if (lead !== void 0) latest.current.onSettle(lead);
				},
				a11y: {
					policy: "menu",
					restoreFocus: false,
					label: (id) => labelOf(id),
					messages: {
						over: (c) => said.current ? labels().over(labels().items(c.item, c.count), said.current) : `${labels().items(c.item, c.count)}.`,
						dropped: (c) => said.current ? labels().moved(labels().items(c.item, c.count), said.current) : `${labels().items(c.item, c.count)}.`
					}
				},
				presentation: {
					indicator: "none",
					renderPreview: latest.current.multiple ? STACKED : void 0
				}
			},
			rowSpec: (id, rowIndex) => {
				const item = itemOf(id);
				const inside = item !== void 0 && (latest.current.canHaveChildren ? latest.current.canHaveChildren(item) : isBranch(item));
				return {
					id,
					container,
					index: rowIndex,
					data: id,
					disabled: !canDrag(id),
					dropDisabled: false,
					axis: "y",
					insideBand: inside ? INSIDE_BAND : 0,
					accept: (source) => !source.ids.some((dragged) => {
						let at = derived.current.index.parentOf.get(id) ?? null;
						while (at !== null) {
							if (at === dragged) return true;
							at = derived.current.index.parentOf.get(at) ?? null;
						}
						return false;
					})
				};
			},
			project: projectInput,
			moveChoices: choicesFor,
			runMove: async (dnd, id, choice) => {
				pending.current = choice;
				try {
					await runMoveChoice(dnd, id, choice.steer);
				} finally {
					pending.current = null;
				}
			}
		};
	}, [container, spring]);
	return enabled ? api : null;
}
//#endregion
export { TREE_DRAG_ATTR, TREE_DRAG_LABELS, treeRootOf, useTreeDrag };
