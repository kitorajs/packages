import { SpreadsheetProvider } from "../react/provider.js";
import { FormulaBar, SpreadsheetFormulaBarRoot, SpreadsheetFormulaIcon, SpreadsheetFormulaInput, SpreadsheetNameBox } from "./formula-bar.js";
import { SpreadsheetGrid } from "./grid.js";
import { SpreadsheetStatusBar } from "./status-bar.js";
import { SpreadsheetAlignButtons, SpreadsheetFreezeMenu, SpreadsheetHistoryButtons, SpreadsheetNumberFormatButtons, SpreadsheetSortButtons, SpreadsheetStyleButtons, SpreadsheetToolButton, SpreadsheetToolbar, SpreadsheetToolbarRoot, SpreadsheetToolbarSeparator } from "./toolbar.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/spreadsheet.tsx
/** The provider plus a full-height column frame. Put the parts inside in any order. */
function SpreadsheetRoot({ store, className, children }) {
	return /* @__PURE__ */ jsx(SpreadsheetProvider, {
		store,
		children: /* @__PURE__ */ jsx("div", {
			"data-spreadsheet": "",
			className: cn("flex h-full min-h-0 flex-col overflow-hidden bg-background text-foreground", className),
			children
		})
	});
}
/** Toolbar, formula bar, grid and status bar in a column that fills its parent's height. */
function SpreadsheetPreset({ store, toolbar = true, formulaBar = true, statusBar = true, toolbarExtra, label, className, classNames, keymap, measureText, renderCell }) {
	return /* @__PURE__ */ jsxs(SpreadsheetRoot, {
		store,
		className,
		children: [
			toolbar ? /* @__PURE__ */ jsx(SpreadsheetToolbar, {
				className: classNames?.toolbar,
				children: toolbarExtra
			}) : null,
			formulaBar ? /* @__PURE__ */ jsx(FormulaBar, {
				className: classNames?.formulaBar,
				classNames: classNames?.formulaBarParts
			}) : null,
			/* @__PURE__ */ jsx(SpreadsheetGrid, {
				className: cn("min-h-0 flex-1", classNames?.grid),
				classNames: classNames?.gridParts,
				label,
				keymap,
				measureText,
				renderCell
			}),
			statusBar ? /* @__PURE__ */ jsx(SpreadsheetStatusBar, { className: classNames?.statusBar }) : null
		]
	});
}
/** Every public part, by its short name: `Spreadsheet.Root`, `Spreadsheet.Grid`, `Spreadsheet.Toolbar.Root`… */
const SpreadsheetParts = {
	Root: SpreadsheetRoot,
	/** The preset toolbar, with its parts as properties: `Root`, `Button`, `Separator` and each button group. */
	Toolbar: /* @__PURE__ */ Object.assign(SpreadsheetToolbar, {
		Root: SpreadsheetToolbarRoot,
		Button: SpreadsheetToolButton,
		Separator: SpreadsheetToolbarSeparator,
		History: SpreadsheetHistoryButtons,
		Style: SpreadsheetStyleButtons,
		Align: SpreadsheetAlignButtons,
		NumberFormat: SpreadsheetNumberFormatButtons,
		Sort: SpreadsheetSortButtons,
		Freeze: SpreadsheetFreezeMenu
	}),
	/** The preset formula bar, with its parts as properties: `Root`, `NameBox`, `Icon`, `Input`. */
	FormulaBar: /* @__PURE__ */ Object.assign(FormulaBar, {
		Root: SpreadsheetFormulaBarRoot,
		NameBox: SpreadsheetNameBox,
		Icon: SpreadsheetFormulaIcon,
		Input: SpreadsheetFormulaInput
	}),
	Grid: SpreadsheetGrid,
	StatusBar: SpreadsheetStatusBar
};
/** The preset (`<Spreadsheet store={…} />`) carrying every part as a property (`<Spreadsheet.Grid />`). */
const Spreadsheet = /* @__PURE__ */ Object.assign(SpreadsheetPreset, SpreadsheetParts);
//#endregion
export { Spreadsheet, SpreadsheetParts, SpreadsheetRoot };
