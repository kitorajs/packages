//#region src/dom/close-watcher.ts
/** Is `win` an Android browser? Read from the user agent, as Base UI does. */
function isAndroid(win) {
	return /android/i.test(win.navigator?.userAgent ?? "");
}
function constructorOf(win) {
	const candidate = Reflect.get(win, "CloseWatcher");
	return typeof candidate === "function" ? candidate : null;
}
/**
* Does a close request reach this window through a `CloseWatcher`? True on Android where the constructor exists (Chromium 120 and up).
* Everywhere else the close request is Escape (the dismiss layers listen to it) or there is none, and nothing here is created.
*/
function closeWatcherSupported(win) {
	return isAndroid(win) && constructorOf(win) !== null;
}
/**
* Creates a close watcher on `win` that calls `onClose` with the `close` event. Returns what destroys it, or `null` when the platform has
* none (see `closeWatcherSupported`) or refused to create one (a window that is not fully active). The browser destroys a watcher when it
* fires, so a layer that stays open after a request creates a new one.
*/
function createCloseWatcher(win, onClose) {
	if (!closeWatcherSupported(win)) return null;
	const Constructor = constructorOf(win);
	if (!Constructor) return null;
	let watcher;
	try {
		watcher = new Constructor();
	} catch {
		return null;
	}
	watcher.addEventListener("close", onClose);
	return () => {
		watcher.removeEventListener("close", onClose);
		watcher.destroy();
	};
}
//#endregion
export { closeWatcherSupported, createCloseWatcher, isAndroid };
