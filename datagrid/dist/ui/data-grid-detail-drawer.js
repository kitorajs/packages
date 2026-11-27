"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { EnsureOverlayUi, Sheet } from "@kitora/overlay";
//#region src/ui/data-grid-detail-drawer.tsx
/**
* Right-side (logical end) detail sheet on the overlay kit, driven by
* `useDataGridUI().detailRowId`. Set the id from any row click handler —
* `<DataGrid onRowClick={(r) => setDetailRowId(getRowId(r))}>` — to open the
* sheet with that row; ↑/↓ in the header step through the current page's rows
* without closing it.
*
* Reads the live row from `useDataGrid().rows` so mutations refresh in place.
* Deep linking stays with the host: the grid is router-agnostic, so a page
* that wants `?row=…` syncs `detailRowId` with its own search params (or uses
* the overlay kit's `routeOverlay`) rather than the grid importing a router.
*/
function DataGridDetailDrawer({ title, description, body, footer, width = "md", stepper = true, className }) {
	const { rows, getRowId } = useDataGrid();
	const { detailRowId, setDetailRowId } = useDataGridUI();
	const index = detailRowId ? rows.findIndex((r) => getRowId(r) === detailRowId) : -1;
	const row = index >= 0 ? rows[index] : null;
	const [last, setLast] = React.useState(row);
	if (row && row !== last) setLast(row);
	const shown = row ?? last;
	const step = (delta) => {
		const next = rows[index + delta];
		if (next) setDetailRowId(getRowId(next));
	};
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Sheet, {
		open: !!row,
		onOpenChange: (open) => {
			if (!open) setDetailRowId(null);
		},
		side: "end",
		width,
		title: shown ? title ? title(shown) : /* @__PURE__ */ jsx("span", {
			className: "font-mono",
			children: getRowId(shown)
		}) : "",
		description: shown && description ? description(shown) : void 0,
		headerActions: stepper ? /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-0.5",
			children: [/* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "icon-sm",
				"aria-label": "Previous row",
				disabled: index <= 0,
				onClick: () => step(-1),
				children: /* @__PURE__ */ jsx(ChevronUp, {})
			}), /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "icon-sm",
				"aria-label": "Next row",
				disabled: index < 0 || index >= rows.length - 1,
				onClick: () => step(1),
				children: /* @__PURE__ */ jsx(ChevronDown, {})
			})]
		}) : null,
		footer: shown && footer ? footer(shown) : void 0,
		bodyClassName: className,
		children: shown ? body(shown) : null
	}) });
}
//#endregion
export { DataGridDetailDrawer };
