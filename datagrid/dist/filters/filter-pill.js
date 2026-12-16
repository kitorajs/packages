"use client";
import { formatRangeLabel } from "./controls/date-presets.js";
import { operatorArity, operatorLabel } from "./operators.js";
import { FilterValuePopover } from "./filter-value-popover.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
import { X } from "lucide-react";
//#region src/filters/filter-pill.tsx
/** One active filter in the filter bar: field, operator and value, with a popover to edit it and a button to remove it. */
function FilterPill({ field, condition, onUpdate, onRemove }) {
	const [open, setOpen] = React.useState(false);
	const valueLabel = useResolvedLabel(field, condition, formatValue(field, condition));
	const Icon = field.icon;
	const edit = /* @__PURE__ */ jsx(FilterValuePopover, {
		field,
		initialOperator: condition.operator,
		initialValue: condition.value,
		controlled: true,
		open,
		onOpenChange: setOpen,
		onApply: (c) => onUpdate({
			...condition,
			operator: c.operator,
			value: c.value,
			labels: c.labels ?? condition.labels
		}),
		trigger: /* @__PURE__ */ jsxs("button", {
			type: "button",
			className: "flex h-full items-center gap-1.5 rounded-s-md ps-2 pe-1.5 transition-colors hover:bg-muted/60",
			children: [
				Icon && /* @__PURE__ */ jsx(Icon, { className: "size-3 text-muted-foreground" }),
				/* @__PURE__ */ jsx("span", {
					className: "font-medium text-foreground",
					children: field.label
				}),
				/* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground",
					children: operatorLabel[condition.operator]
				}),
				valueLabel && /* @__PURE__ */ jsx(TruncatedText, {
					className: "max-w-[10rem] font-medium text-foreground",
					children: valueLabel
				})
			]
		})
	});
	return /* @__PURE__ */ jsxs("span", {
		role: "group",
		"aria-label": `${field.label} filter`,
		className: "inline-flex h-7 items-center rounded-md border bg-background text-[11px] text-foreground",
		children: [
			edit,
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "h-3 w-px bg-border"
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onRemove,
				className: "inline-flex h-full w-6 items-center justify-center rounded-e-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
				"aria-label": `Remove ${field.label} filter`,
				children: /* @__PURE__ */ jsx(X, { className: "size-3" })
			})
		]
	});
}
function formatValue(field, cond) {
	if (operatorArity[cond.operator] === 0) return "";
	if (field.type === "boolean") {
		if (cond.value === true) return field.trueLabel ?? "True";
		if (cond.value === false) return field.falseLabel ?? "False";
		return "";
	}
	if (field.type === "select") return field.options.find((o) => o.value === cond.value)?.label ?? String(cond.value ?? "");
	if (field.type === "multi-select") {
		const vals = cond.value ?? [];
		if (vals.length === 0) return "";
		if (vals.length === 1) return field.options.find((o) => o.value === vals[0])?.label ?? vals[0];
		return `${vals.length} selected`;
	}
	if (field.type === "relation") {
		const id = String(cond.value ?? "");
		return cond.labels?.[id] ?? id;
	}
	if (field.type === "relation-multi") {
		const vals = cond.value ?? [];
		if (vals.length === 0) return "";
		if (vals.length === 1) {
			const id = vals[0];
			return cond.labels?.[id] ?? id;
		}
		return `${vals.length} selected`;
	}
	if (field.type === "date") {
		if (!cond.value) return "";
		return new Date(cond.value).toLocaleDateString(void 0, {
			month: "short",
			day: "numeric",
			year: "numeric"
		});
	}
	if (field.type === "date-range") return formatRangeLabel(cond.value);
	return String(cond.value ?? "");
}
/** The relation ids a pill shows: one for `relation`, the list for `relation-multi`, none otherwise. */
function relationIds(type, value) {
	if (type === "relation") return typeof value === "string" && value !== "" ? [value] : [];
	if (type === "relation-multi") return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
	return [];
}
/** The pill text for a relation filter from the field's `resolveLabel` (async), else `fallback`. */
function useResolvedLabel(field, cond, fallback) {
	const [resolved, setResolved] = React.useState(null);
	const resolve = (field.type === "relation" || field.type === "relation-multi") && "resolveLabel" in field ? field.resolveLabel : void 0;
	const ids = React.useMemo(() => relationIds(field.type, cond.value), [field.type, cond.value]);
	React.useEffect(() => {
		setResolved(null);
		if (!resolve) return;
		let cancelled = false;
		const first = ids[0];
		if (ids.length > 1) setResolved(`${ids.length} selected`);
		else if (first !== void 0) Promise.resolve(resolve(first)).then((label) => {
			if (!cancelled) setResolved(label ?? null);
		});
		return () => {
			cancelled = true;
		};
	}, [ids, resolve]);
	return resolved ?? fallback;
}
//#endregion
export { FilterPill };
