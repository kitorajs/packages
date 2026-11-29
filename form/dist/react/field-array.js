"use client";
import { setIn } from "../core/path.js";
import { ROW_ACTIONS } from "../core/model/types.js";
import { arrayLimitMessage, textOf } from "../core/model/runtime.js";
import { clean } from "../core/model/builders.js";
import { INTENT_KEY, intentValue } from "../core/form-state.js";
import { ArrayContext, CellLabelContext, FormDomContext, ModelOnlyContext, ModelParentContext, ModelScopeContext, RowContext, ScopeContext, scopePaths, useFormStore, useResolvedName } from "./context.js";
import { useMessages } from "./messages.js";
import { PRESENCE_ATTR, PRESENCE_STATES, waitForExit } from "./presence.js";
import { ProgressiveFormContext } from "./server-state.js";
import { useIsoLayoutEffect, useModelNode } from "./hooks.js";
import { ScopeProvider } from "./scope.js";
import { ReorderHandle, ReorderProvider } from "./reorder.js";
import { VISUALLY_HIDDEN } from "./visually-hidden.js";
import { Children, createContext, isValidElement, useCallback, useContext, useId, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { createPortal } from "react-dom";
//#region src/react/field-array.tsx
/** Repeater layouts. `stack`: each row a labelled group · `table`: header row + labelled cells · `cards`: titled groups. */
const ARRAY_LAYOUTS = [
	"stack",
	"table",
	"cards"
];
/** Controls focusable after a row is removed (H16); the first match in the next row gets focus. */
const FOCUSABLE = "input:not([disabled]),select:not([disabled]),textarea:not([disabled]),button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])";
/** The first element under `root` whose attribute `attr` equals `value` (no selector escaping needed). */
function byAttr(root, attr, value) {
	if (!root) return null;
	for (const el of Array.from(root.querySelectorAll(`[${attr}]`))) if (el.getAttribute(attr) === value) return el;
	return null;
}
/** Marks the lingering element of a removed row while it animates out. */
const EXITING_ROW_ATTR = "data-exiting-row";
const ArrayUiContext = /* @__PURE__ */ createContext(null);
const rowFactories = /* @__PURE__ */ new WeakMap();
/** A row built from the template's field defaults (when `newRow` is omitted). `{}` when no child declares one. */
function rowFromTemplate(children) {
	let row = {};
	for (const n of children) {
		if (n.kind !== "field" || !n.name.startsWith(".") || n.name.startsWith("..")) continue;
		if (n.default === void 0) continue;
		row = setIn(row, n.name.slice(1), n.default);
	}
	return row;
}
/** The value Add/insertBelow appends at `path`: the mounted factory, else the model's `newRow`, else the template defaults. */
function newRowFor(store, path) {
	const factory = rowFactories.get(store)?.get(path);
	if (factory) return factory();
	const node = store.nodeAt(path)?.node;
	if (node?.kind !== "array") return {};
	return node.newRow !== void 0 ? structuredClone(node.newRow) : rowFromTemplate(node.children);
}
/** Whether `child` is `<FieldArray.RowActions>` or a component marked {@link RowActionsSlot}. */
function isRowActionsElement(child) {
	if (!isValidElement(child)) return false;
	const t = child.type;
	return t === RowActions || typeof t === "function" && "rowActionsSlot" in t && t.rowActionsSlot === true;
}
/** The row-template children's `<FieldArray.RowActions>` flags, in canonical order (recorded on the model node). */
function scanRowActions(children) {
	const found = /* @__PURE__ */ new Set();
	Children.forEach(children, (child) => {
		if (!isRowActionsElement(child)) return;
		for (const a of ROW_ACTIONS) if (child.props[a]) found.add(a);
	});
	return found.size ? ROW_ACTIONS.filter((a) => found.has(a)) : void 0;
}
/** Column header text of a template child: its string/ReactNode `label`, the catalog's `fieldArray.actionsColumn` for RowActions. */
function columnLabel(child, actionsText) {
	if (isRowActionsElement(child)) return actionsText;
	if (!isValidElement(child)) return null;
	return child.props.label ?? null;
}
/** Renders `children` in a row's scope and row frame. The row's MODEL scope is pushed once by its FieldArray. */
function RowScope({ path, frame, children }) {
	return /* @__PURE__ */ jsx(ScopeProvider, {
		path,
		children: /* @__PURE__ */ jsx(RowContext.Provider, {
			value: frame,
			children
		})
	});
}
/**
* L2 — keep a removed row's element on screen while it animates out (see
* `FieldArrayProps.exit`). After every commit: rows of THIS array (not nested
* ones) are recorded by `data-row-id`; a recorded row that React removed is put
* back where it was, inert and attribute-stripped, until `waitForExit` resolves.
* A row that comes back (undo, re-add) drops its lingering copy at once.
*/
function useRowExit(containerRef, exit) {
	const spots = useRef(/* @__PURE__ */ new Map());
	const opts = useRef({});
	opts.current = typeof exit === "object" ? exit : {};
	const enabled = exit !== void 0 && exit !== false;
	useIsoLayoutEffect(() => {
		const root = containerRef.current;
		if (!enabled || !root) return;
		const own = (el) => el instanceof HTMLElement && el.closest("[data-array]") === root;
		const rows = Array.from(root.querySelectorAll("[data-row-id]")).filter(own);
		const live = rows.filter((el) => !el.hasAttribute(EXITING_ROW_ATTR));
		const liveIds = new Set(live.map((el) => el.dataset.rowId ?? ""));
		for (const el of rows) if (el.hasAttribute("data-exiting-row") && liveIds.has(el.dataset.rowId ?? "")) el.remove();
		for (const [id, spot] of spots.current) {
			if (liveIds.has(id) || spot.el.isConnected) continue;
			const { el, parent, next } = spot;
			el.setAttribute(EXITING_ROW_ATTR, "");
			el.setAttribute(PRESENCE_ATTR, PRESENCE_STATES.exiting);
			el.setAttribute("aria-hidden", "true");
			el.inert = true;
			for (const n of [el, ...Array.from(el.querySelectorAll("[name], [id]"))]) {
				n.removeAttribute("name");
				n.removeAttribute("id");
			}
			const before = next === null ? null : live.find((r) => r.dataset.rowId === next) ?? null;
			if (before && before.parentElement === parent) parent.insertBefore(el, before);
			else if (parent.isConnected) parent.appendChild(el);
			else continue;
			waitForExit(el, opts.current.timeoutMs ?? 1e3).then(() => {
				el.remove();
				opts.current.onExitComplete?.();
			});
		}
		spots.current = new Map(live.flatMap((el, i) => el.parentElement ? [[el.dataset.rowId ?? "", {
			el,
			parent: el.parentElement,
			next: live[i + 1]?.dataset.rowId ?? null
		}]] : []));
	});
}
const subscribeNever = () => () => {};
const onClient = () => true;
const onServer = () => false;
/**
* A container that is never attached to the document: phantom rows render into it (model only). The server has no
* document and renders no phantom row, so the hydration pass must not render one either (a portal the server never sent
* is a hydration mismatch, and React would rebuild the whole tree on the client): the container is handed out from the
* render after hydration on, and at once in a tree that is not hydrating.
*/
function useDetachedContainer() {
	const [el] = useState(() => typeof document === "undefined" ? null : document.createElement("div"));
	return useSyncExternalStore(subscribeNever, onClient, onServer) ? el : null;
}
/** Evaluate a row title expression in the row's scope; re-renders with the row. */
function RowTitle({ expr }) {
	const store = useFormStore();
	const frame = useContext(ScopeContext);
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const getSnapshot = useCallback(() => {
		const v = store.evaluate(expr, { scopes: scopePaths(frame) });
		return v === null || v === void 0 ? "" : String(v);
	}, [
		store,
		expr,
		frame
	]);
	return /* @__PURE__ */ jsx(Fragment, { children: useSyncExternalStore(subscribe, getSnapshot, getSnapshot) });
}
function FieldArrayBase({ name, children, min, max, newRow, label, rowLabel: rowLabelProp, layout, rowTitle, addLabel, emptyText, minMessage, maxMessage, rules, props, errorClassName, className, rowClassName, reorder = false, drag, handle, removeGuard, exit }) {
	const store = useFormStore();
	const path = useResolvedName(name);
	const guardRef = useRef(removeGuard);
	guardRef.current = removeGuard;
	const guarded = removeGuard !== void 0;
	useIsoLayoutEffect(() => {
		if (!guarded) return;
		return store.guardRemove(path, (req) => guardRef.current?.(req) ?? { allow: true });
	}, [
		store,
		path,
		guarded
	]);
	const rowActions = useMemo(() => typeof children === "function" ? void 0 : scanRowActions(children), [children]);
	const nodeProps = layout === void 0 ? props : {
		...props,
		layout
	};
	const id = useModelNode(clean({
		kind: "array",
		name,
		label,
		newRow: typeof newRow === "function" ? void 0 : newRow,
		min,
		max,
		props: nodeProps,
		rowActions,
		addLabel,
		emptyText,
		rowTitle,
		minMessage,
		maxMessage,
		rules,
		children: []
	}));
	const outerChain = useContext(ModelScopeContext);
	const modelChain = useMemo(() => [...outerChain, {
		path,
		row: true
	}], [outerChain, path]);
	const subscribe = useCallback((cb) => store.subscribe(path, cb), [store, path]);
	const getSnapshot = useCallback(() => store.getState(path), [store, path]);
	const record = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	const errorId = useId();
	const arr = store.array(path);
	const rows = arr.rows();
	useIsoLayoutEffect(() => {
		if (typeof newRow !== "function") return;
		let byPath = rowFactories.get(store);
		if (!byPath) {
			byPath = /* @__PURE__ */ new Map();
			rowFactories.set(store, byPath);
		}
		byPath.set(path, newRow);
		return () => {
			byPath.delete(path);
		};
	}, [
		store,
		path,
		newRow
	]);
	const dom = useContext(FormDomContext);
	const containerRef = useRef(null);
	useRowExit(containerRef, exit);
	const pendingFocus = useRef(null);
	useIsoLayoutEffect(() => {
		const pending = pendingFocus.current;
		if (!pending) return;
		pendingFocus.current = null;
		const root = containerRef.current;
		(pending.rowId === null ? byAttr(dom?.formRef.current ?? document, "data-array-add", path) : byAttr(root, "data-row-id", pending.rowId)?.querySelector(FOCUSABLE) ?? null)?.focus();
	});
	const msg = useMessages();
	const rowLabel = rowLabelProp ?? label ?? msg.t("fieldArray.row");
	const makeRow = useCallback(() => newRowFor(store, path), [store, path]);
	const ui = useMemo(() => ({
		path,
		rowLabel,
		count: rows.length,
		min,
		max,
		minMessage: arrayLimitMessage({
			min,
			minMessage
		}, "min", msg),
		maxMessage: arrayLimitMessage({
			max,
			maxMessage
		}, "max", msg),
		api: arr,
		makeRow,
		focusAfterRemove: (rowId) => {
			pendingFocus.current = { rowId };
		},
		cancelFocusAfterRemove: () => {
			pendingFocus.current = null;
		}
	}), [
		path,
		rowLabel,
		rows.length,
		min,
		max,
		minMessage,
		maxMessage,
		arr,
		makeRow,
		msg
	]);
	const phantomHost = useDetachedContainer();
	const tableIds = useId();
	const rowPath = (index) => `${path}.${index}`;
	const groupLabel = (index) => msg.t("fieldArray.rowGroup", {
		row: rowLabel,
		n: index + 1,
		count: rows.length
	});
	const rowTitleText = (index) => msg.t("fieldArray.rowTitle", {
		row: rowLabel,
		n: index + 1
	});
	let body;
	if (typeof children === "function") body = children({
		rows: rows.map((r) => ({
			...r,
			scope: (inner) => /* @__PURE__ */ jsx(RowScope, {
				path: rowPath(r.index),
				frame: {
					id: r.id,
					index: r.index
				},
				children: inner
			}, r.id)
		})),
		append: arr.append,
		insert: arr.insert,
		remove: arr.remove,
		move: arr.move,
		swap: arr.swap,
		replace: arr.replace,
		update: arr.update,
		updateAll: arr.updateAll
	});
	else {
		const cells = Children.toArray(children);
		const isTable = layout === "table";
		const colId = (i) => `${tableIds}-col-${i}`;
		const rowLabelId = (rowId) => `${tableIds}-row-${rowId}`;
		const renderRow = (rowId, index, phantom) => {
			const frame = {
				id: rowId,
				index
			};
			if (isTable) return /* @__PURE__ */ jsx(RowScope, {
				path: rowPath(index),
				frame,
				children: /* @__PURE__ */ jsxs("div", {
					role: "row",
					"aria-label": phantom ? void 0 : groupLabel(index),
					"data-row-id": rowId,
					className: rowClassName,
					children: [
						/* @__PURE__ */ jsx("span", {
							id: rowLabelId(rowId),
							hidden: true,
							children: rowTitleText(index)
						}),
						reorder ? /* @__PURE__ */ jsx("div", {
							role: "cell",
							"data-reorder-cell": "",
							children: phantom ? null : handle ?? /* @__PURE__ */ jsx(ReorderHandle, {})
						}) : null,
						cells.map((cell, i) => /* @__PURE__ */ jsx("div", {
							role: "cell",
							children: /* @__PURE__ */ jsx(CellLabelContext.Provider, {
								value: columnLabel(cell, msg.t("fieldArray.actionsColumn")) === null ? rowLabelId(rowId) : `${colId(i)} ${rowLabelId(rowId)}`,
								children: cell
							})
						}, i))
					]
				})
			}, rowId);
			return /* @__PURE__ */ jsx(RowScope, {
				path: rowPath(index),
				frame,
				children: /* @__PURE__ */ jsxs("div", {
					role: "group",
					"aria-label": groupLabel(index),
					"data-row-id": rowId,
					className: rowClassName,
					children: [
						reorder && !phantom ? handle ?? /* @__PURE__ */ jsx(ReorderHandle, {}) : null,
						layout === "cards" ? /* @__PURE__ */ jsx("p", {
							"data-row-title": "",
							children: rowTitle !== void 0 ? /* @__PURE__ */ jsx(RowTitle, { expr: rowTitle }) : rowTitleText(index)
						}) : null,
						children
					]
				})
			}, rowId);
		};
		const rendered = rows.map((r) => renderRow(r.id, r.index, false));
		const phantom = rows.length === 0 && phantomHost ? createPortal(/* @__PURE__ */ jsx(ModelOnlyContext.Provider, {
			value: true,
			children: renderRow("phantom", 0, true)
		}), phantomHost) : null;
		body = isTable ? /* @__PURE__ */ jsxs("div", {
			role: "table",
			"aria-label": label,
			"aria-rowcount": rows.length + 1,
			children: [
				/* @__PURE__ */ jsxs("div", {
					role: "row",
					children: [reorder ? /* @__PURE__ */ jsx("div", {
						role: "columnheader",
						children: /* @__PURE__ */ jsx("span", {
							style: VISUALLY_HIDDEN,
							children: msg.t("fieldArray.orderColumn")
						})
					}) : null, cells.map((cell, i) => {
						const text = columnLabel(cell, msg.t("fieldArray.actionsColumn"));
						return /* @__PURE__ */ jsx("div", {
							role: "columnheader",
							id: text === null ? void 0 : colId(i),
							children: text
						}, i);
					})]
				}),
				rendered,
				phantom
			]
		}) : /* @__PURE__ */ jsxs(Fragment, { children: [rendered, phantom] });
	}
	return /* @__PURE__ */ jsx(ModelParentContext.Provider, {
		value: id,
		children: /* @__PURE__ */ jsx(ModelScopeContext.Provider, {
			value: modelChain,
			children: /* @__PURE__ */ jsx(ArrayContext.Provider, {
				value: path,
				children: /* @__PURE__ */ jsxs(ArrayUiContext.Provider, {
					value: ui,
					children: [/* @__PURE__ */ jsx("div", {
						ref: containerRef,
						className,
						"data-array": path,
						"data-layout": layout ?? "stack",
						"aria-describedby": record.error ? errorId : void 0,
						children: reorder ? /* @__PURE__ */ jsx(ReorderProvider, {
							path,
							rowLabel,
							api: arr,
							drag,
							containerRef,
							children: body
						}) : body
					}), record.error ? /* @__PURE__ */ jsx("p", {
						id: errorId,
						role: "alert",
						"data-array-error": path,
						className: errorClassName,
						children: record.error
					}) : null]
				})
			})
		})
	});
}
/**
* Button props for an array control. Inside a `<Form action>` (progressive
* mode) it is a submit button carrying `$intent`, so Add/Remove still work
* through a server round trip without JavaScript; with JavaScript its click
* handler acts locally and cancels the submit. Elsewhere a plain button.
*/
function intentProps(progressive, intent) {
	return progressive && intent !== void 0 ? {
		type: "submit",
		name: INTENT_KEY,
		value: intent
	} : { type: "button" };
}
/** A row control that stays focusable when unavailable (`aria-disabled` + a described reason) instead of `disabled`. */
function ActionButton({ label, reason, onClick, intent, className, children }) {
	const reasonId = useId();
	const blocked = reason !== void 0;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("button", {
		...intentProps(useContext(ProgressiveFormContext), intent),
		"aria-label": label,
		"aria-disabled": blocked || void 0,
		"aria-describedby": blocked ? reasonId : void 0,
		title: reason ?? label,
		className,
		onClick: (e) => {
			e.preventDefault();
			if (!blocked) onClick();
		},
		children
	}), blocked ? /* @__PURE__ */ jsx("span", {
		id: reasonId,
		hidden: true,
		children: reason
	}) : null] });
}
/**
* Per-row controls. Contextual labels ("Move line item 2 up"),
* bounds from the array's `min`/`max` with an `aria-disabled` reason, focus
* after remove handled by the array. Must render inside a FieldArray row.
*/
function RowActions({ move, remove, duplicate, insertBelow, className, buttonClassName, text, confirmRemove }) {
	const ui = useContext(ArrayUiContext);
	const row = useContext(RowContext);
	const store = useFormStore();
	if (!ui || !row) throw new Error("form-react: <FieldArray.RowActions> must render inside a <FieldArray> row.");
	const msg = useMessages();
	const rowLower = ui.rowLabel.toLocaleLowerCase(msg.locale);
	const name = msg.t("fieldArray.rowInSentence", {
		row: ui.rowLabel,
		rowLower,
		n: row.index + 1
	});
	const atMin = ui.min !== void 0 && ui.count <= ui.min;
	const atMax = ui.max !== void 0 && ui.count >= ui.max;
	const rowId = row.id;
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": msg.t("fieldArray.actionsFor", { name }),
		className,
		"data-row-actions": "",
		children: [
			move ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ActionButton, {
				label: msg.t("fieldArray.moveUp", { name }),
				reason: row.index === 0 ? msg.t("fieldArray.alreadyFirst") : void 0,
				onClick: () => ui.api.move(row.index, row.index - 1),
				className: buttonClassName,
				children: text?.moveUp ?? "↑"
			}), /* @__PURE__ */ jsx(ActionButton, {
				label: msg.t("fieldArray.moveDown", { name }),
				reason: row.index >= ui.count - 1 ? msg.t("fieldArray.alreadyLast") : void 0,
				onClick: () => ui.api.move(row.index, row.index + 1),
				className: buttonClassName,
				children: text?.moveDown ?? "↓"
			})] }) : null,
			duplicate ? /* @__PURE__ */ jsx(ActionButton, {
				label: msg.t("fieldArray.duplicateRow", { name }),
				className: buttonClassName,
				reason: atMax ? ui.maxMessage : void 0,
				onClick: () => ui.api.insert(row.index + 1, structuredClone(store.array(ui.path).rows()[row.index]?.value)),
				children: text?.duplicate ?? msg.t("fieldArray.duplicate")
			}) : null,
			insertBelow ? /* @__PURE__ */ jsx(ActionButton, {
				label: msg.t("fieldArray.insertBelowRow", {
					row: ui.rowLabel,
					rowLower,
					name
				}),
				reason: atMax ? ui.maxMessage : void 0,
				onClick: () => ui.api.insert(row.index + 1, ui.makeRow()),
				className: buttonClassName,
				children: text?.insertBelow ?? msg.t("fieldArray.insertBelow")
			}) : null,
			remove ? /* @__PURE__ */ jsx(ActionButton, {
				label: msg.t("fieldArray.removeRow", { name }),
				className: buttonClassName,
				reason: atMin ? ui.minMessage : void 0,
				intent: intentValue("remove", `${ui.path}.${row.index}`),
				onClick: () => {
					const removeNow = () => {
						const ids = store.array(ui.path).rows().map((r) => r.id);
						const at = ids.findIndex((x) => x === rowId);
						if (at < 0) return;
						ui.focusAfterRemove(ids[at + 1] ?? ids[at - 1] ?? null);
						if (!ui.api.remove(at).removed) ui.cancelFocusAfterRemove();
					};
					if (!confirmRemove) return removeNow();
					const value = store.array(ui.path).rows()[row.index]?.value;
					Promise.resolve(confirmRemove({
						index: row.index,
						value
					})).then((ok) => {
						if (ok) removeNow();
					});
				},
				children: text?.remove ?? msg.t("fieldArray.remove")
			}) : null
		]
	});
}
/** Live row count and the array's model node (for `max` / `newRow`) at a resolved path. */
function useArrayMeta(path) {
	const store = useFormStore();
	const subscribe = useCallback((cb) => store.subscribe(path, cb), [store, path]);
	const getSnapshot = useCallback(() => {
		const v = store.getState(path).value;
		return Array.isArray(v) ? v.length : 0;
	}, [store, path]);
	const count = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
	const found = store.nodeAt(path)?.node;
	const node = found?.kind === "array" ? found : void 0;
	const [, rerender] = useReducer((n) => n + 1, 0);
	const shown = metaKey(node);
	useIsoLayoutEffect(() => {
		const now = store.nodeAt(path)?.node;
		if (metaKey(now?.kind === "array" ? now : void 0) !== shown) rerender();
	});
	return {
		count,
		node
	};
}
/** The node fields Add/Empty render from; a change in any of them must re-render them. */
function metaKey(node) {
	return node === void 0 ? "" : JSON.stringify([
		node.max,
		node.maxMessage,
		node.addLabel,
		node.emptyText,
		node.newRow
	]);
}
/**
* Append a row. Disabled (focusable, `aria-disabled`, reason described) at the
* array's `max`. Renders anywhere inside the form; the array's focus-after-remove
* lands here when the last row goes.
*/
function Add({ to, children, className, icon, value }) {
	const store = useFormStore();
	const msg = useMessages();
	const path = useResolvedName(to);
	const { count, node } = useArrayMeta(path);
	const reasonId = useId();
	const max = node?.max;
	const blocked = max !== void 0 && count >= max;
	const reason = blocked && node ? arrayLimitMessage(node, "max", msg) : void 0;
	const progressive = useContext(ProgressiveFormContext);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("button", {
		...intentProps(progressive, intentValue("append", path)),
		className,
		"data-array-add": path,
		"aria-disabled": blocked || void 0,
		"aria-describedby": blocked ? reasonId : void 0,
		title: reason,
		onClick: (e) => {
			e.preventDefault();
			if (blocked) return;
			store.array(path).append(value ? value() : newRowFor(store, path));
		},
		children: [icon, children ?? (node?.addLabel === void 0 ? msg.t("fieldArray.add") : textOf(node.addLabel, "", msg))]
	}), blocked ? /* @__PURE__ */ jsx("span", {
		id: reasonId,
		hidden: true,
		children: reason
	}) : null] });
}
/** Render `children` (or the node's `emptyText`) while the array at `to` has no rows. */
function Empty({ to, children, className }) {
	const { count, node } = useArrayMeta(useResolvedName(to));
	const msg = useMessages();
	if (count > 0) return null;
	const content = children ?? (node?.emptyText === void 0 ? null : textOf(node.emptyText, "", msg));
	if (content === null) return null;
	return className === void 0 ? /* @__PURE__ */ jsx(Fragment, { children: content }) : /* @__PURE__ */ jsx("div", {
		className,
		children: content
	});
}
/**
* The repeater: `<FieldArray name>` + `.RowActions` (inside the template) +
* `.Add` / `.Empty` (anywhere in the form).
*/
const FieldArray = /* @__PURE__ */ Object.assign(FieldArrayBase, {
	RowActions,
	Add,
	Empty,
	ReorderHandle
});
//#endregion
export { ARRAY_LAYOUTS, EXITING_ROW_ATTR, FieldArray, newRowFor, rowFromTemplate };
