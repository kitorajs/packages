"use client";
import { acceptsDrop, containerOf, dropIndex, paletteTypeOf } from "../core/dnd.js";
import { useBuilder } from "./context.js";
import { createContext, useCallback, useContext, useRef } from "react";
import { jsx } from "react/jsx-runtime";
import { DndProvider, GAP_COLLISION } from "@kitora/dnd";
//#region src/react/dnd.tsx
const AcceptContext = /* @__PURE__ */ createContext(null);
/** A stable `accept` for the builder container `containerId`, reading the latest document at call time. */
function useAccept(containerId) {
	const accept = useContext(AcceptContext);
	return useCallback((source) => accept ? accept(containerId, source) : false, [accept, containerId]);
}
/** Wrap the palette and the canvas (both, so a drag crosses from one to the other). */
function BuilderDndProvider({ children }) {
	const { doc, dispatch, palette } = useBuilder();
	const latest = useRef({
		doc,
		palette
	});
	latest.current = {
		doc,
		palette
	};
	const accept = useCallback((containerId, source) => acceptsDrop(latest.current.doc, latest.current.palette, containerId, source.id), []);
	const onMove = (op, source) => {
		const containerId = containerOf(op.to.container);
		if (containerId === null) return;
		const index = dropIndex(doc, containerId, op.to.target, op.to.position);
		if (index === null) return;
		const entryType = paletteTypeOf(source.id);
		if (entryType !== null) dispatch({
			type: "add",
			entryType,
			containerId,
			index
		});
		else dispatch({
			type: "move",
			id: source.id,
			containerId,
			index
		});
	};
	return /* @__PURE__ */ jsx(AcceptContext.Provider, {
		value: accept,
		children: /* @__PURE__ */ jsx(DndProvider, {
			collision: GAP_COLLISION,
			onMove,
			children
		})
	});
}
//#endregion
export { BuilderDndProvider, useAccept };
