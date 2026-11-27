import { CALENDAR_TOOLBAR_BUTTON_CLASS } from "./styles.js";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
import { ToolbarButton } from "@kitora/collections/ui";
//#region src/ui/calendar-button.tsx
/** collections' `ToolbarButton` in the calendar's look; kit-internal, so the kits keep ONE toolbar button. */
function CalendarButton({ className, ...rest }) {
	return /* @__PURE__ */ jsx(ToolbarButton, {
		className: cn(CALENDAR_TOOLBAR_BUTTON_CLASS, className),
		...rest
	});
}
//#endregion
export { CalendarButton };
