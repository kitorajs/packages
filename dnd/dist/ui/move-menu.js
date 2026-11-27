"use client";
import { animationFrame } from "../dom/pointer-sensor.js";
import { DEFAULT_DND_MESSAGES } from "../dom/a11y.js";
import { moveChoices, runMoveChoice } from "../dom/keyboard-moves.js";
import { useDnd } from "../react/kit.js";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
//#region src/ui/move-menu.tsx
/** Marks a move menu's button; its value is the item id (how focus finds it again after the move). */
const MOVE_MENU_ATTR = "data-dnd-move-menu";
/** Puts focus on item `id`'s menu button once it is mounted, for a few frames at most. */
function refocus(id) {
	let frames = 0;
	const attempt = () => {
		const button = [...document.querySelectorAll(`[${MOVE_MENU_ATTR}]`)].find((el) => el.getAttribute(MOVE_MENU_ATTR) === id);
		if (button instanceof HTMLElement && button.isConnected) {
			if (document.activeElement !== button) button.focus();
			return;
		}
		frames += 1;
		if (frames < 10) animationFrame(attempt);
	};
	animationFrame(attempt);
}
function MoveMenuView({ dnd, id, label, messages, tabIndex, className }) {
	const labels = {
		...DEFAULT_DND_MESSAGES.menu,
		...messages
	};
	const [choices, setChoices] = useState([]);
	const run = (choice) => {
		if (!dnd) return;
		runMoveChoice(dnd, id, choice).then(() => refocus(id));
	};
	return /* @__PURE__ */ jsxs(DropdownMenu, {
		onOpenChange: (open) => open && dnd ? setChoices(moveChoices(dnd, id, labels)) : void 0,
		children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
			[MOVE_MENU_ATTR]: id,
			"aria-label": labels.trigger(label),
			tabIndex,
			className: cn("ms-auto inline-flex h-6 shrink-0 items-center rounded px-1.5 text-[12px] text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", className),
			children: "Move…"
		}), /* @__PURE__ */ jsx(DropdownMenuContent, {
			className: "w-auto min-w-40 text-[13px]",
			children: choices.length === 0 ? /* @__PURE__ */ jsx(DropdownMenuItem, {
				disabled: true,
				children: "Nowhere to move"
			}) : choices.map((choice) => /* @__PURE__ */ jsx(DropdownMenuItem, {
				"data-move-choice": choice.key,
				onClick: () => run(choice),
				children: choice.label
			}, choice.key))
		})]
	});
}
/** The "Move…" menu of one item; see the file header. */
function MoveMenu(props) {
	const fromProvider = useDnd();
	if (props.dnd !== void 0) return /* @__PURE__ */ jsx(MoveMenuView, {
		...props,
		dnd: props.dnd
	});
	return /* @__PURE__ */ jsx(MoveMenuView, {
		id: props.id,
		label: props.label,
		messages: props.messages,
		tabIndex: props.tabIndex,
		className: props.className,
		dnd: fromProvider
	});
}
//#endregion
export { MOVE_MENU_ATTR, MoveMenu };
