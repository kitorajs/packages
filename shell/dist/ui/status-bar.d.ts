import { StatusTone } from "../core/format.js";
import { ReactNode } from "react";
//#region src/ui/status-bar.d.ts
interface PartProps {
  /** The part's content. */
  readonly children?: ReactNode;
  /** Extra classes on the part. */
  readonly className?: string;
}
/** The bar itself: a 24 px `contentinfo` strip along the bottom of the shell. */
declare function StatusRoot({ children, className, label }: PartProps & {
  /** The landmark's accessible name. @default "Status" */
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The bar's leading items; takes the free space. */
declare function StatusStart({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The bar's trailing items. */
declare function StatusEnd({ children, className }: PartProps): import("react/jsx-runtime").JSX.Element;
export interface StatusItemProps {
  /** The item's text (truncated when it does not fit). */
  readonly children: ReactNode;
  /** Draws a colored dot before the content. */
  readonly tone?: StatusTone;
  /** An icon before the content. */
  readonly icon?: ReactNode;
  /** Makes the item a button. */
  readonly onClick?: () => void;
  /** Tooltip and accessible description. */
  readonly title?: string;
  /** Extra classes on the item. */
  readonly className?: string;
}
/** One status bar item: a button when it has `onClick`, plain text otherwise, with an optional tone dot and icon. */
export declare function StatusItem({ children, tone, icon, onClick, title, className }: StatusItemProps): import("react/jsx-runtime").JSX.Element;
/** The status bar compound parts. */
export declare const StatusBar: {
  readonly Root: typeof StatusRoot;
  readonly Start: typeof StatusStart;
  readonly End: typeof StatusEnd;
  readonly Item: typeof StatusItem;
};
/** The preset status bar: items at both ends of the strip along the bottom of the shell. */
export declare function ShellStatusBar({ start, end, label, className, classNames }: {
  /** Items at the leading end. */
  readonly start?: ReactNode;
  /** Items at the trailing end. */
  readonly end?: ReactNode;
  /** The landmark's accessible name; unset, `StatusBar.Root` names it "Status". */
  readonly label?: string;
  /** Extra classes on the bar. */
  readonly className?: string;
  /** Extra classes on the bar and its two ends. @default {} */
  readonly classNames?: Partial<Record<"root" | "start" | "end", string>>;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};