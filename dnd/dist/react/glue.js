"use client";
import { createDomDnd } from "../dom/dom-dnd.js";
import { attachA11y } from "../dom/a11y.js";
import { attachPresentation } from "../dom/present.js";
import { startTransition, useCallback, useEffect, useRef, useState } from "react";
//#region src/react/glue.ts
/** A `createDomDnd` instance owned by the calling component; null until mounted (and on the server). */
function useDomDnd(options) {
	const latest = useRef(options);
	latest.current = options;
	const [dnd, setDnd] = useState(null);
	useEffect(() => {
		const { onMove, onBeforeDragStart, ...rest } = latest.current;
		const instance = createDomDnd({
			...rest,
			onMove: onMove ? (op, source) => latest.current.onMove?.(op, source) : void 0,
			onBeforeDragStart: onBeforeDragStart ? (source) => latest.current.onBeforeDragStart?.(source) : void 0,
			selection: (id) => latest.current.selection?.(id) ?? [],
			project: (op, input) => {
				const project = latest.current.project;
				return project ? project(op, input) : op;
			}
		});
		startTransition(() => setDnd(instance));
		return () => {
			instance.destroy();
			setDnd(null);
		};
	}, []);
	return dnd;
}
/** A callback ref that registers its element as a draggable while mounted. */
function useDraggableRef(dnd, spec) {
	const latest = useRef(spec);
	latest.current = spec;
	const { id, container, index, type, disabled } = spec;
	return useCallback((el) => {
		if (!el || !dnd) return void 0;
		return dnd.draggable(el, {
			...latest.current,
			id,
			container,
			index,
			type,
			disabled
		});
	}, [
		dnd,
		id,
		container,
		index,
		type,
		disabled
	]);
}
/**
* The list an item target belongs to, or null for a container target. One
* value carries both `kind` and `container`, so a switch between the two kinds
* always changes it and re-registers the target.
*/
function itemContainerOf(spec) {
	return spec.kind === "item" ? spec.container : null;
}
/**
* The spec a droppable registers with: everything from `spec` (the latest
* render's callbacks and arrays) with the identity fields the ref callback was
* created for. The two always agree, because a change to any identity field
* makes a new callback; pinning them makes the callback depend on exactly the
* values it was memoised on.
*/
function pinDroppable(spec, id, parent, disabled, itemContainer) {
	if (spec.kind === "item" && itemContainer !== null) return {
		...spec,
		id,
		parent,
		disabled,
		container: itemContainer
	};
	return {
		...spec,
		id,
		parent,
		disabled
	};
}
/** A callback ref that registers its element as a drop target while mounted. */
function useDroppableRef(dnd, spec) {
	const latest = useRef(spec);
	latest.current = spec;
	const itemContainer = itemContainerOf(spec);
	const { id, parent, disabled } = spec;
	return useCallback((el) => {
		if (!el || !dnd) return void 0;
		return dnd.droppable(el, pinDroppable(latest.current, id, parent, disabled, itemContainer));
	}, [
		dnd,
		id,
		parent,
		disabled,
		itemContainer
	]);
}
/** `previewOffset` as a point for the source's box `box` (zero once the option is gone). */
function resolveOffset(offset, box) {
	if (offset === void 0) return {
		x: 0,
		y: 0
	};
	return typeof offset === "function" ? offset(box) : offset;
}
/**
* The presentation layer (preview, shifts, indicators, drop animation) on a
* `useDomDnd` instance, re-attached only when a field that changes the drawing
* model changes; `renderPreview` and `previewOffset` are read through a ref so a new closure per
* render never restarts it. `false` attaches nothing (the app draws the drag
* itself). Null until mounted.
*/
function usePresentation(dnd, options = {}) {
	const enabled = options !== false;
	const opts = options === false ? {} : options;
	const latest = useRef(opts);
	latest.current = opts;
	const [presentation, setPresentation] = useState(null);
	const { feedback, indicator, motion, dropAnimation, flash, anchor, topLayer } = opts;
	const custom = opts.renderPreview !== void 0;
	const offset = opts.previewOffset !== void 0;
	useEffect(() => {
		if (!dnd || !enabled) return void 0;
		const instance = attachPresentation(dnd, {
			feedback,
			indicator,
			motion,
			dropAnimation,
			flash,
			anchor,
			topLayer,
			renderPreview: custom ? (container, source) => latest.current.renderPreview?.(container, source) : void 0,
			previewOffset: offset ? (box) => resolveOffset(latest.current.previewOffset, box) : void 0
		});
		startTransition(() => setPresentation(instance));
		return () => {
			instance.destroy();
			setPresentation(null);
		};
	}, [
		dnd,
		enabled,
		feedback,
		indicator,
		motion,
		dropAnimation,
		flash,
		anchor,
		topLayer,
		custom,
		offset
	]);
	return presentation;
}
/**
* The accessibility layer (announcements, instructions, handle semantics, focus
* restore; `attachA11y`) on a `useDomDnd` instance. Attached once per instance
* and re-attached only when `policy`, `announce` or `restoreFocus` change; the
* catalog is read at attach (give the provider a new `key` to switch
* language), `label` and `onAnnounce` through a ref. `false` attaches nothing.
*/
function useA11y(dnd, options = {}) {
	const enabled = options !== false;
	const opts = options === false ? {} : options;
	const latest = useRef(opts);
	latest.current = opts;
	const [a11y, setA11y] = useState(null);
	const { policy, announce, restoreFocus } = opts;
	useEffect(() => {
		if (!dnd || !enabled) return void 0;
		const { messages, schedule, label, onAnnounce } = latest.current;
		const instance = attachA11y(dnd, {
			messages,
			schedule,
			policy,
			announce,
			restoreFocus,
			label: label ? (id, el) => latest.current.label?.(id, el) ?? id : void 0,
			onAnnounce: onAnnounce ? (text) => latest.current.onAnnounce?.(text) : void 0
		});
		startTransition(() => setA11y(instance));
		return () => {
			instance.destroy();
			setA11y(null);
		};
	}, [
		dnd,
		enabled,
		policy,
		announce,
		restoreFocus
	]);
	return a11y;
}
//#endregion
export { itemContainerOf, pinDroppable, useA11y, useDomDnd, useDraggableRef, useDroppableRef, usePresentation };
