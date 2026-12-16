"use client";
import { useDataGridUI } from "../ui-provider.js";
import { DataGridHint } from "../ui/hint.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Columns3, LayoutGrid, Table2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { ButtonGroup } from "@kitora/ui/button-group";
//#region src/layouts/layout-selector.tsx
/**
* Segmented control listing every available layout. Built-in "table"
* always appears first unless `hideTable` is set.
*/
function DataGridLayoutSwitcher({ layouts = [], hideTable }) {
	const { layoutId, setLayoutId } = useDataGridUI();
	const all = hideTable ? layouts : [{
		id: "table",
		label: "Table",
		icon: Table2,
		render: () => null
	}, ...layouts];
	if (all.length <= 1) return null;
	return /* @__PURE__ */ jsx(ButtonGroup, { children: all.map((l) => {
		const Icon = l.icon ?? defaultIcon(l.id);
		const active = layoutId === l.id;
		return /* @__PURE__ */ jsx(DataGridHint, {
			label: l.label,
			className: "md:hidden",
			children: /* @__PURE__ */ jsxs(Button, {
				size: "sm",
				variant: active ? "secondary" : "outline",
				onClick: () => setLayoutId(l.id),
				"aria-label": l.label,
				children: [Icon ? /* @__PURE__ */ jsx(Icon, {}) : null, /* @__PURE__ */ jsx("span", {
					className: "hidden md:inline",
					children: l.label
				})]
			})
		}, l.id);
	}) });
}
function defaultIcon(id) {
	if (id === "table") return Table2;
	if (id === "cards") return Columns3;
	if (id === "kanban") return LayoutGrid;
	return null;
}
//#endregion
export { DataGridLayoutSwitcher };
