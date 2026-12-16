"use client";
import { formatInZone } from "../core/timezone.js";
import { COMMON_TIME_ZONES } from "../dom/environment.js";
import { useCommerceSettings } from "../react/context.js";
import { useBooking } from "../react/use-booking.js";
import { FieldRow, INPUT_CLASS } from "./shared.js";
import { createContext, useContext, useId, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { ArrowLeft, CalendarCheck, Clock, Globe, Video } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { Input } from "@kitora/ui/input";
import { TruncatedText } from "@kitora/ui/truncate";
import { SlotPicker } from "@kitora/pickers/ui";
import { Textarea } from "@kitora/ui/textarea";
//#region src/ui/booking.tsx
const BookingContext = /* @__PURE__ */ createContext(null);
/** The `BookingApi` shared by the nearest `Booking.Root`; throws outside one. Use it in your own booking parts. */
function useBookingContext() {
	const api = useContext(BookingContext);
	if (!api) throw new Error("Booking parts must sit inside <Booking.Root>");
	return api;
}
function BookingFrame({ api, children, className }) {
	return /* @__PURE__ */ jsx(BookingContext.Provider, {
		value: api,
		children: /* @__PURE__ */ jsx(SlotPicker.Provider, {
			state: api.picker,
			children: /* @__PURE__ */ jsx("div", {
				"data-stage": api.booking ? "booked" : api.slot ? "details" : "pick",
				className,
				children
			})
		})
	});
}
function OwnedBookingRoot({ children, className, ...options }) {
	const api = useBooking(options);
	return /* @__PURE__ */ jsx(BookingFrame, {
		api,
		className,
		children
	});
}
/** The booking root: shares a `BookingApi` with the parts inside, from the `booking` you pass or from its own `useBooking`. */
function Root(props) {
	if (props.booking) return /* @__PURE__ */ jsx(BookingFrame, {
		api: props.booking,
		className: props.className,
		children: props.children
	});
	return /* @__PURE__ */ jsx(OwnedBookingRoot, { ...props });
}
/** "30 min", "1 h", "1 h 30". */
function formatDuration(minutes) {
	if (minutes < 60) return `${minutes} min`;
	const h = Math.floor(minutes / 60);
	const m = minutes % 60;
	return m ? `${h} h ${m}` : `${h} h`;
}
/** The meeting-length picker of a booking, shown when there is more than one duration. */
function Durations({ className }) {
	return /* @__PURE__ */ jsx(SlotPicker.Durations, { className });
}
/** The month: the pickers calendar on the booking's slot picker, with the loading line under it. */
function Calendar({ className, classNames }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-2", className, classNames?.root),
		children: [/* @__PURE__ */ jsx(SlotPicker.Calendar, { classNames: {
			header: classNames?.header,
			grid: classNames?.grid,
			day: classNames?.day
		} }), /* @__PURE__ */ jsx(SlotPicker.Status, {})]
	});
}
/** A city label for a zone: "America/New_York" → "New York". */
function zoneCity(zone) {
	return (zone.split("/").pop() ?? zone).replaceAll("_", " ");
}
/** The viewer's zone: the pickers `TimeZonePicker`, offering `zones` (a short common list by default). */
function TimeZone({ zones = COMMON_TIME_ZONES, className }) {
	return /* @__PURE__ */ jsx(SlotPicker.ZoneSelect, {
		zones,
		className: cn("w-full justify-between", className)
	});
}
/** The chosen day's free start times of a booking; picking one moves on to the form. */
function Slots({ className, classNames, grouped = false, renderSlot, empty }) {
	return /* @__PURE__ */ jsx(SlotPicker.Slots, {
		className,
		classNames,
		grouped,
		renderSlot,
		empty
	});
}
/** The chosen slot as one line: "Tue, Mar 4 · 9:00 – 9:30 AM". */
function useSlotLabel() {
	const b = useBookingContext();
	const { locale } = useCommerceSettings();
	return (slot) => {
		return `${formatInZone(slot.start, b.timeZone, {
			weekday: "short",
			month: "short",
			day: "numeric"
		}, locale)} · ${`${formatInZone(slot.start, b.timeZone, {
			hour: "numeric",
			minute: "2-digit"
		}, locale)} – ${formatInZone(slot.end, b.timeZone, {
			hour: "numeric",
			minute: "2-digit"
		}, locale)}`}`;
	};
}
/** The invitee's details form of a booking, shown once a slot is chosen; submitting books the slot. */
function Form({ className, submitLabel = "Schedule event" }) {
	const b = useBookingContext();
	const slotLabel = useSlotLabel();
	const [values, setValues] = useState({
		name: "",
		email: "",
		notes: ""
	});
	const [tried, setTried] = useState(false);
	const base = useId();
	if (!b.slot) return null;
	const errors = {
		name: values.name.trim() ? null : "Required",
		email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) ? null : "Enter a valid email"
	};
	const submit = (e) => {
		e.preventDefault();
		setTried(true);
		if (errors.name || errors.email) return;
		b.book({
			name: values.name.trim(),
			email: values.email.trim(),
			notes: values.notes.trim() || void 0
		});
	};
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: submit,
		noValidate: true,
		"aria-label": "Your details",
		className: cn("flex flex-col gap-2.5", className),
		children: [
			/* @__PURE__ */ jsxs(Button, {
				type: "button",
				variant: "ghost",
				size: "xs",
				onClick: () => b.selectSlot(null),
				className: "w-fit text-[12px] text-muted-foreground",
				children: [/* @__PURE__ */ jsx(ArrowLeft, {}), " Change time"]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "rounded-md border bg-muted/40 px-2.5 py-1.5 text-[12px] font-medium tabular-nums",
				children: slotLabel(b.slot)
			}),
			/* @__PURE__ */ jsx(FieldRow, {
				label: "Name",
				htmlFor: `${base}-name`,
				error: tried ? errors.name : null,
				children: /* @__PURE__ */ jsx(Input, {
					id: `${base}-name`,
					autoComplete: "name",
					value: values.name,
					"aria-invalid": tried && errors.name ? true : void 0,
					onChange: (e) => setValues({
						...values,
						name: e.target.value
					}),
					className: INPUT_CLASS
				})
			}),
			/* @__PURE__ */ jsx(FieldRow, {
				label: "Email",
				htmlFor: `${base}-email`,
				error: tried ? errors.email : null,
				children: /* @__PURE__ */ jsx(Input, {
					id: `${base}-email`,
					type: "email",
					autoComplete: "email",
					value: values.email,
					"aria-invalid": tried && errors.email ? true : void 0,
					onChange: (e) => setValues({
						...values,
						email: e.target.value
					}),
					className: INPUT_CLASS
				})
			}),
			/* @__PURE__ */ jsx(FieldRow, {
				label: "Anything to prepare? (optional)",
				htmlFor: `${base}-notes`,
				children: /* @__PURE__ */ jsx(Textarea, {
					id: `${base}-notes`,
					rows: 3,
					value: values.notes,
					onChange: (e) => setValues({
						...values,
						notes: e.target.value
					}),
					className: "min-h-0 px-2 py-1 text-[13px] md:text-[13px]"
				})
			}),
			b.bookError ? /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-[12px] text-destructive",
				children: b.bookError
			}) : null,
			/* @__PURE__ */ jsx(Button, {
				type: "submit",
				size: "sm",
				disabled: b.pending,
				children: b.pending ? "Scheduling…" : submitLabel
			})
		]
	});
}
/** The confirmation of a booking, shown once it is booked, with the time, zone and location. */
function Confirmation({ className, title = "You are scheduled" }) {
	const b = useBookingContext();
	const slotLabel = useSlotLabel();
	if (!b.booking) return null;
	return /* @__PURE__ */ jsxs("div", {
		role: "status",
		className: cn("flex flex-col items-center gap-2 py-6 text-center", className),
		children: [
			/* @__PURE__ */ jsx(CalendarCheck, {
				className: "size-7 text-emerald-600 dark:text-emerald-400",
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-[15px] font-semibold",
				children: title
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "text-[12px] text-muted-foreground",
				children: [
					"An invitation is on its way to ",
					b.booking.email,
					"."
				]
			}),
			/* @__PURE__ */ jsxs("dl", {
				className: "mt-1 flex flex-col gap-1 rounded-lg border px-3 py-2 text-left text-[12px]",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ jsx(Clock, {
							className: "size-3.5 text-muted-foreground",
							"aria-hidden": true
						}), /* @__PURE__ */ jsx("dd", {
							className: "tabular-nums",
							children: slotLabel(b.booking.slot)
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ jsx(Globe, {
							className: "size-3.5 text-muted-foreground",
							"aria-hidden": true
						}), /* @__PURE__ */ jsxs("dd", { children: [zoneCity(b.booking.timeZone), " time"] })]
					}),
					b.booking.location ? /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ jsx(Video, {
							className: "size-3.5 text-muted-foreground",
							"aria-hidden": true
						}), /* @__PURE__ */ jsx(TruncatedText, {
							render: /* @__PURE__ */ jsx("dd", {}),
							className: "font-mono text-[11px]",
							children: b.booking.location
						})]
					}) : null
				]
			}),
			/* @__PURE__ */ jsx(Button, {
				size: "sm",
				variant: "outline",
				className: "mt-2",
				onClick: b.reset,
				children: "Book another"
			})
		]
	});
}
/** Booking parts, for building your own scheduler. */
const Booking = {
	Root,
	Durations,
	Calendar,
	TimeZone,
	Slots,
	Form,
	Confirmation
};
/** The preset: host card | month + zone | slots (or the form), then the confirmation. */
function BookingWidget({ host, className, zones, groupedSlots, ...options }) {
	const booking = useBooking(options);
	return /* @__PURE__ */ jsx(Booking.Root, {
		booking,
		className: cn("overflow-hidden rounded-xl border bg-card shadow-sm", className),
		children: booking.booking ? /* @__PURE__ */ jsx(Booking.Confirmation, {}) : /* @__PURE__ */ jsxs("div", {
			className: "grid md:grid-cols-[200px_minmax(0,1fr)_170px]",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-2 border-b p-4 md:border-r md:border-b-0",
					children: [
						host.avatar,
						/* @__PURE__ */ jsx("p", {
							className: "text-[12px] text-muted-foreground",
							children: host.name
						}),
						/* @__PURE__ */ jsx("h3", {
							className: "text-[16px] leading-tight font-semibold tracking-tight",
							children: host.title
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "flex items-center gap-1.5 text-[12px] text-muted-foreground",
							children: [
								/* @__PURE__ */ jsx(Clock, {
									className: "size-3.5",
									"aria-hidden": true
								}),
								" ",
								formatDuration(booking.duration)
							]
						}),
						host.location ? /* @__PURE__ */ jsxs("p", {
							className: "flex items-center gap-1.5 text-[12px] text-muted-foreground",
							children: [
								/* @__PURE__ */ jsx(Video, {
									className: "size-3.5",
									"aria-hidden": true
								}),
								" ",
								host.location
							]
						}) : null,
						host.description ? /* @__PURE__ */ jsx("div", {
							className: "text-[12px] leading-relaxed text-muted-foreground",
							children: host.description
						}) : null,
						/* @__PURE__ */ jsx(Booking.Durations, { className: "mt-1 self-start" })
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-3 border-b p-4 md:border-r md:border-b-0",
					children: [/* @__PURE__ */ jsx(Booking.Calendar, {}), /* @__PURE__ */ jsx(Booking.TimeZone, { zones })]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "flex max-h-[420px] min-h-0 flex-col p-4",
					children: booking.slot ? /* @__PURE__ */ jsx(Booking.Form, {}) : /* @__PURE__ */ jsx(Booking.Slots, { grouped: groupedSlots })
				})
			]
		})
	});
}
//#endregion
export { Booking, BookingWidget, formatDuration, useBookingContext, zoneCity };
