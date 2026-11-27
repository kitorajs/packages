import { WindowSnapshot } from "../core/manager.js";
import { WindowData } from "../react/context.js";
import "../react/index.js";
import { KeyboardEvent, ReactNode } from "react";
//#region src/ui/taskbar.d.ts
/** What a taskbar button's click does to its window (W65). Exported for the dock and for tests. */
export declare function taskbarToggle(win: WindowSnapshot<WindowData>, api: {
  focus(id: string): void;
  minimize(id: string): void;
}): void;
/**
 * Moves focus between a toolbar's buttons with the arrow keys, Home and End (the toolbar pattern).
 * `container` holds the buttons; default the element the handler is on (a wrapper around them),
 * or pass the toolbar when the handler sits on each button.
 */
export declare function rovingKeys(e: KeyboardEvent<HTMLElement>, selector: string, container?: HTMLElement): void;
export interface TaskbarProps {
  /** Left of the window buttons: a start button, a search box. */
  readonly start?: ReactNode;
  /** Right of the window buttons: a clock, status icons. */
  readonly tray?: ReactNode;
  /**
   * Whether titles show next to icons; false = icons only, titles kept as accessible names.
   * @default true
   */
  readonly labels?: boolean;
  /**
   * Whether the "show desktop" sliver shows at the far end (W77).
   * @default true
   */
  readonly peek?: boolean;
  /** Class name for the taskbar element. */
  readonly className?: string;
}
/** One button per top-level window (owned windows ride with their owner, as on the OSes). */
export declare function Taskbar({ start, tray, labels, peek, className }: TaskbarProps): import("react/jsx-runtime").JSX.Element;
//#endregion