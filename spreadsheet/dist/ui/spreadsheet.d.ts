import { SpreadsheetStore } from "../core/store.js";
import { FormulaBar, FormulaBarClassNames, SpreadsheetFormulaBarRoot, SpreadsheetFormulaIcon, SpreadsheetFormulaInput, SpreadsheetNameBox } from "./formula-bar.js";
import { SpreadsheetGrid, SpreadsheetGridClassNames, SpreadsheetGridProps } from "./grid.js";
import { SpreadsheetStatusBar } from "./status-bar.js";
import { SpreadsheetAlignButtons, SpreadsheetFreezeMenu, SpreadsheetHistoryButtons, SpreadsheetNumberFormatButtons, SpreadsheetSortButtons, SpreadsheetStyleButtons, SpreadsheetToolButton, SpreadsheetToolbar, SpreadsheetToolbarRoot, SpreadsheetToolbarSeparator } from "./toolbar.js";
import { ReactNode } from "react";
//#region src/ui/spreadsheet.d.ts
/** The provider plus a full-height column frame. Put the parts inside in any order. */
export declare function SpreadsheetRoot({ store, className, children }: {
  /** The store every part inside reads and changes. */
  readonly store: SpreadsheetStore;
  /** Classes for the column frame. */
  readonly className?: string;
  /** The parts: toolbar, formula bar, grid, status bar or your own. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Classes per part of the preset. */
export interface SpreadsheetClassNames {
  readonly toolbar?: string;
  readonly formulaBar?: string;
  readonly formulaBarParts?: FormulaBarClassNames;
  readonly grid?: string;
  readonly gridParts?: SpreadsheetGridClassNames;
  readonly statusBar?: string;
}
export interface SpreadsheetProps extends Pick<SpreadsheetGridProps, "keymap" | "measureText" | "renderCell"> {
  /** The store holding the sheet's cells, selection and history. */
  readonly store: SpreadsheetStore;
  /**
   * Whether the formatting toolbar shows above the grid.
   * @default true
   */
  readonly toolbar?: boolean;
  /**
   * Whether the name box and formula bar show above the grid.
   * @default true
   */
  readonly formulaBar?: boolean;
  /**
   * Whether the status bar (selection size, Sum / Average / Count) shows under the grid.
   * @default true
   */
  readonly statusBar?: boolean;
  /** Extra toolbar controls, after the built-in ones. */
  readonly toolbarExtra?: ReactNode;
  /** Accessible name of the grid; the grid uses "Spreadsheet" when absent. */
  readonly label?: string;
  /** Classes for the outer column frame. */
  readonly className?: string;
  /** Classes per part: toolbar, formula bar, grid, status bar and their inner parts. */
  readonly classNames?: SpreadsheetClassNames;
}
/** Toolbar, formula bar, grid and status bar in a column that fills its parent's height. */
declare function SpreadsheetPreset({ store, toolbar, formulaBar, statusBar, toolbarExtra, label, className, classNames, keymap, measureText, renderCell }: SpreadsheetProps): import("react/jsx-runtime").JSX.Element;
/** Every public part, by its short name: `Spreadsheet.Root`, `Spreadsheet.Grid`, `Spreadsheet.Toolbar.Root`… */
export declare const SpreadsheetParts: {
  readonly Root: typeof SpreadsheetRoot;
  /** The preset toolbar, with its parts as properties: `Root`, `Button`, `Separator` and each button group. */
  readonly Toolbar: typeof SpreadsheetToolbar & {
    Root: typeof SpreadsheetToolbarRoot;
    Button: typeof SpreadsheetToolButton;
    Separator: typeof SpreadsheetToolbarSeparator;
    History: typeof SpreadsheetHistoryButtons;
    Style: typeof SpreadsheetStyleButtons;
    Align: typeof SpreadsheetAlignButtons;
    NumberFormat: typeof SpreadsheetNumberFormatButtons;
    Sort: typeof SpreadsheetSortButtons;
    Freeze: typeof SpreadsheetFreezeMenu;
  };
  /** The preset formula bar, with its parts as properties: `Root`, `NameBox`, `Icon`, `Input`. */
  readonly FormulaBar: typeof FormulaBar & {
    Root: typeof SpreadsheetFormulaBarRoot;
    NameBox: typeof SpreadsheetNameBox;
    Icon: typeof SpreadsheetFormulaIcon;
    Input: typeof SpreadsheetFormulaInput;
  };
  readonly Grid: typeof SpreadsheetGrid;
  readonly StatusBar: typeof SpreadsheetStatusBar;
};
/** The preset (`<Spreadsheet store={…} />`) carrying every part as a property (`<Spreadsheet.Grid />`). */
export declare const Spreadsheet: typeof SpreadsheetPreset & {
  readonly Root: typeof SpreadsheetRoot;
  /** The preset toolbar, with its parts as properties: `Root`, `Button`, `Separator` and each button group. */
  readonly Toolbar: typeof SpreadsheetToolbar & {
    Root: typeof SpreadsheetToolbarRoot;
    Button: typeof SpreadsheetToolButton;
    Separator: typeof SpreadsheetToolbarSeparator;
    History: typeof SpreadsheetHistoryButtons;
    Style: typeof SpreadsheetStyleButtons;
    Align: typeof SpreadsheetAlignButtons;
    NumberFormat: typeof SpreadsheetNumberFormatButtons;
    Sort: typeof SpreadsheetSortButtons;
    Freeze: typeof SpreadsheetFreezeMenu;
  };
  /** The preset formula bar, with its parts as properties: `Root`, `NameBox`, `Icon`, `Input`. */
  readonly FormulaBar: typeof FormulaBar & {
    Root: typeof SpreadsheetFormulaBarRoot;
    NameBox: typeof SpreadsheetNameBox;
    Icon: typeof SpreadsheetFormulaIcon;
    Input: typeof SpreadsheetFormulaInput;
  };
  readonly Grid: typeof SpreadsheetGrid;
  readonly StatusBar: typeof SpreadsheetStatusBar;
};
//#endregion
export {};