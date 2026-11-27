import { WindowModality, WindowState, WindowTier } from "../core/vocabulary.js";
import { Rect } from "../core/geometry.js";
import { WindowCapabilities } from "../core/states.js";
import { WindowGuard, WindowSnapshot } from "../core/manager.js";
import { WindowChrome, WindowData } from "./context.js";
import { ReactNode } from "react";
//#region src/react/window.d.ts
/** Props of the declarative window. Uncontrolled by default; `open`, `rect` and `state` make each part controlled. */
export interface WindowProps {
  /** Stable window id; default a React `useId`. Saved layouts match by `windowKey` first, then id. */
  readonly id?: string;
  /** Single-instance and layout key (W134). */
  readonly windowKey?: string;
  /** Title shown in the title bar, taskbar and switcher; also the window's accessible name. */
  readonly title: string;
  /** Icon shown in the taskbar, dock and switcher. */
  readonly icon?: ReactNode;
  /** Application id that groups windows of one app, such as the dock's running indicator. */
  readonly app?: string;
  /** First rect (uncontrolled). With `left` and `top` given, the server renders the window in place (W118). */
  readonly defaultRect?: Partial<Rect>;
  /** Controlled normal rect; pair with `onRectChange`. */
  readonly rect?: Rect;
  /** Called when the window's normal rect changes (a move or resize), with the new rect. */
  readonly onRectChange?: (rect: Rect) => void;
  /** Controlled state; `snapped` needs `zone`. Pair with `onStateChange`. */
  readonly state?: WindowState;
  /** Snap zone id for a controlled `snapped` state. */
  readonly zone?: string;
  /** Called when the window's state changes, with the new state and the old one. */
  readonly onStateChange?: (to: WindowState, from: WindowState) => void;
  /** Controlled open; pair with `onOpenChange`. Uncontrolled when not given, starting at `defaultOpen`. */
  readonly open?: boolean;
  /**
   * Whether the window starts open when `open` is not given.
   * @default true
   */
  readonly defaultOpen?: boolean;
  /** Called when the window closes from its chrome, with `false`. */
  readonly onOpenChange?: (open: boolean) => void;
  /** A veto before the window closes from its chrome (W25): return false (or resolve false) to keep it open. */
  readonly onBeforeClose?: WindowGuard["beforeClose"];
  /** Smallest size a resize can reach, in pixels; the core's `DEFAULT_MIN_SIZE` when not given. */
  readonly minSize?: {
    readonly width: number;
    readonly height: number;
  };
  /** Largest size a resize can reach, in pixels; no limit when not given. */
  readonly maxSize?: {
    readonly width: number;
    readonly height: number;
  };
  /** Paint tier: `below` for desktop widgets, `above` for always-on-top inspectors, else `normal`. */
  readonly tier?: WindowTier;
  /** Id of the owner window: this one paints above it and closes and minimises with it. */
  readonly owner?: string;
  /**
   * W58, W59: `app` blocks the desktop until closed, `owner` blocks `owner` (a window-modal sheet). Read once, at open.
   * @default "none"
   */
  readonly modal?: WindowModality;
  /** What the window allows (move, resize, close, minimise, maximise); missing keys are allowed. */
  readonly capabilities?: Partial<WindowCapabilities>;
  /** This window's chrome; default the provider's. */
  readonly chrome?: WindowChrome;
  /** Class name for the window's frame element. */
  readonly className?: string;
  /** The window's content. */
  readonly children?: ReactNode;
}
/** A declarative window inside `<Desktop>`. */
export declare function Window(props: WindowProps): import("react/jsx-runtime").JSX.Element | null;
/** Props of the frame both window kinds render through. */
export interface WindowFrameProps {
  /** Id of the window this frame renders. */
  readonly id: string;
  /** The window's own chrome, or null for the provider's. */
  readonly chrome: WindowChrome | null;
  /** Class name for the frame element. */
  readonly className: string | undefined;
  /** What to render before the manager knows the window: the server render and the hydration pass (W118). */
  readonly draft?: WindowSnapshot<WindowData> | null;
  /** The window's content. */
  readonly children: ReactNode;
}
/**
 * One window's element. Mounted on the binding while both exist; content stays
 * mounted while the window is minimised or hidden (the binding only hides the
 * element), so its state survives (W111).
 */
export declare function WindowFrame({ id, chrome, className, draft, children }: WindowFrameProps): import("react/jsx-runtime").JSX.Element;
//#endregion