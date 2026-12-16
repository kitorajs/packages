"use client";
import { permissionCellState, setPermissionColumn, setPermissionRow, togglePermission } from "../core/catalog/matrix.js";
import { useMessages } from "../react/messages.js";
import { useField } from "../react/hooks.js";
import { ReadOnlyValue } from "./field-config.js";
import { labelSlotsOf } from "./field-help.js";
import { FieldShell } from "./field-shell.js";
import { fieldOptions } from "./field-options.js";
import { useEffect, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { useMediaQuery } from "@kitora/overlay";
import { IconName } from "@kitora/ui/icon-name";
//#region src/fields/matrix.tsx
const keyOf = (i) => typeof i === "string" ? i : i.value;
const labelOf = (i) => typeof i === "string" ? i : i.label;
/** JSON form of the items for the model node's `props` (labels are plain strings, so serializable). */
const itemsJson = (items) => items.map((i) => typeof i === "string" ? i : {
	value: i.value,
	label: i.label
});
/** Suffix of a control's `form` attribute: no element has this id, so the control never posts. */
const DETACHED_FORM_SUFFIX = "-detached";
/** Below this viewport width (Tailwind `sm`) an `auto` matrix shows one question per row. */
const MATRIX_STACK_QUERY = "(max-width: 639px)";
const domId = (s) => s.replace(/[^\w-]/g, "_");
/** Matrix layouts: `auto` (table, stacked on narrow screens), `table` or `stacked`. Canonical list. */
const MATRIX_LAYOUTS = [
	"auto",
	"table",
	"stacked"
];
/** A matrix / Likert question: one radio (or checkbox) per row × column cell. */
function MatrixField({ name, rows, columns, multiple = false, requiredRows, layout = "auto", ...rest }) {
	const rowKeys = rows.map(keyOf);
	const rule = requiredRows === void 0 ? [] : [{
		rule: "matrixRows",
		args: {
			rows: rowKeys,
			required: requiredRows
		}
	}];
	const rules = rule.length ? [...rest.rules ?? [], ...rule] : rest.rules;
	const f = useField(name, fieldOptions({
		...rest,
		rules
	}, "matrix", { props: {
		rows: itemsJson(rows),
		columns: itemsJson(columns),
		multiple,
		requiredRows
	} }));
	const narrow = useMediaQuery(MATRIX_STACK_QUERY);
	const stacked = layout === "stacked" || layout === "auto" && narrow;
	const value = f.value && typeof f.value === "object" && !Array.isArray(f.value) ? f.value : {};
	const off = rest.disabled || f.disabled;
	const formAttr = `${f.id}${DETACHED_FORM_SUFFIX}`;
	const isOn = (r, c) => {
		const a = value[r];
		return multiple ? Array.isArray(a) && a.includes(c) : a === c;
	};
	const set = (r, c, on) => {
		if (!multiple) return f.setValue({
			...value,
			[r]: c
		});
		const cur = value[r];
		const list = Array.isArray(cur) ? cur : [];
		const colKeys = columns.map(keyOf);
		const next = on ? colKeys.filter((k) => k === c || list.includes(k)) : list.filter((k) => k !== c);
		f.setValue({
			...value,
			[r]: next
		});
	};
	const answerText = (r) => {
		const a = value[r];
		return (typeof a === "string" ? [a] : Array.isArray(a) ? a : []).map((k) => labelOf(columns.find((c) => keyOf(c) === k) ?? k)).join(", ");
	};
	const summary = rows.filter((r) => answerText(keyOf(r))).map((r) => `${labelOf(r)}: ${answerText(keyOf(r))}`).join(" · ");
	const rowId = (r) => `${f.id}-r-${domId(r)}`;
	const colId = (c) => `${f.id}-c-${domId(c)}`;
	const control = (r, c, labelledBy) => /* @__PURE__ */ jsx("input", {
		type: multiple ? "checkbox" : "radio",
		form: formAttr,
		name: multiple ? void 0 : `${f.id}-${domId(r)}`,
		"aria-labelledby": labelledBy,
		checked: isOn(r, c),
		disabled: off,
		className: "size-4 accent-primary",
		onChange: (e) => set(r, c, e.target.checked),
		onFocus: f.onFocus
	});
	return /* @__PURE__ */ jsx(FieldShell, {
		group: true,
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required || requiredRows !== void 0,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: summary || void 0 }),
		submitAs: {
			name: f.name,
			value
		},
		children: stacked ? /* @__PURE__ */ jsx("div", {
			className: "flex flex-col gap-3",
			onBlur: f.onBlur,
			children: rows.map((row) => {
				const r = keyOf(row);
				return /* @__PURE__ */ jsxs("div", {
					role: multiple ? "group" : "radiogroup",
					"aria-labelledby": rowId(r),
					className: "flex flex-col gap-1",
					children: [/* @__PURE__ */ jsx("span", {
						id: rowId(r),
						className: "text-[13px] font-medium",
						children: labelOf(row)
					}), /* @__PURE__ */ jsx("div", {
						className: "flex flex-wrap gap-x-3 gap-y-1.5",
						children: columns.map((col) => {
							const c = keyOf(col);
							const lid = `${rowId(r)}-${domId(c)}`;
							return /* @__PURE__ */ jsxs("label", {
								className: "inline-flex items-center gap-1.5 text-[13px]",
								children: [control(r, c, lid), /* @__PURE__ */ jsx("span", {
									id: lid,
									children: labelOf(col)
								})]
							}, c);
						})
					})]
				}, r);
			})
		}) : /* @__PURE__ */ jsx("div", {
			className: "overflow-x-auto",
			onBlur: f.onBlur,
			children: /* @__PURE__ */ jsxs("table", {
				className: "w-full border-collapse text-[13px]",
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [/* @__PURE__ */ jsx("td", {}), columns.map((col) => /* @__PURE__ */ jsx("th", {
					id: colId(keyOf(col)),
					scope: "col",
					className: "px-2 py-1 text-center text-xs font-medium text-muted-foreground",
					children: labelOf(col)
				}, keyOf(col)))] }) }), /* @__PURE__ */ jsx("tbody", { children: rows.map((row) => {
					const r = keyOf(row);
					const answered = answerText(r) !== "";
					return /* @__PURE__ */ jsxs("tr", {
						className: cn("border-t border-border", !answered && f.error && "bg-destructive/5"),
						children: [/* @__PURE__ */ jsx("th", {
							id: rowId(r),
							scope: "row",
							className: "py-1.5 pe-3 text-start font-normal",
							children: labelOf(row)
						}), columns.map((col) => /* @__PURE__ */ jsx("td", {
							className: "px-2 py-1.5 text-center",
							children: control(r, keyOf(col), `${rowId(r)} ${colId(keyOf(col))}`)
						}, keyOf(col)))]
					}, r);
				}) })]
			})
		})
	});
}
/** A native checkbox that can show the mixed (indeterminate) state, which has no HTML attribute. */
function TriStateBox({ state, label, disabled, formAttr, onChange }) {
	const ref = useRef(null);
	useEffect(() => {
		if (ref.current) ref.current.indeterminate = state === "mixed";
	}, [state]);
	return /* @__PURE__ */ jsx("input", {
		ref,
		type: "checkbox",
		form: formAttr,
		"aria-label": label,
		"aria-checked": state === "mixed" ? "mixed" : state === "all",
		checked: state === "all",
		disabled,
		className: "size-3.5 accent-primary",
		onChange: () => onChange(state !== "all")
	});
}
/**
* The resource column stays pinned while a narrow viewport scrolls the role columns sideways;
* `bg-card` matches the field's surface so scrolled cells pass underneath instead of showing through.
*/
const PERM_STICKY_CLASS = "sticky start-0 z-10 bg-card";
/**
* Roles × resources × actions. Rows are resources, column groups are roles,
* each holding one narrow column per action (the action names appear once, in a
* second header row, so three roles × three actions fit a ~500px column). Row headers grant/revoke every
* action of a resource for every role; column headers do the same for a
* role across resources; both are tri-state (all / none / mixed).
*/
function PermissionMatrixField({ name, roles, resources, actions, inherited = {}, ...rest }) {
	const msg = useMessages();
	const f = useField(name, fieldOptions(rest, "permissionMatrix", { props: {
		roles: itemsJson(roles),
		resources: itemsJson(resources),
		actions: itemsJson(actions)
	} }));
	const value = f.value && typeof f.value === "object" && !Array.isArray(f.value) ? f.value : {};
	const roleKeys = roles.map(keyOf);
	const resKeys = resources.map(keyOf);
	const actKeys = actions.map(keyOf);
	const off = rest.disabled === true || f.disabled;
	const formAttr = `${f.id}${DETACHED_FORM_SUFFIX}`;
	const has = (v, role, res, act) => (v[role]?.[res] ?? []).includes(act);
	const summary = roles.map((role) => {
		const grants = resources.flatMap((res) => {
			const acts = actions.filter((a) => has(value, keyOf(role), keyOf(res), keyOf(a))).map(labelOf);
			return acts.length ? [`${labelOf(res)} (${acts.join(", ")})`] : [];
		});
		return grants.length ? `${labelOf(role)}: ${grants.join(", ")}` : "";
	}).filter(Boolean).join(" · ");
	return /* @__PURE__ */ jsx(FieldShell, {
		group: true,
		hidden: !f.active,
		readOnly: f.readOnly,
		htmlFor: f.id,
		error: f.error,
		warning: f.warning,
		validating: f.validating,
		label: rest.label,
		...labelSlotsOf(rest),
		description: rest.description,
		required: f.required,
		span: rest.span,
		readOnlyContent: /* @__PURE__ */ jsx(ReadOnlyValue, { value: summary || void 0 }),
		submitAs: {
			name: f.name,
			value
		},
		children: /* @__PURE__ */ jsx("div", {
			className: "overflow-x-auto",
			onBlur: f.onBlur,
			children: /* @__PURE__ */ jsxs("table", {
				className: "border-collapse text-[13px]",
				children: [/* @__PURE__ */ jsxs("thead", { children: [/* @__PURE__ */ jsxs("tr", { children: [/* @__PURE__ */ jsx("th", {
					scope: "col",
					rowSpan: 2,
					className: cn(PERM_STICKY_CLASS, "px-2 py-1 text-start align-bottom text-xs font-medium text-muted-foreground"),
					children: msg.t("matrix.resource")
				}), roles.map((role) => /* @__PURE__ */ jsx("th", {
					scope: "colgroup",
					colSpan: actions.length,
					className: "border-s border-border px-2 pt-1 text-xs font-medium",
					children: /* @__PURE__ */ jsxs("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ jsx(TriStateBox, {
							state: permissionCellState(value, [keyOf(role)], resKeys, actKeys),
							label: msg.t("matrix.allPermissions", { name: labelOf(role) }),
							disabled: off,
							formAttr,
							onChange: (on) => f.setValue(setPermissionRow(value, keyOf(role), resKeys, actKeys, on))
						}), labelOf(role)]
					})
				}, keyOf(role)))] }), /* @__PURE__ */ jsx("tr", { children: roles.flatMap((role) => actions.map((act, i) => /* @__PURE__ */ jsx("th", {
					scope: "col",
					className: cn("px-1.5 pb-1 text-center text-[11px] font-normal text-muted-foreground", i === 0 && "border-s border-border"),
					children: labelOf(act)
				}, `${keyOf(role)}-${keyOf(act)}`))) })] }), /* @__PURE__ */ jsx("tbody", { children: resources.map((res) => /* @__PURE__ */ jsxs("tr", {
					className: "border-t border-border",
					children: [/* @__PURE__ */ jsx("th", {
						scope: "row",
						className: cn(PERM_STICKY_CLASS, "px-2 py-1.5 text-start font-normal whitespace-nowrap"),
						children: /* @__PURE__ */ jsxs("span", {
							className: "inline-flex items-center gap-1.5",
							children: [/* @__PURE__ */ jsx(TriStateBox, {
								state: permissionCellState(value, roleKeys, [keyOf(res)], actKeys),
								label: msg.t("matrix.allRoles", { name: labelOf(res) }),
								disabled: off,
								formAttr,
								onChange: (on) => f.setValue(setPermissionColumn(value, roleKeys, keyOf(res), actKeys, on))
							}), labelOf(res)]
						})
					}), roles.flatMap((role) => actions.map((act, i) => {
						const inh = has(inherited, keyOf(role), keyOf(res), keyOf(act));
						return /* @__PURE__ */ jsx(IconName, {
							label: inh ? msg.t("matrix.inherited") : void 0,
							hint: true,
							children: /* @__PURE__ */ jsx("td", {
								className: cn("px-1.5 py-1.5 text-center", i === 0 && "border-s border-border"),
								children: /* @__PURE__ */ jsx("input", {
									type: "checkbox",
									form: formAttr,
									"aria-label": msg.t(inh ? "matrix.cellInherited" : "matrix.cell", {
										role: labelOf(role),
										resource: labelOf(res),
										action: labelOf(act)
									}),
									checked: inh || has(value, keyOf(role), keyOf(res), keyOf(act)),
									disabled: off || inh,
									className: "size-3.5 align-middle accent-primary",
									onChange: () => f.setValue(togglePermission(value, keyOf(role), keyOf(res), keyOf(act), actKeys))
								})
							})
						}, `${keyOf(role)}-${keyOf(act)}`);
					}))]
				}, keyOf(res))) })]
			})
		})
	});
}
//#endregion
export { MATRIX_LAYOUTS, MATRIX_STACK_QUERY, MatrixField, PermissionMatrixField };
