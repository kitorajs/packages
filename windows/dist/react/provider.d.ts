import { TextDirection } from "../core/vocabulary.js";
import { Rect } from "../core/geometry.js";
import { WindowManager, WindowManagerOptions, WindowSpec } from "../core/manager.js";
import { WindowMessages } from "./messages.js";
import { MobileFallback } from "./surface.js";
import { WindowChrome, WindowData } from "./context.js";
import { ReactNode } from "react";
//#region src/react/provider.d.ts
/** Bounds the manager starts with before `<Desktop>` measures its element: what the server renders against (W118). */
export declare const SSR_BOUNDS: Rect;
/** Provider props. Pass a `manager` to share one with non-React code; otherwise one is created from `options`. */
export interface WindowsProviderProps {
  /** An existing manager to use, so non-React code can share it. Read once; without it the provider creates one. */
  readonly manager?: WindowManager<WindowData>;
  /** Options for the created manager; `bounds` defaults to `SSR_BOUNDS` until the desktop is measured. Read once. */
  readonly options?: Partial<WindowManagerOptions>;
  /**
   * Reading direction (W108), passed to the created manager.
   * @default "ltr"
   */
  readonly dir?: TextDirection;
  /** The chrome every window gets unless it names its own; default the headless one. */
  readonly chrome?: WindowChrome;
  /** Overrides for the accessible names and labels; missing keys fall back to `DEFAULT_WINDOW_MESSAGES`. */
  readonly messages?: Partial<WindowMessages>;
  /**
   * Below this breakpoint windows render as an overlay surface instead (W107). Default
   * `DEFAULT_MOBILE_FALLBACK` (full screen below `sm`); `null` keeps the desktop at every width. Read once.
   */
  readonly mobile?: MobileFallback | null;
  /** The desktop and anything else that uses the windows. */
  readonly children: ReactNode;
}
/** Provides one desktop's manager to `<Desktop>`, `<Window>`, the hooks and the ui parts. */
export declare function WindowsProvider({ manager: given, options, dir, chrome, messages, mobile, children }: WindowsProviderProps): import("react/jsx-runtime").JSX.Element;
/** What `openWindow` takes: a window spec without `data`, plus what to show in it (W130, W131). */
export interface OpenWindowOptions<TResult> extends Omit<WindowSpec<WindowData>, "data"> {
  /** React content; a function gets the handle, so the content can close its window with a result. */
  readonly content?: ReactNode | ((handle: WindowHandle<TResult>) => ReactNode);
  /** A URL shown in an iframe filling the window (W131). */
  readonly url?: string;
  /**
   * The URL iframe's `sandbox` tokens (space-separated, e.g. `"allow-scripts allow-forms"`; `""` applies every
   * restriction). Only read with `url`. Default: undefined, which renders NO sandbox attribute, because a URL window
   * is meant to show an arbitrary site as-is and most real sites break inside a sandbox (an opaque origin loses its
   * cookies, storage and same-origin requests, and without `allow-scripts` nothing runs). Set it when the URL is
   * untrusted content you want to contain.
   */
  readonly sandbox?: string;
  /** A DOM element moved into the window (W131); it is detached again when the window closes. */
  readonly element?: HTMLElement;
  readonly icon?: ReactNode;
  readonly app?: string | null;
  readonly chrome?: WindowChrome;
  readonly className?: string;
}
/** An imperatively opened window (W129), like an overlay ticket: act on it, and await what it closed with. */
export interface WindowHandle<TResult> {
  readonly id: string;
  /** Resolves when the window closes: with the value given to `close`, or undefined when closed another way. */
  readonly result: Promise<TResult | undefined>;
  /** Closes the window (guards still apply) and settles `result` with `value`. */
  close(value?: TResult): Promise<boolean>;
  focus(): void;
  minimize(): void;
  maximize(): void;
  restore(): void;
}
/** The imperative API (W129): open windows from event handlers, plus the desktop-wide commands (W70, W71, W77). */
export interface WindowsApi {
  open<TResult = unknown>(options: OpenWindowOptions<TResult>): WindowHandle<TResult>;
  focus(id: string): void;
  minimize(id: string): void;
  maximize(id: string): void;
  restore(id: string): void;
  close(id: string): Promise<boolean>;
  cascade(): void;
  tile(mode?: "grid" | "columns" | "rows"): void;
  showDesktop(): void;
  readonly manager: WindowManager<WindowData>;
}
/** Opens a window on `manager` with React, URL or element content; the provider of `manager` renders it. */
export declare function openWindow<TResult = unknown>(manager: WindowManager<WindowData>, options: OpenWindowOptions<TResult>): WindowHandle<TResult>;
/** The imperative API bound to the nearest provider. */
export declare function useWindows(): WindowsApi;
//#endregion