"use client";
import { useSheetState, useSpreadsheetContext } from "../react/store-hooks.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Input } from "@kitora/ui/input";
//#region src/ui/formula-bar.tsx
/** Strips the ui Input's field chrome so it sits flush inside the bar (the bar draws the borders). */
const BARE_INPUT = "h-auto rounded-none border-0 bg-transparent py-0 focus-visible:ring-0 dark:bg-transparent md:text-[12px]";
/** Hand focus back to the grid and bring the active cell into view (after the name box or formula input). */
function backToGrid(store, api) {
	api?.focus();
	api?.reveal(store.getState().selection.active);
}
/** The name box: shows the active cell or range, and jumps to an address typed into it (`B20`, `A1:C5`). */
function SpreadsheetNameBox({ className }) {
	const { store, api } = useSpreadsheetContext();
	useSheetState(store);
	const [nameDraft, setNameDraft] = useState(null);
	const [nameInvalid, setNameInvalid] = useState(false);
	const onNameKey = (e) => {
		if (e.key === "Enter") {
			e.preventDefault();
			if (store.goTo(nameDraft ?? "")) {
				setNameDraft(null);
				setNameInvalid(false);
				backToGrid(store, api.current);
			} else setNameInvalid(true);
		} else if (e.key === "Escape") {
			setNameDraft(null);
			setNameInvalid(false);
			backToGrid(store, api.current);
		}
	};
	return /* @__PURE__ */ jsx(Input, {
		"aria-label": "Name box",
		"aria-invalid": nameInvalid || void 0,
		"data-testid": "name-box",
		"data-invalid": nameInvalid || void 0,
		value: nameDraft ?? store.nameBoxText(),
		onFocus: (e) => {
			setNameDraft(store.nameBoxText());
			e.currentTarget.select();
		},
		onBlur: () => {
			setNameDraft(null);
			setNameInvalid(false);
		},
		onChange: (e) => {
			setNameDraft(e.target.value);
			setNameInvalid(false);
		},
		onKeyDown: onNameKey,
		spellCheck: false,
		className: cn(BARE_INPUT, "w-24 shrink-0 border-r px-2 font-mono text-[12px] tabular-nums focus:bg-muted/50", nameInvalid && "text-destructive", className)
	});
}
/** The formula input: the active cell's raw input (the formula, not its value), edited in place of the cell. */
function SpreadsheetFormulaInput({ className }) {
	const { store, api } = useSpreadsheetContext();
	const state = useSheetState(store);
	const { active } = state.selection;
	const value = state.edit ? state.edit.draft : store.engine.input(active.row, active.col);
	const onFormulaKey = (e) => {
		if (e.key === "Enter" || e.key === "Tab") {
			e.preventDefault();
			if (store.getState().edit) store.commitEdit(e.key === "Tab" ? e.shiftKey ? "left" : "right" : e.shiftKey ? "up" : "down", { fillSelection: e.key === "Enter" && (e.ctrlKey || e.metaKey) });
			backToGrid(store, api.current);
		} else if (e.key === "Escape") {
			e.preventDefault();
			store.cancelEdit();
			backToGrid(store, api.current);
		}
	};
	return /* @__PURE__ */ jsx(Input, {
		"aria-label": "Formula bar",
		"data-testid": "formula-bar",
		"data-editing": state.edit?.origin === "bar" || void 0,
		value,
		onFocus: () => {
			const edit = store.getState().edit;
			if (edit) store.setDraft(edit.draft, "bar");
		},
		onChange: (e) => store.setDraft(e.target.value, "bar"),
		onKeyDown: onFormulaKey,
		spellCheck: false,
		autoComplete: "off",
		className: cn(BARE_INPUT, "w-auto min-w-0 flex-1 px-2 font-mono text-[12px]", className)
	});
}
/** The `fx` mark between the name box and the formula input. */
function SpreadsheetFormulaIcon({ className, children = "fx" }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		className: cn("flex w-8 shrink-0 items-center justify-center border-r font-serif text-[13px] text-muted-foreground italic", className),
		children
	});
}
/** The bar's frame. Put the name box, icon and input in it in any order, or your own controls. */
function SpreadsheetFormulaBarRoot({ className, children }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-7 items-stretch border-b bg-background text-[13px]", className),
		children
	});
}
/** The preset: name box, `fx`, formula input; built only from the public parts above. */
function FormulaBar({ className, classNames }) {
	return /* @__PURE__ */ jsxs(SpreadsheetFormulaBarRoot, {
		className,
		children: [
			/* @__PURE__ */ jsx(SpreadsheetNameBox, { className: classNames?.nameBox }),
			/* @__PURE__ */ jsx(SpreadsheetFormulaIcon, { className: classNames?.icon }),
			/* @__PURE__ */ jsx(SpreadsheetFormulaInput, { className: classNames?.input })
		]
	});
}
//#endregion
export { FormulaBar, SpreadsheetFormulaBarRoot, SpreadsheetFormulaIcon, SpreadsheetFormulaInput, SpreadsheetNameBox };
