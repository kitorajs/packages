"use client";
import { useBuilderSlots } from "./slots.js";
import { Fragment, jsx } from "react/jsx-runtime";
import { AlignLeft, AtSign, Calendar, CalendarClock, CalendarRange, ChevronsUpDown, CircleDot, Clock, Columns3, DollarSign, Footprints, Hash, KeyRound, LayoutGrid, Link, List, ListChecks, Minus, Palette, Paperclip, Phone, Puzzle, Rows3, SlidersHorizontal, Square, SquareCheck, Tags, TextCursorInput, ToggleLeft } from "lucide-react";
//#region src/ui/icons.tsx
const ICONS = {
	text: TextCursorInput,
	textarea: AlignLeft,
	email: AtSign,
	number: Hash,
	password: KeyRound,
	url: Link,
	phone: Phone,
	select: ChevronsUpDown,
	radio: CircleDot,
	segmented: Columns3,
	checkboxGroup: ListChecks,
	multiSelect: List,
	radioCards: LayoutGrid,
	checkbox: SquareCheck,
	switch: ToggleLeft,
	date: Calendar,
	time: Clock,
	datetime: CalendarClock,
	dateRange: CalendarRange,
	slider: SlidersHorizontal,
	stepper: Minus,
	tags: Tags,
	money: DollarSign,
	color: Palette,
	file: Paperclip,
	$section: Rows3,
	$step: Footprints
};
/** The icon for a palette / widget type; a puzzle piece for a type it does not know, a square for a raw node. */
function TypeIcon({ type, className = "size-3.5" }) {
	const custom = useBuilderSlots().icon?.(type, className);
	if (custom !== void 0) return /* @__PURE__ */ jsx(Fragment, { children: custom });
	const Icon = ICONS[type] ?? (type === "$raw" ? Square : Puzzle);
	return /* @__PURE__ */ jsx(Icon, {
		"aria-hidden": true,
		className
	});
}
//#endregion
export { TypeIcon };
