import { ReactNode } from "react";
//#region src/ui/toolbar.d.ts
export interface ToolButtonProps {
  /** Accessible name and tooltip text. */
  readonly label: string;
  /** The key combination shown after the label in the tooltip, such as `Ctrl+B`. */
  readonly shortcut?: string;
  /** Whether the button shows as on (`aria-pressed`), for toggles like bold. */
  readonly pressed?: boolean;
  /** Whether the button is disabled. */
  readonly disabled?: boolean;
  /** Called when the button is pressed. */
  readonly onClick: () => void;
  /** Classes for the button. */
  readonly className?: string;
  /** The button's content, usually an icon. */
  readonly children: ReactNode;
}
/** A toolbar button that never takes focus from the grid (mousedown is cancelled). Use it for your own actions. */
export declare function SpreadsheetToolButton({ label, shortcut, pressed, disabled, onClick, className, children }: ToolButtonProps): import("react/jsx-runtime").JSX.Element;
/** A thin vertical rule between toolbar groups. */
export declare function SpreadsheetToolbarSeparator({ className }: {
  /** Classes for the rule. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Undo and redo. */
export declare function SpreadsheetHistoryButtons(): import("react/jsx-runtime").JSX.Element;
/** Bold and italic, pressed when the active cell has them. */
export declare function SpreadsheetStyleButtons(): import("react/jsx-runtime").JSX.Element;
/** Left, center and right alignment; pressing the current one clears it. */
export declare function SpreadsheetAlignButtons(): import("react/jsx-runtime").JSX.Element;
/** The number formats (general, number, currency, percent, date) and the decimals steppers. */
export declare function SpreadsheetNumberFormatButtons({ decimals }: {
  /**
   * Whether the fewer / more decimals steppers show after the formats.
   * @default true
   */
  readonly decimals?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Sort A to Z and Z to A by the active column. */
export declare function SpreadsheetSortButtons(): import("react/jsx-runtime").JSX.Element;
/** The freeze panes menu (rows and columns). Focus returns to the grid when an item is chosen. */
export declare function SpreadsheetFreezeMenu(): import("react/jsx-runtime").JSX.Element;
/** The toolbar's frame (`role="toolbar"`). Fill it with the groups above, separators and your own buttons. */
export declare function SpreadsheetToolbarRoot({ className, label, children }: {
  /** Classes for the toolbar's frame. */
  readonly className?: string;
  /**
   * Accessible name of the toolbar.
   * @default "Formatting"
   */
  readonly label?: string;
  /** The toolbar's groups, separators and buttons. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The preset toolbar: every group, separated, then `children` (extra controls). Built only from the public parts above. */
export declare function SpreadsheetToolbar({ className, children }: {
  /** Classes for the toolbar's frame. */
  readonly className?: string;
  /** Extra controls placed after the built-in groups. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion