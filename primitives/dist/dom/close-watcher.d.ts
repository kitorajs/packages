//#region src/dom/close-watcher.d.ts
/** Is `win` an Android browser? Read from the user agent, as Base UI does. */
export declare function isAndroid(win: Window): boolean;
/**
 * Does a close request reach this window through a `CloseWatcher`? True on Android where the constructor exists (Chromium 120 and up).
 * Everywhere else the close request is Escape (the dismiss layers listen to it) or there is none, and nothing here is created.
 */
export declare function closeWatcherSupported(win: Window): boolean;
/**
 * Creates a close watcher on `win` that calls `onClose` with the `close` event. Returns what destroys it, or `null` when the platform has
 * none (see `closeWatcherSupported`) or refused to create one (a window that is not fully active). The browser destroys a watcher when it
 * fires, so a layer that stays open after a request creates a new one.
 */
export declare function createCloseWatcher(win: Window, onClose: (event: Event) => void): (() => void) | null;
//#endregion