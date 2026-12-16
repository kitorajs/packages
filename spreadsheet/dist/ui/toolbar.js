"use client";
import { useSheetState, useSpreadsheetContext } from "../react/store-hooks.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { AlignCenter, AlignLeft, AlignRight, ArrowDownAZ, ArrowDownZA, Bold, CalendarDays, ChevronDown, DecimalsArrowLeft, DecimalsArrowRight, DollarSign, Hash, Italic, Percent, Redo2, Snowflake, Undo2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/toolbar.tsx
/** A toolbar button that never takes focus from the grid (mousedown is cancelled). Use it for your own actions. */
function SpreadsheetToolButton({ label, shortcut, pressed, disabled, onClick, className, children }) {
	return /* @__PURE__ */ jsx(IconName, {
		label: shortcut ? `${label} (${shortcut})` : label,
		children: /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "ghost",
			size: "icon-sm",
			"aria-label": label,
			"aria-pressed": pressed,
			"data-pressed": pressed || void 0,
			disabled,
			onMouseDown: (e) => e.preventDefault(),
			onClick,
			className: cn("w-auto min-w-7 px-1.5 text-[12px] font-normal text-muted-foreground active:translate-y-0 disabled:opacity-40", pressed && "bg-primary/15 text-foreground hover:bg-primary/20", className),
			children
		})
	});
}
/** A thin vertical rule between toolbar groups. */
function SpreadsheetToolbarSeparator({ className }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		className: cn("mx-1 h-4 w-px bg-border", className)
	});
}
const ICON = "size-3.5";
const FORMAT_BUTTONS = [
	{
		num: "general",
		label: "General",
		icon: /* @__PURE__ */ jsx("span", {
			className: "font-mono text-[11px]",
			children: "123"
		})
	},
	{
		num: "number",
		label: "Number",
		icon: /* @__PURE__ */ jsx(Hash, { className: ICON })
	},
	{
		num: "currency",
		label: "Currency",
		icon: /* @__PURE__ */ jsx(DollarSign, { className: ICON })
	},
	{
		num: "percent",
		label: "Percent",
		icon: /* @__PURE__ */ jsx(Percent, { className: ICON })
	},
	{
		num: "date",
		label: "Date",
		icon: /* @__PURE__ */ jsx(CalendarDays, { className: ICON })
	}
];
const ALIGN_BUTTONS = [
	{
		align: "left",
		label: "Align left",
		icon: /* @__PURE__ */ jsx(AlignLeft, { className: ICON })
	},
	{
		align: "center",
		label: "Align center",
		icon: /* @__PURE__ */ jsx(AlignCenter, { className: ICON })
	},
	{
		align: "right",
		label: "Align right",
		icon: /* @__PURE__ */ jsx(AlignRight, { className: ICON })
	}
];
/** The store, the live state and a wrapper that returns focus to the grid after an action: what every group needs. */
function useToolbar() {
	const { store, api } = useSpreadsheetContext();
	const state = useSheetState(store);
	const after = (fn) => () => {
		fn(store);
		api.current?.focus();
	};
	return {
		store,
		state,
		after
	};
}
/** Undo and redo. */
function SpreadsheetHistoryButtons() {
	const { state, after } = useToolbar();
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: "Undo",
		shortcut: "Ctrl+Z",
		disabled: !state.canUndo,
		onClick: after((s) => s.undo()),
		children: /* @__PURE__ */ jsx(Undo2, { className: ICON })
	}), /* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: "Redo",
		shortcut: "Ctrl+Y",
		disabled: !state.canRedo,
		onClick: after((s) => s.redo()),
		children: /* @__PURE__ */ jsx(Redo2, { className: ICON })
	})] });
}
/** Bold and italic, pressed when the active cell has them. */
function SpreadsheetStyleButtons() {
	const { store, after } = useToolbar();
	const format = store.activeFormat();
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: "Bold",
		shortcut: "Ctrl+B",
		pressed: format.bold === true,
		onClick: after((s) => s.toggleFlag("bold")),
		children: /* @__PURE__ */ jsx(Bold, { className: ICON })
	}), /* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: "Italic",
		shortcut: "Ctrl+I",
		pressed: format.italic === true,
		onClick: after((s) => s.toggleFlag("italic")),
		children: /* @__PURE__ */ jsx(Italic, { className: ICON })
	})] });
}
/** Left, center and right alignment; pressing the current one clears it. */
function SpreadsheetAlignButtons() {
	const { store, after } = useToolbar();
	const format = store.activeFormat();
	return /* @__PURE__ */ jsx(Fragment, { children: ALIGN_BUTTONS.map((b) => /* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: b.label,
		pressed: format.align === b.align,
		onClick: after((s) => s.setAlign(format.align === b.align ? void 0 : b.align)),
		children: b.icon
	}, b.align)) });
}
/** The number formats (general, number, currency, percent, date) and the decimals steppers. */
function SpreadsheetNumberFormatButtons({ decimals = true }) {
	const { store, after } = useToolbar();
	const num = store.activeFormat().num ?? "general";
	return /* @__PURE__ */ jsxs(Fragment, { children: [FORMAT_BUTTONS.map((b) => /* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: `${b.label} format`,
		pressed: num === b.num,
		onClick: after((s) => s.setNumberFormat(b.num)),
		children: b.icon
	}, b.num)), decimals ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: "Fewer decimals",
		onClick: after((s) => s.stepDecimals(-1)),
		children: /* @__PURE__ */ jsx(DecimalsArrowLeft, { className: ICON })
	}), /* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: "More decimals",
		onClick: after((s) => s.stepDecimals(1)),
		children: /* @__PURE__ */ jsx(DecimalsArrowRight, { className: ICON })
	})] }) : null] });
}
/** Sort A to Z and Z to A by the active column. */
function SpreadsheetSortButtons() {
	const { after } = useToolbar();
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: "Sort A to Z",
		onClick: after((s) => s.sort("asc")),
		children: /* @__PURE__ */ jsx(ArrowDownAZ, { className: ICON })
	}), /* @__PURE__ */ jsx(SpreadsheetToolButton, {
		label: "Sort Z to A",
		onClick: after((s) => s.sort("desc")),
		children: /* @__PURE__ */ jsx(ArrowDownZA, { className: ICON })
	})] });
}
/** The freeze panes menu (rows and columns). Focus returns to the grid when an item is chosen. */
function SpreadsheetFreezeMenu() {
	const { state, after } = useToolbar();
	const { active } = state.selection;
	const freezeLabel = state.freeze.rows || state.freeze.cols ? `Frozen ${state.freeze.rows}×${state.freeze.cols}` : "Freeze";
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
		"aria-label": "Freeze panes",
		"data-frozen": state.freeze.rows > 0 || state.freeze.cols > 0 || void 0,
		className: cn("inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-1.5 text-[12px] whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none", (state.freeze.rows > 0 || state.freeze.cols > 0) && "text-foreground"),
		children: [
			/* @__PURE__ */ jsx(Snowflake, { className: ICON }),
			/* @__PURE__ */ jsx("span", {
				className: "tabular-nums",
				children: freezeLabel
			}),
			/* @__PURE__ */ jsx(ChevronDown, { className: "size-3" })
		]
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		className: "min-w-48 text-[13px]",
		children: [
			/* @__PURE__ */ jsxs(DropdownMenuGroup, { children: [
				/* @__PURE__ */ jsx(DropdownMenuLabel, { children: "Rows" }),
				/* @__PURE__ */ jsx(DropdownMenuItem, {
					onClick: after((s) => s.setFreeze({
						...state.freeze,
						rows: 0
					})),
					children: "No rows"
				}),
				/* @__PURE__ */ jsx(DropdownMenuItem, {
					onClick: after((s) => s.setFreeze({
						...state.freeze,
						rows: 1
					})),
					children: "1 row"
				}),
				/* @__PURE__ */ jsx(DropdownMenuItem, {
					onClick: after((s) => s.setFreeze({
						...state.freeze,
						rows: 2
					})),
					children: "2 rows"
				}),
				/* @__PURE__ */ jsxs(DropdownMenuItem, {
					onClick: after((s) => s.setFreeze({
						...state.freeze,
						rows: active.row + 1
					})),
					children: ["Up to row ", active.row + 1]
				})
			] }),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			/* @__PURE__ */ jsxs(DropdownMenuGroup, { children: [
				/* @__PURE__ */ jsx(DropdownMenuLabel, { children: "Columns" }),
				/* @__PURE__ */ jsx(DropdownMenuItem, {
					onClick: after((s) => s.setFreeze({
						...state.freeze,
						cols: 0
					})),
					children: "No columns"
				}),
				/* @__PURE__ */ jsx(DropdownMenuItem, {
					onClick: after((s) => s.setFreeze({
						...state.freeze,
						cols: 1
					})),
					children: "1 column"
				}),
				/* @__PURE__ */ jsx(DropdownMenuItem, {
					onClick: after((s) => s.setFreeze({
						...state.freeze,
						cols: active.col + 1
					})),
					children: "Up to the current column"
				})
			] })
		]
	})] });
}
/** The toolbar's frame (`role="toolbar"`). Fill it with the groups above, separators and your own buttons. */
function SpreadsheetToolbarRoot({ className, label = "Formatting", children }) {
	return /* @__PURE__ */ jsx("div", {
		role: "toolbar",
		"aria-label": label,
		className: cn("flex h-9 items-center gap-0.5 overflow-x-auto border-b bg-muted/30 px-1.5", className),
		children
	});
}
/** The preset toolbar: every group, separated, then `children` (extra controls). Built only from the public parts above. */
function SpreadsheetToolbar({ className, children }) {
	return /* @__PURE__ */ jsxs(SpreadsheetToolbarRoot, {
		className,
		children: [
			/* @__PURE__ */ jsx(SpreadsheetHistoryButtons, {}),
			/* @__PURE__ */ jsx(SpreadsheetToolbarSeparator, {}),
			/* @__PURE__ */ jsx(SpreadsheetStyleButtons, {}),
			/* @__PURE__ */ jsx(SpreadsheetToolbarSeparator, {}),
			/* @__PURE__ */ jsx(SpreadsheetAlignButtons, {}),
			/* @__PURE__ */ jsx(SpreadsheetToolbarSeparator, {}),
			/* @__PURE__ */ jsx(SpreadsheetNumberFormatButtons, {}),
			/* @__PURE__ */ jsx(SpreadsheetToolbarSeparator, {}),
			/* @__PURE__ */ jsx(SpreadsheetSortButtons, {}),
			/* @__PURE__ */ jsx(SpreadsheetToolbarSeparator, {}),
			/* @__PURE__ */ jsx(SpreadsheetFreezeMenu, {}),
			children
		]
	});
}
//#endregion
export { SpreadsheetAlignButtons, SpreadsheetFreezeMenu, SpreadsheetHistoryButtons, SpreadsheetNumberFormatButtons, SpreadsheetSortButtons, SpreadsheetStyleButtons, SpreadsheetToolButton, SpreadsheetToolbar, SpreadsheetToolbarRoot, SpreadsheetToolbarSeparator };
