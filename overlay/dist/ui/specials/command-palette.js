"use client";
import { useOverlay } from "../../react/controller.js";
import { rethrowAsync } from "../../react/errors.js";
import { AUTOFOCUS_ATTRIBUTE } from "../autofocus.js";
import { PresetOverlay } from "../preset.js";
import { useSpecialsMessages } from "./messages.js";
import { DEFAULT_PALETTE_SHORTCUT, isApplePlatform, matchShortcut, parseShortcut } from "./shortcut.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Drawer } from "@kitora/primitives/react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandItemDescription, CommandList, CommandShortcut } from "@kitora/ui/command";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/specials/command-palette.tsx
/** Commands → groups in order of first appearance, ungrouped first; the order inside a group is the list's. */
function groupCommands(commands) {
	const order = [];
	const byGroup = /* @__PURE__ */ new Map();
	for (const command of commands) {
		const heading = command.group ?? null;
		let list = byGroup.get(heading);
		if (!list) {
			list = [];
			byGroup.set(heading, list);
			if (heading === null) order.unshift(null);
			else order.push(heading);
		}
		list.push(command);
	}
	return order.map((heading) => ({
		heading,
		commands: byGroup.get(heading) ?? []
	}));
}
/**
* A searchable command list in a dialog, opened by a global shortcut (`mod+k`) or a trigger; resolves with the chosen command's id.
* Commands can be grouped, carry key hints and details, and the search can be controlled to rank results yourself.
*/
function CommandPalette({ commands, onRun, shortcut = DEFAULT_PALETTE_SHORTCUT, title, placeholder, empty, search, onSearchChange, shouldFilter, onInputKeyDown, breadcrumb, binder, open, defaultOpen = false, onOpenChange, ...preset }) {
	const [localOpen, setLocalOpen] = useState(defaultOpen);
	const isOpen = open ?? localOpen;
	const change = (next, reason) => {
		if (open === void 0) setLocalOpen(next);
		onOpenChange?.(next, reason);
	};
	const latest = useRef({
		isOpen,
		change
	});
	useEffect(() => {
		latest.current = {
			isOpen,
			change
		};
	});
	const parsed = useMemo(() => shortcut === false ? null : parseShortcut(shortcut), [shortcut]);
	const closeRef = useRef(null);
	useEffect(() => {
		if (!binder || shortcut === false) return void 0;
		const toggle = () => {
			if (latest.current.isOpen) closeRef.current?.();
			else latest.current.change(true, null);
		};
		return binder.bind(shortcut, toggle, { title: title ?? "Command palette" });
	}, [
		binder,
		shortcut,
		title
	]);
	useEffect(() => {
		if (!parsed || binder) return void 0;
		const apple = isApplePlatform();
		const onKey = (e) => {
			if (e.defaultPrevented || e.repeat || latest.current.isOpen || !matchShortcut(parsed, e, apple)) return;
			e.preventDefault();
			latest.current.change(true, null);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [parsed, binder]);
	return /* @__PURE__ */ jsx(PresetOverlay, {
		...preset,
		open: isOpen,
		onOpenChange: change,
		kind: "dialog",
		surface: "center",
		presentation: {
			size: "lg",
			className: "mt-[12vh] mb-auto overflow-hidden"
		},
		content: /* @__PURE__ */ jsx(PaletteBody, {
			commands,
			onRun,
			shortcut: binder ? null : parsed,
			closeRef,
			title,
			placeholder,
			empty,
			search,
			onSearchChange,
			shouldFilter,
			onInputKeyDown,
			breadcrumb
		})
	});
}
function PaletteBody({ commands, onRun, shortcut, closeRef, title, placeholder, empty, search, onSearchChange, shouldFilter, onInputKeyDown, breadcrumb }) {
	const messages = useSpecialsMessages();
	const ctl = useOverlay();
	const close = ctl.close;
	useEffect(() => {
		closeRef.current = () => {
			close("programmatic").catch(rethrowAsync);
		};
		return () => {
			closeRef.current = null;
		};
	}, [close, closeRef]);
	useEffect(() => {
		if (!shortcut) return void 0;
		const apple = isApplePlatform();
		const onKey = (e) => {
			if (e.defaultPrevented || e.repeat || !matchShortcut(shortcut, e, apple)) return;
			e.preventDefault();
			close("programmatic").catch(rethrowAsync);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [shortcut, close]);
	const groups = useMemo(() => groupCommands(commands), [commands]);
	const run = (command) => {
		if (onRun?.(command) === false) return;
		ctl.resolve(command.id);
	};
	const searchProps = search === void 0 ? {} : {
		value: search,
		onValueChange: onSearchChange
	};
	return /* @__PURE__ */ jsxs(Command, {
		className: "rounded-none!",
		"data-command-palette": "",
		shouldFilter,
		children: [
			/* @__PURE__ */ jsx(Drawer.Title, {
				className: "sr-only",
				children: title ?? messages.commandPalette
			}),
			breadcrumb ? /* @__PURE__ */ jsx("div", {
				className: "flex items-center gap-1 border-b px-3 pt-2 pb-1",
				children: breadcrumb
			}) : null,
			/* @__PURE__ */ jsx(CommandInput, {
				placeholder: placeholder ?? messages.searchCommands,
				onKeyDown: onInputKeyDown,
				...searchProps,
				[AUTOFOCUS_ATTRIBUTE]: ""
			}),
			/* @__PURE__ */ jsxs(CommandList, {
				className: "max-h-[min(24rem,60dvh)]",
				children: [/* @__PURE__ */ jsx(CommandEmpty, {
					className: "py-6 text-center text-[13px] text-muted-foreground",
					children: empty ?? messages.noCommands
				}), groups.map((group) => /* @__PURE__ */ jsx(CommandGroup, {
					heading: group.heading ?? void 0,
					children: group.commands.map((command) => /* @__PURE__ */ jsxs(CommandItem, {
						value: command.id,
						keywords: [command.label, ...command.keywords ?? []],
						disabled: command.disabled,
						onSelect: () => run(command),
						className: "py-1 text-[13px]",
						children: [
							command.icon,
							/* @__PURE__ */ jsxs("span", {
								className: "flex min-w-0 flex-col",
								children: [/* @__PURE__ */ jsx(TruncatedText, {
									measure: "rest",
									children: command.labelContent ?? command.label
								}), command.detail ? /* @__PURE__ */ jsx(CommandItemDescription, {
									className: "text-[11px]",
									children: command.detail
								}) : null]
							}),
							command.shortcut ? /* @__PURE__ */ jsx(CommandShortcut, { children: command.shortcut }) : null
						]
					}, command.id))
				}, group.heading ?? ""))]
			})
		]
	});
}
//#endregion
export { CommandPalette, groupCommands };
