import { ReactNode } from "react";
//#region src/ui/formula-bar.d.ts
/** The name box: shows the active cell or range, and jumps to an address typed into it (`B20`, `A1:C5`). */
export declare function SpreadsheetNameBox({ className }: {
  /** Classes for the name box input. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The formula input: the active cell's raw input (the formula, not its value), edited in place of the cell. */
export declare function SpreadsheetFormulaInput({ className }: {
  /** Classes for the formula input. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The `fx` mark between the name box and the formula input. */
export declare function SpreadsheetFormulaIcon({ className, children }: {
  /** Classes for the mark. */
  readonly className?: string;
  /**
   * What the mark shows, such as your own icon.
   * @default "fx"
   */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The bar's frame. Put the name box, icon and input in it in any order, or your own controls. */
export declare function SpreadsheetFormulaBarRoot({ className, children }: {
  /** Classes for the bar's frame. */
  readonly className?: string;
  /** The bar's parts: name box, icon, input or your own controls. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Per-part classes for the formula bar preset. */
export interface FormulaBarClassNames {
  readonly nameBox?: string;
  readonly icon?: string;
  readonly input?: string;
}
/** The preset: name box, `fx`, formula input; built only from the public parts above. */
export declare function FormulaBar({ className, classNames }: {
  /** Classes for the bar's frame. */
  readonly className?: string;
  /** Classes for the name box, icon and input. */
  readonly classNames?: FormulaBarClassNames;
}): import("react/jsx-runtime").JSX.Element;
//#endregion