import { WindowSnapshot } from "../core/manager.js";
import { WindowMessages } from "./messages.js";
import { WindowChrome, WindowData } from "./context.js";
import { ComponentPropsWithoutRef, ReactNode } from "react";
//#region src/react/parts.d.ts
/** Title-bar button actions (W97, W125). */
export declare const WINDOW_ACTIONS: readonly ["minimize", "maximize", "close", "fullscreen"];
/** A title-bar button action, one of `WINDOW_ACTIONS`. */
export type WindowAction = (typeof WINDOW_ACTIONS)[number];
/** The current window's snapshot and its actions, for custom chrome and content (W123). */
export declare function useWindow(): {
  id: string;
  titleId: string;
  window: WindowSnapshot<WindowData> | null;
  messages: WindowMessages;
  minimize: () => boolean;
  toggleMaximize: () => boolean;
  restore: () => boolean;
  close: () => Promise<boolean>;
  fullscreen: () => boolean;
  snap: (zone: string) => boolean;
  setAlwaysOnTop: (on: boolean) => boolean;
};
/** The title bar: dragging it moves the window, double-clicking maximises (dom layer). */
export declare function WindowTitleBar(props: ComponentPropsWithoutRef<"div">): import("react/jsx-runtime").JSX.Element;
/** An extra drag region (W124): a toolbar, or the whole top of a frameless window. */
export declare function WindowDragRegion(props: ComponentPropsWithoutRef<"div">): import("react/jsx-runtime").JSX.Element;
/** The title text. The window's dialog role is named by `aria-label` from the title (W94), so a frameless window without this part is still named. */
export declare function WindowTitle(props: Omit<ComponentPropsWithoutRef<"span">, "id" | "children">): import("react/jsx-runtime").JSX.Element;
/** The accessible name of `action` for `win` (maximise reads "Restore" while maximised). */
export declare function actionLabel(action: WindowAction, win: WindowSnapshot<WindowData>, messages: ReturnType<typeof useWindow>["messages"]): string;
/** Whether the window's capabilities allow `action`. */
export declare function actionEnabled(action: WindowAction, win: WindowSnapshot<WindowData>): boolean;
/** Props of a title-bar control. `keyshortcuts` fills `aria-keyshortcuts` (W97) once the keyboard plugin binds one. */
export interface WindowControlProps extends Omit<ComponentPropsWithoutRef<"button">, "onClick" | "type"> {
  /** What the button does; also picks its accessible name and whether it is enabled. */
  readonly action: WindowAction;
  /** Shortcut text for `aria-keyshortcuts`, such as `Alt+F4`. */
  readonly keyshortcuts?: string;
  /** The button's visible content, usually an icon. */
  readonly children?: ReactNode;
}
/** A title-bar button (W97): named from the catalog, keyboard reachable, disabled when the window cannot do it. */
export declare function WindowControl({ action, keyshortcuts, children, ...rest }: WindowControlProps): import("react/jsx-runtime").JSX.Element | null;
/** The default chrome: a title bar with the title and minimise, maximise and close, unstyled. */
export declare const HEADLESS_CHROME: WindowChrome;
/** No chrome at all (W124): the content draws everything and marks its own `WindowDragRegion`. */
export declare const FRAMELESS_CHROME: WindowChrome;
//#endregion