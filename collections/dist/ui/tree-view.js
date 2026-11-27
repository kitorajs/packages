"use client";
import { stemOf } from "../core/file-tree.js";
import { TREE_DRAG_ATTR, treeRootOf } from "../react/tree-drag.js";
import { useTreeView } from "../react/tree-view.js";
import { cn, mutedClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { CheckBox, ChevronRightIcon, ItemContent, SpinnerIcon } from "./parts.js";
import { ContextMenu } from "./menu.js";
import { createContext, useContext, useImperativeHandle, useMemo, useRef } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { A11Y_POLICY_ATTR, DndProvider, useDnd, useDndSelector, useSortable, useVirtualPin } from "@kitora/dnd";
import { interpolate } from "@kitora/i18n/core";
//#region src/ui/tree-view.tsx
/** Indent per level in px. */
const INDENT = 16;
/** Start padding of a level-1 row, and the extra indent of a status row (past the chevron) in px. */
const ROW_START = 8;
const STATUS_EXTRA = 20;
/** A dragged row's copy in the drag preview gets a card fill, a shadow and full opacity (rows have no fill of their own). */
const DRAG_ROW_CLASS = "[[data-dnd-preview]_&]:bg-card [[data-dnd-preview]_&]:opacity-100 [[data-dnd-preview]_&]:shadow-md [[data-dnd-preview]_&]:ring-1 [[data-dnd-preview]_&]:ring-border";
const TreeContext = /* @__PURE__ */ createContext(null);
const TreeItemContext = /* @__PURE__ */ createContext(null);
function useTreeContext(part) {
	const ctx = useContext(TreeContext);
	if (!ctx) throw new Error(`<TreeView.${part}> must be rendered inside <TreeView.Root>.`);
	return ctx;
}
function useItemContext(part) {
	const ctx = useContext(TreeItemContext);
	if (!ctx) throw new Error(`<TreeView.${part}> must be rendered inside <TreeView.Item>.`);
	return ctx;
}
/** Finds the typed row for a part's base-typed row by its roving index (the same object the hook built). */
function asTyped(row, rows) {
	const typed = rows[row.index];
	if (!typed || typed.key !== row.key) throw new Error(`TreeView: row "${row.key}" is not one of this tree's rows.`);
	return typed;
}
/** The drag's labels from the `collections` catalog. */
function dragLabelsOf(msg) {
	return {
		moveUp: msg.moveUp,
		moveDown: msg.moveDown,
		moveToTop: msg.moveToTop,
		moveOutOf: (parent) => interpolate(msg.moveOutOf, { label: parent }),
		moveInto: (folder) => interpolate(msg.moveInto, { label: folder }),
		placement: (parent, index, total) => interpolate(parent === null ? msg.placedAtTop : msg.placedInto, {
			label: parent ?? "",
			index: String(index),
			total: String(total)
		}),
		items: (item, count) => count > 1 ? interpolate(msg.dragItems, {
			label: item,
			more: String(count - 1)
		}) : item,
		moved: (items, placement) => interpolate(msg.movedTo, {
			items,
			placement
		}),
		over: (items, placement) => interpolate(msg.overAt, {
			items,
			placement
		})
	};
}
/** The rename's labels from the `collections` catalog. */
function renameLabelsOf(msg) {
	return {
		rename: (label) => interpolate(msg.renameItem, { label }),
		nameRequired: msg.nameRequired,
		renameFailed: msg.renameFailed
	};
}
/** The scrolling `role="tree"` element; owns the state and hands it to the parts. */
function TreeViewRoot({ height, rowHeight = 28, className, classNames = {}, style, menuItems, dndProviderProps, apiRef, children, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...options }) {
	const msg = useCollectionsMessages();
	const dragLabels = useMemo(() => dragLabelsOf(msg), [msg]);
	const renameLabels = useMemo(() => renameLabelsOf(msg), [msg]);
	const api = useTreeView({
		...options,
		rowHeight,
		dragLabels,
		renameLabels
	});
	const renamable = options.renamable !== void 0 && options.renamable !== false;
	const latestApi = useRef(api);
	latestApi.current = api;
	useImperativeHandle(apiRef, () => ({
		startRename: (id) => latestApi.current.startRename(id),
		focusItem: (id) => latestApi.current.focusItem(id)
	}), []);
	const draw = (line, pinned, extra) => {
		const ctx = {
			empty: api.empty,
			filter: api.filter,
			classNames,
			itemProps: (row) => api.itemProps(asTyped(row, api.rows)),
			itemState: (row) => api.itemState(asTyped(row, api.rows)),
			toggle: (row) => api.toggle(asTyped(row, api.rows)),
			retry: (statusKey) => {
				const status = api.visibleRows.find((d) => d.kind === "status" && d.key === statusKey);
				if (status?.kind === "status") api.retry(status.item);
			},
			drag: api.drag,
			line,
			pinned,
			renameInputProps: api.renameInputProps,
			renameErrorId: api.renameErrorId,
			renameError: api.rename?.error ?? null
		};
		const rows = extra.length > 0 ? [...api.visibleRows, ...extra] : api.visibleRows;
		return /* @__PURE__ */ jsx("div", {
			...api.rootProps,
			"aria-label": ariaLabel,
			"aria-labelledby": ariaLabelledBy,
			"data-empty": api.empty ? "" : void 0,
			...api.drag ? {
				[A11Y_POLICY_ATTR]: "menu",
				[TREE_DRAG_ATTR]: api.drag.container
			} : {},
			className: cn("overflow-auto overscroll-contain text-[13px] outline-none", api.drag && api.virtual && "relative", classNames.root, className),
			style: height === void 0 ? style : {
				maxHeight: height,
				...style
			},
			children: /* @__PURE__ */ jsxs(TreeContext.Provider, {
				value: ctx,
				children: [
					api.virtual ? /* @__PURE__ */ jsx("div", {
						"aria-hidden": "true",
						style: { height: api.range.before }
					}) : null,
					typeof children === "function" ? children({
						rows,
						filter: api.filter
					}) : children,
					api.virtual ? /* @__PURE__ */ jsx("div", {
						"aria-hidden": "true",
						style: { height: api.range.after }
					}) : null
				]
			})
		});
	};
	if (!api.drag && !menuItems && !renamable) return draw(null, NO_PINS, []);
	if (!api.drag) return /* @__PURE__ */ jsx(TreeMenu, {
		api,
		menuItems,
		dnd: null,
		children: draw(null, NO_PINS, [])
	});
	const provider = api.drag.provider;
	return /* @__PURE__ */ jsx(DndProvider, {
		...provider,
		...dndProviderProps,
		plugins: [...dndProviderProps?.plugins ?? [], ...provider.plugins],
		a11y: dndProviderProps?.a11y === false ? false : {
			...provider.a11y,
			...dndProviderProps?.a11y
		},
		onDragEnd: (event) => {
			provider.onDragEnd(event);
			dndProviderProps?.onDragEnd?.(event);
		},
		children: /* @__PURE__ */ jsx(TreeDragShell, {
			api,
			rowHeight,
			menuItems,
			draw
		})
	});
}
const NO_PINS = /* @__PURE__ */ new Map();
/** The drop line key of one drag state (a string, so the selector re-renders only when the line moves). */
function lineKey(state, rows, project) {
	const { source, over, pointer, origin } = state;
	if (state.phase !== "dragging" || !source || !over || !pointer || !origin) return null;
	const p = project({
		source,
		over,
		pointer,
		origin
	});
	if (!p) return null;
	const anchor = p.after >= 0 ? rows[p.after] : rows[0];
	return anchor ? `${anchor.item.id}\u0000${p.after >= 0 ? "bottom" : "top"}\u0000${p.depth}` : null;
}
/** Inside the provider: the drop line and the row menu, with the virtual window's pins when the tree is virtual. */
function TreeDragShell({ api, rowHeight, menuItems, draw }) {
	const drag = api.drag;
	const dnd = useDnd();
	const rows = api.rows;
	const key = useDndSelector(dnd, (s) => drag ? lineKey(s, rows, drag.project) : null);
	const [rowId, edge, depth] = key ? key.split("\0") : [];
	const line = rowId === void 0 ? null : {
		rowId,
		edge: edge === "top" ? "top" : "bottom",
		depth: Number(depth)
	};
	return /* @__PURE__ */ jsx(TreeMenu, {
		api,
		menuItems,
		dnd,
		children: api.virtual && drag ? /* @__PURE__ */ jsx(VirtualPins, {
			api,
			container: drag.container,
			rowHeight,
			render: (pinned, extra) => draw(line, pinned, extra)
		}) : draw(line, NO_PINS, [])
	});
}
/**
* A virtual tree's window registered with the engine (the dnd kit's `useVirtualPin`): the engine reaches rows by index,
* mounted or not, and the rows it pins (a held row the window scrolled away from) stay mounted, drawn at their offset.
*/
function VirtualPins({ api, container, rowHeight, render }) {
	const rows = api.rows;
	const all = api.allRows;
	const offsetOf = (index) => {
		const row = rows[index];
		const at = row ? all.findIndex((d) => d.kind === "item" && d.row === row) : -1;
		return (at < 0 ? index : at) * rowHeight;
	};
	const scroller = () => treeRootOf(container);
	const pinnedIndexes = useVirtualPin({
		container,
		count: () => rows.length,
		idAt: (index) => rows[index]?.item.id,
		indexOf: (id) => rows.findIndex((r) => r.item.id === id),
		rectAt: (index) => {
			const el = scroller();
			if (!el) return null;
			const box = el.getBoundingClientRect();
			return {
				left: box.left,
				top: box.top - el.scrollTop + offsetOf(index),
				width: box.width,
				height: rowHeight
			};
		},
		reveal: (index) => {
			const el = scroller();
			if (!el) return;
			const top = offsetOf(index);
			if (top < el.scrollTop) el.scrollTop = top;
			else if (top + rowHeight > el.scrollTop + el.clientHeight) el.scrollTop = top + rowHeight - el.clientHeight;
		}
	});
	const shown = new Set(api.visibleRows.map((d) => d.key));
	const pinned = /* @__PURE__ */ new Map();
	const extra = [];
	for (const index of pinnedIndexes) {
		const row = rows[index];
		if (!row || shown.has(row.key)) continue;
		pinned.set(row.key, offsetOf(index));
		extra.push({
			kind: "item",
			key: row.key,
			row
		});
	}
	return /* @__PURE__ */ jsx(Fragment$1, { children: render(pinned.size > 0 ? pinned : NO_PINS, extra) });
}
/** The rows' context menu: "Move to…" while dragging is on, then the host's own entries. */
function TreeMenu({ api, menuItems, dnd, children }) {
	const msg = useCollectionsMessages();
	const itemsFor = (target) => {
		const index = target.closest("[role=treeitem]")?.getAttribute("data-index");
		const row = index === void 0 || index === null ? void 0 : api.rows[Number(index)];
		if (!row) return [{
			id: "none",
			label: msg.noActions,
			disabled: true
		}];
		const out = [];
		if (api.canRename(row.item.id)) out.push({
			id: "rename",
			label: msg.rename,
			hint: "F2",
			onSelect: () => api.startRename(row.item.id)
		});
		const drag = api.drag;
		if (drag && dnd) {
			const choices = drag.moveChoices(row.item.id);
			out.push({
				id: "move",
				label: msg.moveTo,
				disabled: choices.length === 0,
				children: choices.map((choice) => ({
					id: `move:${choice.key}`,
					label: choice.label,
					onSelect: () => void drag.runMove(dnd, row.item.id, choice)
				}))
			});
		}
		if (menuItems) out.push(...menuItems(row.item));
		return out.length > 0 ? out : [{
			id: "none",
			label: msg.noActions,
			disabled: true
		}];
	};
	return /* @__PURE__ */ jsx(ContextMenu, {
		items: [],
		itemsFor,
		children
	});
}
/** The row classes: the design-language `list` slot (corner, hover; selected fill, text and the colours its parts read). */
function rowClass(state) {
	return cn("group relative flex h-7 cursor-default items-center gap-1.5 rounded-[var(--dk-list-radius,5px)] pe-2 outline-none select-none hover:bg-[color:var(--dk-list-hover,color-mix(in_oklab,var(--accent)_60%,transparent))] focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset aria-disabled:opacity-45", state.selected && "bg-[color:var(--dk-list-sel-bg,color-mix(in_oklab,var(--primary)_10%,transparent))] text-[color:var(--dk-list-sel-fg,var(--foreground))] [--row-mark:var(--dk-list-sel-mark,var(--primary))] [--row-muted:var(--dk-list-sel-muted,var(--muted-foreground))] hover:bg-[color:var(--dk-list-sel-hover,color-mix(in_oklab,var(--primary)_15%,transparent))]");
}
/** One `treeitem` row, indented by its level, with the roving, selection and `data-*` attributes. */
function TreeViewItem(props) {
	const ctx = useTreeContext("Item");
	return ctx.drag ? /* @__PURE__ */ jsx(DraggableTreeItem, {
		...props,
		ctx,
		drag: ctx.drag
	}) : /* @__PURE__ */ jsx(PlainTreeItem, {
		...props,
		ctx
	});
}
function PlainTreeItem({ row, className, children, ctx }) {
	const state = ctx.itemState(row);
	return /* @__PURE__ */ jsx("div", {
		...ctx.itemProps(row),
		className: cn(rowClass(state), ctx.classNames.item, className),
		style: { paddingInlineStart: ROW_START + (row.level - 1) * INDENT },
		children: /* @__PURE__ */ jsx(TreeItemContext.Provider, {
			value: {
				id: row.item.id,
				state,
				toggle: () => ctx.toggle(row)
			},
			children: typeof children === "function" ? children(state) : children
		})
	});
}
/** A row while dragging is on: a sortable row of the tree's container, with the drop line when the drop lands next to it. */
function DraggableTreeItem({ row, className, children, ctx, drag }) {
	const state = ctx.itemState(row);
	const { ref, isDragging } = useSortable(drag.rowSpec(row.item.id, row.index));
	const line = ctx.line?.rowId === row.item.id ? ctx.line : null;
	const top = ctx.pinned.get(row.key);
	return /* @__PURE__ */ jsxs("div", {
		ref,
		...ctx.itemProps(row),
		"data-tree-id": row.item.id,
		"data-dragging": isDragging ? "" : void 0,
		className: cn(rowClass(state), DRAG_ROW_CLASS, isDragging && "opacity-50", top !== void 0 && "absolute inset-x-0", ctx.classNames.item, className),
		style: {
			paddingInlineStart: ROW_START + (row.level - 1) * INDENT,
			...top !== void 0 ? { top } : {}
		},
		children: [/* @__PURE__ */ jsx(TreeItemContext.Provider, {
			value: {
				id: row.item.id,
				state,
				toggle: () => ctx.toggle(row)
			},
			children: typeof children === "function" ? children(state) : children
		}), line ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			"data-tree-line": line.depth,
			className: cn("pointer-events-none absolute end-1 h-0.5 rounded-full bg-primary forced-color-adjust-none forced-colors:bg-[Highlight]", line.edge === "top" ? "-top-px" : "-bottom-px"),
			style: { insetInlineStart: ROW_START + line.depth * INDENT + STATUS_EXTRA }
		}) : null]
	});
}
/** The expand chevron of the enclosing item (an empty spacer on a leaf, so labels line up). */
function TreeViewToggle({ className }) {
	const ctx = useTreeContext("Toggle");
	const { state, toggle } = useItemContext("Toggle");
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: cn("grid size-4 shrink-0 place-items-center rounded-sm text-muted-foreground", state.branch && "hover:bg-foreground/10 hover:text-foreground", ctx.classNames.toggle, className),
		onClick: (event) => {
			if (!state.branch) return;
			event.stopPropagation();
			toggle();
		},
		children: state.branch ? /* @__PURE__ */ jsx(ChevronRightIcon, { className: cn("size-3 transition-transform rtl:-scale-x-100", state.expanded && "rotate-90") }) : null
	});
}
/** The tri-state checkbox of the enclosing item (renders nothing unless `checkboxes` is on). */
function TreeViewCheck({ className }) {
	const ctx = useTreeContext("Check");
	const { state } = useItemContext("Check");
	if (!state.checkboxes) return null;
	return /* @__PURE__ */ jsx("span", {
		className: cn("contents", ctx.classNames.check, className),
		children: /* @__PURE__ */ jsx(CheckBox, { state: state.check })
	});
}
/** The inline rename input of the enclosing row: renders only while that row is being renamed, in place of its label. */
function TreeViewRename({ className, select = "all" }) {
	const ctx = useTreeContext("Rename");
	const { id } = useItemContext("Rename");
	const props = ctx.renameInputProps(id);
	if (!props) return null;
	return /* @__PURE__ */ jsx(RenameInput, {
		props,
		select,
		error: ctx.renameError,
		errorId: ctx.renameErrorId,
		className
	}, id);
}
function RenameInput({ props, select, error, errorId, className }) {
	const opened = useRef(false);
	return /* @__PURE__ */ jsxs("span", {
		className: "relative min-w-0 flex-1",
		children: [/* @__PURE__ */ jsx("input", {
			...props,
			type: "text",
			spellCheck: false,
			"data-tree-rename": "",
			ref: (el) => {
				if (!el || opened.current) return;
				opened.current = true;
				el.focus();
				el.setSelectionRange(0, select === "stem" ? stemOf(el.value).length : el.value.length);
			},
			className: cn("h-6 w-full min-w-0 rounded-[4px] border border-input bg-background ps-1.5 pe-1.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:border-destructive read-only:opacity-70", className)
		}), error ? /* @__PURE__ */ jsx("span", {
			id: errorId,
			className: "absolute start-0 top-full z-10 mt-1 w-max max-w-64 rounded-md border border-destructive/40 bg-popover px-2 py-1 text-[11px] text-destructive shadow-md",
			children: error
		}) : null]
	});
}
/** A loading / error row under a branch whose children are being fetched; not a treeitem, so roving skips it. */
function TreeViewStatus({ row, className }) {
	const ctx = useTreeContext("Status");
	const msg = useCollectionsMessages();
	return /* @__PURE__ */ jsx("div", {
		role: "none",
		"data-status": row.status,
		className: cn("flex h-7 items-center gap-2 text-[12px]", row.status === "error" ? "text-destructive" : mutedClass, ctx.classNames.status, className),
		style: { paddingInlineStart: ROW_START + (row.level - 1) * INDENT + STATUS_EXTRA },
		children: row.status === "loading" ? /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx(SpinnerIcon, {}),
			" ",
			msg.loading
		] }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [msg.couldNotLoad, /* @__PURE__ */ jsx("button", {
			type: "button",
			tabIndex: -1,
			className: "font-medium text-foreground underline-offset-2 hover:underline",
			onClick: () => ctx.retry(row.key),
			children: msg.retry
		})] })
	});
}
/** Shown only when the tree has no rows (default text: "No matches" while filtering, else "Empty"). */
function TreeViewEmpty({ className, children }) {
	const ctx = useTreeContext("Empty");
	const msg = useCollectionsMessages();
	if (!ctx.empty) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-7 items-center px-2 text-[12px]", mutedClass, ctx.classNames.empty, className),
		children: children ?? (ctx.filter ? msg.noMatches : msg.empty)
	});
}
/** The convenience preset: Root + Empty + Item (Toggle + Check + `ItemContent`) + Status, nothing else. */
function TreeViewPreset({ renderItem, ...root }) {
	return /* @__PURE__ */ jsx(TreeViewRoot, {
		...root,
		children: ({ rows, filter }) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(TreeViewEmpty, {}), rows.map((d) => d.kind === "status" ? /* @__PURE__ */ jsx(TreeViewStatus, { row: d }, d.key) : /* @__PURE__ */ jsx(TreeViewItem, {
			row: d.row,
			children: (state) => /* @__PURE__ */ jsxs(Fragment$1, { children: [
				/* @__PURE__ */ jsx(TreeViewToggle, {}),
				/* @__PURE__ */ jsx(TreeViewCheck, {}),
				state.renaming ? /* @__PURE__ */ jsxs(Fragment$1, { children: [d.row.item.icon ? /* @__PURE__ */ jsx("span", {
					className: cn("grid size-4 shrink-0 place-items-center [&_svg]:size-3.5", mutedClass),
					children: d.row.item.icon
				}) : null, /* @__PURE__ */ jsx(TreeViewRename, {})] }) : renderItem ? renderItem(d.row.item, {
					selected: state.selected,
					disabled: state.disabled,
					query: filter
				}) : /* @__PURE__ */ jsx(ItemContent, {
					item: d.row.item,
					query: filter
				})
			] })
		}, d.key))] })
	});
}
/** `<TreeView …/>` is the preset; `TreeView.Root` / `.Item` / `.Toggle` / `.Check` / `.Rename` / `.Status` / `.Empty` are the parts it is built from. */
const TreeView = /* @__PURE__ */ Object.assign(TreeViewPreset, {
	Root: TreeViewRoot,
	Item: TreeViewItem,
	Toggle: TreeViewToggle,
	Check: TreeViewCheck,
	Rename: TreeViewRename,
	Status: TreeViewStatus,
	Empty: TreeViewEmpty
});
//#endregion
export { TreeView, TreeViewCheck, TreeViewEmpty, TreeViewItem, TreeViewRename, TreeViewRoot, TreeViewStatus, TreeViewToggle };
