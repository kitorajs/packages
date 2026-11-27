import { EventCalendarNext, EventCalendarPrev, EventCalendarRoot, EventCalendarStep, EventCalendarTitle, EventCalendarToday, EventCalendarToolbarPart, EventCalendarViewPart, EventCalendarViewSwitcher } from "./calendar.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/event-calendar.tsx
function EventCalendarPreset({ toolbarExtra, hideToolbar, classNames, ...root }) {
	return /* @__PURE__ */ jsxs(EventCalendarRoot, {
		...root,
		classNames,
		children: [hideToolbar ? null : /* @__PURE__ */ jsx(EventCalendarToolbarPart, {
			extra: toolbarExtra,
			className: classNames?.toolbar
		}), /* @__PURE__ */ jsx(EventCalendarViewPart, { className: classNames?.body })]
	});
}
/** The preset calendar, carrying its parts: `EventCalendar.Root`, `.Toolbar`, `.Today`, `.Step`, `.Prev`, `.Next`, `.Title`, `.ViewSwitcher`, `.View`. */
const EventCalendar = Object.assign(EventCalendarPreset, {
	Root: EventCalendarRoot,
	Toolbar: EventCalendarToolbarPart,
	Today: EventCalendarToday,
	Step: EventCalendarStep,
	Prev: EventCalendarPrev,
	Next: EventCalendarNext,
	Title: EventCalendarTitle,
	ViewSwitcher: EventCalendarViewSwitcher,
	View: EventCalendarViewPart
});
//#endregion
export { EventCalendar };
