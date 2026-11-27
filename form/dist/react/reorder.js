"use client";
import { EN_MESSAGES } from "../core/messages.js";
import { RowContext } from "./context.js";
import { useMessages } from "./messages.js";
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/reorder.tsx
/**
* English texts spoken while reordering — a view of the catalog's `reorder.*`
* keys (core/messages.ts), kept for callers that read it; the handle speaks
* the form's locale. `{Row}` is the row name capitalized ("Line item 2"),
* `{pos}`/`{count}` positions.
*/
const REORDER_MESSAGES = {
	instructions: EN_MESSAGES["reorder.instructions"],
	grabbed: EN_MESSAGES["reorder.grabbed"],
	moved: EN_MESSAGES["reorder.moved"],
	dropped: EN_MESSAGES["reorder.dropped"],
	cancelled: EN_MESSAGES["reorder.cancelled"]
};
const ReorderContext = /* @__PURE__ */ createContext(null);
/** Attribute naming a handle's row, used to keep focus on the handle after a move re-orders the DOM. */
const HANDLE_ATTR = "data-reorder-handle";
/** Provides reorder state + the live region for one array (rendered by FieldArray when `reorder` is set). */
function ReorderProvider({ path, rowLabel, api, drag, containerRef, children }) {
	const [grabbed, setGrabbed] = useState(null);
	const [message, setMessage] = useState("");
	const instructionsId = useId();
	const msg = useMessages();
	const latest = useRef({
		api,
		msg
	});
	latest.current = {
		api,
		msg
	};
	const attachment = useRef(null);
	useEffect(() => {
		const container = containerRef?.current;
		if (!drag?.attach || !container) return void 0;
		const moveRow = (rowId, to) => {
			const { api: a, msg: m } = latest.current;
			const rows = a.rows();
			const from = rows.findIndex((r) => r.id === rowId);
			const target = Math.max(0, Math.min(rows.length - 1, to));
			if (from < 0 || target === from) return;
			a.move(from, target);
			setMessage(m.t("reorder.moved", {
				pos: target + 1,
				count: rows.length
			}));
		};
		const attached = drag.attach(container, moveRow);
		attachment.current = attached;
		attached.sync();
		return () => {
			attachment.current = null;
			attached.detach();
		};
	}, [drag, containerRef]);
	useLayoutEffect(() => {
		attachment.current?.sync();
	});
	return /* @__PURE__ */ jsxs(ReorderContext.Provider, {
		value: {
			path,
			rowLabel,
			api,
			drag,
			grabbed,
			setGrabbed,
			announce: setMessage,
			instructionsId
		},
		children: [
			children,
			/* @__PURE__ */ jsx("span", {
				id: instructionsId,
				hidden: true,
				children: msg.t("reorder.instructions")
			}),
			/* @__PURE__ */ jsx("span", {
				role: "status",
				"aria-live": "assertive",
				"aria-atomic": "true",
				"data-reorder-live": "",
				style: {
					position: "absolute",
					width: 1,
					height: 1,
					overflow: "hidden",
					clipPath: "inset(50%)",
					whiteSpace: "nowrap"
				},
				children: message
			})
		]
	});
}
/**
* The per-row handle. Rendered automatically by `<FieldArray reorder>`; use
* it directly in a render-prop FieldArray inside `row.scope(...)`.
*/
function ReorderHandle({ className, children }) {
	const ctx = useContext(ReorderContext);
	const row = useContext(RowContext);
	const ref = useRef(null);
	if (!ctx || !row) throw new Error("form-react: <FieldArray.ReorderHandle> must render inside a <FieldArray reorder> row.");
	const { api, grabbed, setGrabbed, announce } = ctx;
	const count = api.rows().length;
	const msg = useMessages();
	const name = msg.t("fieldArray.rowInSentence", {
		row: ctx.rowLabel,
		rowLower: ctx.rowLabel.toLocaleLowerCase(msg.locale),
		n: row.index + 1
	});
	const isGrabbed = grabbed?.rowId === row.id;
	const capitalize = (text) => text.charAt(0).toLocaleUpperCase(msg.locale) + text.slice(1);
	const vars = (pos, row = ctx.rowLabel) => ({
		Row: capitalize(row),
		pos,
		count
	});
	const moveTo = (to) => {
		const target = Math.max(0, Math.min(count - 1, to));
		if (target === row.index) return;
		api.move(row.index, target);
		announce(msg.t("reorder.moved", vars(target + 1)));
	};
	useLayoutEffect(() => {
		if (isGrabbed && ref.current && document.activeElement !== ref.current) ref.current.focus();
	});
	const seam = ctx.drag?.handleProps({
		rowId: row.id,
		index: row.index,
		count,
		move: moveTo,
		announce
	});
	return /* @__PURE__ */ jsx("button", {
		...seam,
		ref,
		type: "button",
		"aria-label": msg.t("reorder.handle", { name }),
		"aria-roledescription": msg.t("reorder.roleDescription"),
		"aria-pressed": isGrabbed,
		"aria-describedby": ctx.instructionsId,
		[HANDLE_ATTR]: row.id,
		className,
		onKeyDown: (e) => {
			if (e.key === " " || e.key === "Enter") {
				e.preventDefault();
				if (isGrabbed) {
					setGrabbed(null);
					announce(msg.t("reorder.dropped", vars(row.index + 1)));
				} else {
					setGrabbed({
						rowId: row.id,
						from: row.index
					});
					announce(msg.t("reorder.grabbed", vars(row.index + 1, name)));
				}
				return;
			}
			if (!isGrabbed) return;
			const to = e.key === "ArrowUp" ? row.index - 1 : e.key === "ArrowDown" ? row.index + 1 : e.key === "Home" ? 0 : e.key === "End" ? count - 1 : null;
			if (to !== null) {
				e.preventDefault();
				moveTo(to);
			} else if (e.key === "Escape") {
				e.preventDefault();
				const from = grabbed?.from ?? row.index;
				if (from !== row.index) api.move(row.index, from);
				setGrabbed(null);
				announce(msg.t("reorder.cancelled", vars(from + 1)));
			}
		},
		onBlur: () => {
			if (!isGrabbed) return;
			setTimeout(() => {
				if (document.activeElement !== ref.current) setGrabbed(null);
			}, 0);
		},
		children: children ?? "⠿"
	});
}
//#endregion
export { REORDER_MESSAGES, ReorderHandle, ReorderProvider };
