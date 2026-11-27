//#region src/react/number-field/browser.ts
function userAgent() {
	return typeof navigator === "undefined" ? "" : navigator.userAgent;
}
/** Safari and every iOS browser (all WebKit). Chromium-based browsers carry a Safari token too, so they are told apart by theirs. */
function isWebKit() {
	const ua = userAgent();
	if (/iPhone|iPad|iPod/.test(ua)) return true;
	return /AppleWebKit/i.test(ua) && /Safari\//.test(ua) && !/Chrom(e|ium)|Edg|OPR|Android/i.test(ua);
}
function isFirefox() {
	return /Firefox/i.test(userAgent());
}
//#endregion
export { isFirefox, isWebKit };
