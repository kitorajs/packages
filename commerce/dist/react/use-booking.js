"use client";
import { monthGrid } from "../core/timezone.js";
import { firstOfMonth, monthOf } from "../core/booking.js";
import { errorMessage } from "../core/adapters.js";
import { useCommerceSettings } from "./context.js";
import { useCallback, useMemo, useState } from "react";
import { useSlotPicker } from "@kitora/pickers/react";
//#region src/react/use-booking.ts
/** A weekday index as the pickers' `Weekday`, wrapped into 0–6. */
const asWeekday = (n) => {
	const w = (Math.trunc(n) % 7 + 7) % 7;
	return w === 1 || w === 2 || w === 3 || w === 4 || w === 5 || w === 6 ? w : 0;
};
/** The booking widget's state: month, days, slots, the chosen slot and zone, and `book()` with its pending, error and confirmation states. */
function useBooking(options) {
	const { now, locale } = useCommerceSettings();
	const { adapter } = options;
	const source = useMemo(() => ({ load: (range) => adapter.availability(range) }), [adapter]);
	const weekStartsOn = options.weekStartsOn ?? 0;
	const { onMonthChange } = options;
	const picker = useSlotPicker({
		availability: source,
		durations: options.durations ?? [30],
		duration: options.duration,
		defaultDuration: options.defaultDuration,
		onDurationChange: options.onDurationChange,
		timeZone: options.timeZone,
		defaultTimeZone: options.defaultTimeZone,
		onTimeZoneChange: options.onTimeZoneChange,
		date: options.date,
		defaultDate: options.defaultDate,
		onDateChange: options.onDateChange,
		month: options.month && firstOfMonth(options.month),
		defaultMonth: options.defaultMonth && firstOfMonth(options.defaultMonth),
		onMonthChange: onMonthChange && ((m) => onMonthChange(monthOf(m))),
		rules: options.rules,
		weekStartsOn: asWeekday(weekStartsOn),
		locale,
		now: now === Date.now ? void 0 : now,
		layout: "month"
	});
	const month = monthOf(picker.page);
	const grid = useMemo(() => monthGrid(month.year, month.month, weekStartsOn), [
		month.year,
		month.month,
		weekStartsOn
	]);
	const [booking, setBooking] = useState(null);
	const [pending, setPending] = useState(false);
	const [bookError, setBookError] = useState(null);
	const { slot, duration, timeZone, selectSlot, refresh } = picker;
	const { onBooked } = options;
	const book = useCallback(async (invitee) => {
		if (!slot) return null;
		setPending(true);
		setBookError(null);
		try {
			const result = await adapter.book({
				slot: {
					start: slot.start,
					end: slot.end
				},
				duration,
				timeZone,
				...invitee
			});
			setBooking(result);
			onBooked?.(result);
			return result;
		} catch (e) {
			setBookError(errorMessage(e));
			selectSlot(null);
			refresh();
			return null;
		} finally {
			setPending(false);
		}
	}, [
		slot,
		adapter,
		duration,
		timeZone,
		onBooked,
		selectSlot,
		refresh
	]);
	return {
		/** The slot picker underneath, for `SlotPicker` parts (`Booking.Calendar`, `.Slots`, `.TimeZone`, `.Durations` draw it). */
		picker,
		durations: picker.durations,
		duration,
		setDuration: picker.setDuration,
		timeZone,
		setTimeZone: (zone) => {
			picker.setTimeZone(zone);
			selectSlot(null);
		},
		today: picker.today,
		weekStartsOn,
		month,
		grid,
		prevMonth: picker.prev,
		nextMonth: picker.next,
		canGoBack: picker.canPrev,
		isAvailable: picker.isAvailable,
		loading: picker.loading,
		loadError: picker.loadError === null ? null : errorMessage(picker.loadError),
		date: picker.date,
		selectDate: picker.selectDate,
		slots: picker.slots,
		slot,
		selectSlot,
		book,
		pending,
		bookError,
		booking,
		reset: () => {
			setBooking(null);
			selectSlot(null);
			picker.selectDate(null);
		}
	};
}
//#endregion
export { useBooking };
