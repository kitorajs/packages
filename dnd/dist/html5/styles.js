import { hasDom } from "../dom/env.js";
//#region src/html5/styles.ts
/** On the target under a native drag: `accept` (the engine is over it) or `reject` (it refused the drag). */
const NATIVE_TARGET_ATTR = "data-dnd-native";
/** On the root element while a bridge drag is live: `inbound` or `outbound`. Style "files are being dragged over the page" from it. */
const NATIVE_ACTIVE_ATTR = "data-dnd-native-active";
/** On an element registered with `nativeDraggable`; its value is the draggable id. */
const NATIVE_SOURCE_ATTR = "data-dnd-native-source";
const STYLE_ID = "dnd-kit-html5-style";
const NATIVE_CSS = `
[${NATIVE_TARGET_ATTR}="reject"] { outline: 2px dashed var(--dnd-reject-color, #d92d20); outline-offset: -2px; }
@media (forced-colors: active) {
  [${NATIVE_TARGET_ATTR}="reject"] { outline-color: GrayText; }
}
`;
/** Adds the bridge's default rule to `doc` once; a no-op on a server. */
function ensureNativeStyle(doc = hasDom() ? document : null) {
	if (!doc || doc.getElementById(STYLE_ID)) return;
	const style = doc.createElement("style");
	style.id = STYLE_ID;
	style.textContent = NATIVE_CSS;
	doc.head.append(style);
}
//#endregion
export { NATIVE_ACTIVE_ATTR, NATIVE_SOURCE_ATTR, NATIVE_TARGET_ATTR, ensureNativeStyle };
