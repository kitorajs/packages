import { Rect } from "../core/geometry.js";
import { WindowManager, WindowSnapshot } from "../core/manager.js";
import { DesktopBinding } from "../dom/desktop.js";
import "../dom/index.js";
import { WindowMessages } from "./messages.js";
import { FocusReturnFlag } from "./stack.js";
import { WindowSurface } from "./surface.js";
import { ReactNode, useEffect } from "react";
import { OverlayStack } from "@kitora/overlay";
//#region src/react/context.d.ts
/**
 * What the React layer keeps in each window's `data`: presentation only, so a
 * taskbar or dock can show the window without knowing who opened it. `app`
 * groups windows of one application (the dock's running indicator, W66).
 */
export interface WindowData {
  readonly icon: ReactNode;
  readonly app: string | null;
}
/** The props a chrome renderer gets: the window, the id of its title element, and the content to wrap. */
export interface WindowChromeProps {
  /** Snapshot of the window being drawn. */
  readonly window: WindowSnapshot<WindowData>;
  /** Id to put on the title element, so the window's dialog role can point at it. */
  readonly titleId: string;
  /** The window's content, to render inside the chrome. */
  readonly children: ReactNode;
}
/**
 * One chrome (W120–W125): how a window's frame looks. `className` goes on the
 * frame element the React layer owns (role, ref, the binding's attributes);
 * `render` draws everything inside it. The ui layer ships the presets; a host
 * writes its own from the headless parts (W123).
 */
export interface WindowChrome {
  readonly name: string;
  readonly className?: string;
  render(props: WindowChromeProps): ReactNode;
}
/** Imperatively opened content, kept by the provider until the window closes (W129–W131). */
export interface ContentEntry {
  readonly id: string;
  readonly node: ReactNode;
  readonly chrome: WindowChrome | null;
  readonly className: string | undefined;
}
/** The provider's context. Stable except when the binding attaches or detaches, or the imperative content changes. */
export interface WindowsContextValue {
  readonly manager: WindowManager<WindowData>;
  readonly binding: DesktopBinding | null;
  readonly messages: WindowMessages;
  readonly chrome: WindowChrome;
  readonly content: readonly ContentEntry[];
  /** Called by `<Desktop>` with its binding (or null on unmount). */
  readonly setBinding: (binding: DesktopBinding | null) => void;
  /** StrictMode-safe registration of a declarative window: opens on first retain, closes (forced) when released and not re-retained. */
  readonly retain: (id: string, open: () => void) => () => void;
  /** Where a minimised window flies to (W68): the taskbar or dock button of `id`. Returns the unregister. */
  readonly registerTarget: (id: string, el: HTMLElement) => () => void;
  readonly target: (id: string) => HTMLElement | null;
  /** The last frame each window showed, kept after it hides so the minimise and close animations know where it was. */
  readonly lastFrames: Map<string, Rect>;
  /** The overlay stack modal windows join (W58, W59): the `OverlayProvider`'s, else the desktop's own. */
  readonly stack: OverlayStack;
  /** How windows render right now (W107): on the desktop, or as a mobile overlay surface. */
  readonly surface: WindowSurface;
  /** Set while a closing window returns focus to its opener (W95). */
  readonly focusReturn: FocusReturnFlag;
}
/** The provider's context; throws outside one, since every part needs the manager. */
export declare function useWindowsContext(): WindowsContextValue;
/** The window a chrome or headless part sits in. */
export interface WindowFrameValue {
  readonly id: string;
  readonly titleId: string;
}
/** `useLayoutEffect` in the browser, `useEffect` on the server (no warning, nothing runs there). */
export declare const useIsomorphicLayoutEffect: typeof useEffect;
//#endregion