"use client";
import { applyMove, applyMoveAcross } from "../core/moves.js";
import { HANDLE_ATTR } from "../dom/env.js";
import { itemContainerOf, pinDroppable, useA11y, useDomDnd, usePresentation } from "./glue.js";
import { IDLE_DRAG_STATE, useDndKeyedSelector, useDndSelector } from "./select.js";
import { warnDnd } from "./warnings.js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { jsx } from "react/jsx-runtime";
//#region src/react/kit.tsx
/** Spread on a drag handle (D16): with one inside it, a draggable starts only from the handle. */
const HANDLE_PROPS = { [HANDLE_ATTR]: "" };
/** No pinned indexes; one shared array so an idle list keeps a stable range extractor input. */
const NO_PINS = [];
/** A monitor whose callbacks read `latest` at call time, so a new closure per render never re-subscribes. */
function forwardingMonitor(latest) {
	return {
		onDragPending: (state) => latest.current.onDragPending?.(state),
		onDragAbort: (source) => latest.current.onDragAbort?.(source),
		onDragStart: (state) => latest.current.onDragStart?.(state),
		onDragMove: (state) => latest.current.onDragMove?.(state),
		onDragOver: (state) => latest.current.onDragOver?.(state),
		onDragEnd: (event) => latest.current.onDragEnd?.(event)
	};
}
/** Subscribes `monitor` to `dnd` while both exist. */
function useMonitorOn(dnd, monitor) {
	const latest = useRef(monitor);
	latest.current = monitor;
	useEffect(() => dnd ? dnd.engine.monitor(forwardingMonitor(latest)) : void 0, [dnd]);
}
/** Warns when a hook's ref was never attached once its instance exists (D126). */
function useAttachedCheck(dnd, attached, hook, id) {
	useEffect(() => {
		if (dnd && !attached.current) warnDnd("ref-not-attached", `${hook}("${id}"): its \`ref\` is not attached to an element, so it can never be dragged or hit. Pass the returned ref to the element.`, `${hook}:${id}`);
	}, [
		dnd,
		attached,
		hook,
		id
	]);
}
/** Warns once when `value` says there is no provider above (D126). */
function useProviderCheck(value) {
	useEffect(() => {
		if (value === void 0) warnDnd("missing-provider", "A dnd hook ran outside <DndProvider>: it stays inert. Wrap the list in <DndProvider> (or the provider of the createDndKit() it came from).", "provider");
	}, [value]);
}
/** The kit and the context it reads, so the barrel's `useDragState` overload can read the default kit's context. */
function makeKit() {
	const Context = createContext(void 0);
	function useDnd() {
		return useContext(Context)?.dnd ?? null;
	}
	/** `useDnd` for the hooks that cannot work without a provider: warns once when there is none. */
	function useRequiredDnd() {
		const value = useContext(Context);
		useProviderCheck(value);
		return value?.dnd ?? null;
	}
	function DndProvider(props) {
		const latest = useRef(props);
		latest.current = props;
		const { children, presentation = {} } = props;
		const dnd = useDomDnd({
			...props,
			onMove: (op, source) => flushSync(() => latest.current.onMove?.(op, source))
		});
		usePresentation(dnd, presentation);
		useA11y(dnd, props.a11y ?? {});
		useMonitorOn(dnd, {
			...forwardingMonitor(latest),
			onDragEnd(event) {
				const { onMove, onDragEnd } = latest.current;
				if (event.op && !onMove && !onDragEnd) warnDnd("drop-without-commit", "A drop produced a MoveOp but <DndProvider> has no onMove or onDragEnd, so nothing reorders. Commit it with applyMove (or useSortableState).", "commit");
				onDragEnd?.(event);
			}
		});
		const value = useMemo(() => ({ dnd }), [dnd]);
		return /* @__PURE__ */ jsx(Context.Provider, {
			value,
			children
		});
	}
	function useDraggable(spec) {
		const dnd = useRequiredDnd();
		const latest = useRef(spec);
		latest.current = spec;
		const attached = useRef(false);
		const { id, container, index, type, disabled } = spec;
		const ref = useCallback((el) => {
			if (!el || !dnd) return void 0;
			const other = dnd.elementOf(id);
			if (other && other !== el && other.isConnected) warnDnd("duplicate-id", `Two mounted elements registered draggable id "${id}"; the later one wins and the earlier can no longer be dragged. Ids must be unique per provider.`, `draggable:${id}`);
			attached.current = true;
			const unregister = dnd.draggable(el, {
				...latest.current,
				id,
				container,
				index,
				type,
				disabled
			});
			return () => {
				attached.current = false;
				unregister();
			};
		}, [
			dnd,
			id,
			container,
			index,
			type,
			disabled
		]);
		useAttachedCheck(dnd, attached, "useDraggable", id);
		const phase = useDndKeyedSelector(dnd, id, (s) => s.source?.ids.includes(id) ? s.phase : IDLE_DRAG_STATE.phase);
		return {
			ref,
			handleProps: HANDLE_PROPS,
			phase,
			isPending: phase === "pending",
			isDragging: phase === "dragging" || phase === "dropping"
		};
	}
	function useDroppable(spec) {
		const dnd = useRequiredDnd();
		const latest = useRef(spec);
		latest.current = spec;
		const attached = useRef(false);
		const itemContainer = itemContainerOf(spec);
		const { id, parent, disabled } = spec;
		const ref = useCallback((el) => {
			if (!el || !dnd) return void 0;
			const other = dnd.targetOf(id)?.el;
			if (other && other !== el && other.isConnected) warnDnd("duplicate-id", `Two mounted elements registered droppable id "${id}"; the later one wins and the earlier is never hit. Ids must be unique per provider.`, `droppable:${id}`);
			attached.current = true;
			const unregister = dnd.droppable(el, pinDroppable(latest.current, id, parent, disabled, itemContainer));
			return () => {
				attached.current = false;
				unregister();
			};
		}, [
			dnd,
			id,
			parent,
			disabled,
			itemContainer
		]);
		useAttachedCheck(dnd, attached, "useDroppable", id);
		const position = useDndKeyedSelector(dnd, id, (s) => s.over?.id === id ? s.over.position : null);
		return {
			ref,
			isOver: position !== null,
			position
		};
	}
	function useSortable(spec) {
		const { id, container, index, data, type, disabled, modifiers, operations, dropDisabled, ...target } = spec;
		const drag = useDraggable({
			id,
			container,
			index,
			data,
			type,
			disabled,
			modifiers,
			operations
		});
		const drop = useDroppable({
			...target,
			operations,
			id,
			container,
			disabled: dropDisabled ?? disabled,
			kind: "item"
		});
		const dragRef = drag.ref;
		const dropRef = drop.ref;
		const ref = useCallback((el) => {
			const a = dragRef(el);
			const b = dropRef(el);
			if (!a && !b) return void 0;
			return () => {
				a?.();
				b?.();
			};
		}, [dragRef, dropRef]);
		return {
			...drag,
			...drop,
			ref
		};
	}
	function useDragState() {
		return useDndSelector(useRequiredDnd(), (s) => s);
	}
	function useDndMonitor(monitor) {
		useMonitorOn(useRequiredDnd(), monitor);
	}
	function useVirtualPin(spec) {
		const dnd = useRequiredDnd();
		const [pinned, setPinned] = useState(NO_PINS);
		const latest = useRef(spec);
		latest.current = spec;
		const { container } = spec;
		useEffect(() => {
			if (!dnd) return void 0;
			return dnd.engine.registerVirtual({
				container,
				count: () => latest.current.count(),
				idAt: (index) => latest.current.idAt(index),
				indexOf: (id) => latest.current.indexOf(id),
				rectAt: (index) => latest.current.rectAt(index),
				reveal: (index) => latest.current.reveal(index),
				pin: (indexes) => setPinned(indexes.length === 0 ? NO_PINS : indexes)
			});
		}, [dnd, container]);
		return pinned;
	}
	return {
		kit: {
			DndProvider,
			useDnd,
			useDraggable,
			useDroppable,
			useSortable,
			useDragState,
			useDndMonitor,
			useVirtualPin
		},
		Context
	};
}
/** Makes a context-bound hook family for payload type `TData`; see the file header. */
function createDndKit() {
	return makeKit().kit;
}
/**
* A flat list's order, controlled or uncontrolled (D92): drops arrive as
* MoveOps and are applied with `applyMove`. Drops into other containers are
* ignored here (kanban state is `applyMoveAcross`, the app's call).
*/
function useSortableState(options) {
	const [own, setOwn] = useState(options.defaultItems ?? []);
	const controlled = options.items !== void 0;
	const items = options.items ?? own;
	const latest = useRef({
		options,
		items
	});
	latest.current = {
		options,
		items
	};
	return {
		items,
		onMove: useCallback((op) => {
			const { options: o, items: current } = latest.current;
			const next = applyMove(current, op, o.getId, { duplicate: o.duplicate });
			if (!controlled) setOwn(next);
			o.onItemsChange?.(next, op);
		}, [controlled])
	};
}
/**
* A multi-container board's state (kanban, D38), controlled or uncontrolled
* like `useSortableState`: drops are applied with `applyMoveAcross`, so the
* columns a drop does not touch keep their array identity. Combine drops
* (`inside`, D44) are not a reorder and are left to the app (`onCombine` on
* the Kanban preset); this hook ignores them.
*/
function useBoardState(options) {
	const [own, setOwn] = useState(options.defaultColumns ?? {});
	const controlled = options.columns !== void 0;
	const columns = options.columns ?? own;
	const latest = useRef({
		options,
		columns
	});
	latest.current = {
		options,
		columns
	};
	const commit = useCallback((next, op) => {
		latest.current = {
			...latest.current,
			columns: next
		};
		if (!controlled) setOwn(next);
		latest.current.options.onColumnsChange?.(next, op);
	}, [controlled]);
	return {
		columns,
		onMove: useCallback((op) => {
			if (op.to.position === "inside" && op.to.target !== null) return;
			const { options: o, columns: current } = latest.current;
			const sources = o.sources ?? {};
			const next = applyMoveAcross({
				...sources,
				...current
			}, op, o.getId, { duplicate: o.duplicate });
			for (const key of Object.keys(sources)) if (!(key in current)) delete next[key];
			commit(next, op);
		}, [commit]),
		remove: useCallback((id) => {
			const { options: o, columns: current } = latest.current;
			const key = Object.keys(current).find((k) => current[k]?.some((item) => o.getId(item) === id));
			const list = key === void 0 ? void 0 : current[key];
			if (key === void 0 || !list) return;
			const index = list.findIndex((item) => o.getId(item) === id);
			const op = {
				ids: [id],
				from: {
					container: key,
					index
				},
				to: {
					container: key,
					target: null,
					position: "inside"
				},
				operation: "move"
			};
			commit({
				...current,
				[key]: list.filter((item) => o.getId(item) !== id)
			}, op);
		}, [commit])
	};
}
const defaultKit = /* @__PURE__ */ makeKit();
/** Owns one dom instance for its subtree (payload `unknown`; `createDndKit<T>()` for a typed one). */
function DndProvider(props) {
	const Provider = defaultKit.kit.DndProvider;
	return /* @__PURE__ */ jsx(Provider, { ...props });
}
/** The nearest `DndProvider`'s instance; null before mount, on the server and outside a provider. */
function useDnd() {
	return defaultKit.kit.useDnd();
}
/** Registers an element as a draggable; re-renders only when this item's own phase changes (D100). */
function useDraggable(spec) {
	return defaultKit.kit.useDraggable(spec);
}
/** Registers an element as a drop target; re-renders only when this target's hit position changes (D100). */
function useDroppable(spec) {
	return defaultKit.kit.useDroppable(spec);
}
/** A sortable row: draggable and item target with one id, on one ref. */
function useSortable(spec) {
	return defaultKit.kit.useSortable(spec);
}
const identity = (value) => value;
/** Stands in for "a provider is present" when `useDragState` was given an instance, so no missing-provider warning fires. */
const EXPLICIT_INSTANCE = { dnd: null };
function useDragState(dnd) {
	const value = useContext(defaultKit.Context);
	const fromContext = dnd === void 0;
	useProviderCheck(fromContext ? value : EXPLICIT_INSTANCE);
	const explicit = useDndSelector(dnd ?? null, identity);
	const contextual = useDndSelector(fromContext ? value?.dnd ?? null : null, identity);
	return fromContext ? contextual : explicit;
}
/** Observes every drag of the nearest provider (D64). */
function useDndMonitor(monitor) {
	defaultKit.kit.useDndMonitor(monitor);
}
/** Registers a virtualized list with the nearest provider (D46); returns the indexes to keep mounted. */
function useVirtualPin(spec) {
	return defaultKit.kit.useVirtualPin(spec);
}
//#endregion
export { DndProvider, HANDLE_PROPS, createDndKit, useBoardState, useDnd, useDndMonitor, useDragState, useDraggable, useDroppable, useSortable, useSortableState, useVirtualPin };
