import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/fields/sticky-bar.tsx
/** When the bar sticks: below `md` only (default), or at every width. */
const STICKY_BAR_MODES = ["mobile", "always"];
const STUCK = "sticky bottom-0 z-20 -mx-3 border-t border-border bg-background/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur supports-[backdrop-filter]:bg-background/80";
const UNSTUCK_FROM_MD = "md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:pt-0 md:pb-0 md:backdrop-blur-none";
/** The form's action row (`Form.Submit`, a cancel link, a status line) pinned to the bottom on phones. */
function FormStickyBar({ children, sticky = "mobile", className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "form-sticky-bar",
		"data-sticky": sticky,
		className: cn("flex items-center justify-end gap-2", STUCK, sticky === "mobile" && UNSTUCK_FROM_MD, className),
		children
	});
}
//#endregion
export { FormStickyBar, STICKY_BAR_MODES };
