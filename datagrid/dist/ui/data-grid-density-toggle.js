"use client";
import { useDataGridUI } from "../ui-provider.js";
import { DataGridHint } from "./hint.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { AlignJustify, Rows3, Smartphone } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { ButtonGroup } from "@kitora/ui/button-group";
//#region src/ui/data-grid-density-toggle.tsx
/** Three-state density toggle — compact / comfortable / auto. */
function DataGridDensityToggle({ showAuto = true } = {}) {
	const { densityMode, setDensity } = useDataGridUI();
	return /* @__PURE__ */ jsxs(ButtonGroup, { children: [
		/* @__PURE__ */ jsx(DataGridHint, {
			label: "Compact",
			children: /* @__PURE__ */ jsx(Button, {
				size: "sm",
				variant: densityMode === "compact" ? "secondary" : "outline",
				onClick: () => setDensity("compact"),
				"aria-label": "Compact density",
				children: /* @__PURE__ */ jsx(Rows3, {})
			})
		}),
		/* @__PURE__ */ jsx(DataGridHint, {
			label: "Comfortable",
			children: /* @__PURE__ */ jsx(Button, {
				size: "sm",
				variant: densityMode === "comfortable" ? "secondary" : "outline",
				onClick: () => setDensity("comfortable"),
				"aria-label": "Comfortable density",
				children: /* @__PURE__ */ jsx(AlignJustify, {})
			})
		}),
		showAuto ? /* @__PURE__ */ jsx(DataGridHint, {
			label: "Auto (viewport-driven)",
			children: /* @__PURE__ */ jsx(Button, {
				size: "sm",
				variant: densityMode === "auto" ? "secondary" : "outline",
				onClick: () => setDensity("auto"),
				"aria-label": "Auto density",
				children: /* @__PURE__ */ jsx(Smartphone, {})
			})
		}) : null
	] });
}
//#endregion
export { DataGridDensityToggle };
