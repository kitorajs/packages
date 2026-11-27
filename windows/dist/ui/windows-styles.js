import { WINDOWS_UI_CSS, WINDOWS_UI_STYLE_HREF } from "./styles.js";
import { jsx } from "react/jsx-runtime";
//#region src/ui/windows-styles.tsx
/** Puts the windows ui stylesheet into the document head once; render it anywhere, as often as needed. */
function WindowsStyles() {
	return /* @__PURE__ */ jsx("style", {
		href: WINDOWS_UI_STYLE_HREF,
		precedence: "default",
		children: WINDOWS_UI_CSS
	});
}
//#endregion
export { WindowsStyles };
