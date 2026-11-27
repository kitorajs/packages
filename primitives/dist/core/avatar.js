//#region src/core/avatar.ts
/**
* The status after `event`. A `load`, `error` or `complete` only counts while `loading`: it belongs to a
* loader that a new source (or no source) has already replaced otherwise, so it is ignored.
*/
function nextImageLoadingStatus(status, event) {
	switch (event.type) {
		case "source": return event.src ? "loading" : "error";
		case "load": return status === "loading" ? "loaded" : status;
		case "error": return status === "loading" ? "error" : status;
		case "complete": return status === "loading" ? event.naturalWidth > 0 ? "loaded" : "error" : status;
	}
}
/** The image element is shown only once it has loaded. */
function isAvatarImageVisible(status) {
	return status === "loaded";
}
/**
* The fallback is shown while the image has not loaded, once its `delay` has passed. The delay exists so a
* fast image does not flash the fallback first; `delay` is `undefined` for "no delay".
*/
function isAvatarFallbackVisible(status, delayPassed) {
	return status !== "loaded" && delayPassed;
}
//#endregion
export { isAvatarFallbackVisible, isAvatarImageVisible, nextImageLoadingStatus };
