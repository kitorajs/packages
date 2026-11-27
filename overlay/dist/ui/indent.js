"use client";
import { createDrawerProviderStore } from "@kitora/primitives/core";
import { jsx } from "react/jsx-runtime";
import { Drawer } from "@kitora/primitives/react";
import { cn } from "@kitora/ui/utils";
//#region src/ui/indent.tsx
/** A new indent store: `set(id, on)`, `active()` and `subscribe()` (the primitives' `Drawer.Provider` store). */
const createIndentStore = createDrawerProviderStore;
/**
* Wrap the page (not the overlays) in this: it scales back and rounds while an indenting bottom sheet is open. It is a `Drawer.Indent`, so
* `data-active` / `data-inactive` and the live `--drawer-swipe-progress` / `--drawer-height` are Base UI's.
*/
function OverlayIndent({ className, children }) {
	return /* @__PURE__ */ jsx(Drawer.Indent, {
		"data-overlay-indent": "",
		className: cn("origin-[50%_0] bg-background transition-[scale,border-radius,translate] duration-300 ease-out motion-reduce:transition-none", "data-active:translate-y-2 data-active:scale-[0.96] data-active:overflow-hidden data-active:rounded-xl", className),
		children
	});
}
//#endregion
export { OverlayIndent, createIndentStore };
