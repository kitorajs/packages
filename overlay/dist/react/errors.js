//#region src/react/errors.ts
/**
* Where a rejected close goes when nobody awaits it (a renderer's dismiss, a
* Close button). The stack rejects only on a configuration error (a guard threw,
* a confirm was asked with no confirmer), so it must surface as an uncaught
* error rather than be swallowed. `reportError` is not in every environment
* (jsdom lacks it), so rethrow from a microtask, which every runtime reports.
*/
function rethrowAsync(error) {
	queueMicrotask(() => {
		throw error;
	});
}
//#endregion
export { rethrowAsync };
