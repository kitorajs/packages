import { DesktopSnapshot, WindowManager, WindowSnapshot } from "../core/manager.js";
import { WindowData } from "./context.js";
//#region src/react/hooks.d.ts
/** The provider's manager, for code that drives it directly. */
export declare function useWindowManager(): WindowManager<WindowData>;
/** The whole desktop snapshot; re-renders on every change. Prefer `useWindowSnapshot` for one window. */
export declare function useDesktopSnapshot(): DesktopSnapshot<WindowData>;
/** One window's snapshot, or null when it is not open; re-renders only when that window changes (W116). */
export declare function useWindowSnapshot(id: string): WindowSnapshot<WindowData> | null;
/**
 * One window's snapshot for RENDERING: like `useWindowSnapshot`, but the value
 * stays the same object while only painted geometry changed, so the window's
 * chrome and content do not re-render on a move commit elsewhere or a z-index
 * renumbering. Its `frame`, `rect` and `z` may be stale: read live geometry
 * from the manager (`frameOf`, `zIndex`), never from this.
 */
export declare function useWindowView(id: string): WindowSnapshot<WindowData> | null;
/** Every open window in open order, with the focused one marked: the window list API (W72). */
export declare function useWindowList(): readonly WindowSnapshot<WindowData>[];
//#endregion