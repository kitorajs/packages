"use client";
import { evaluateWhen } from "../core/when.js";
import { messageText } from "../core/commands.js";
import { isCharacterBinding } from "../core/a11y.js";
import { useKeyboard, useKeyboardContext } from "../react/provider.js";
import { commandKeys, useKeyboardValue } from "../react/hooks.js";
import { fuzzyMatch } from "./fuzzy.js";
import { ProviderKbd } from "./kbd.js";
import { CharacterKeysSwitch } from "./a11y.js";
import { ICONS } from "./icons.js";
import { useEffect, useMemo, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Dialog } from "@kitora/primitives/react";
//#region src/ui/cheatsheet.tsx
const NO_CATEGORY = "Other";
/**
* The rules that would fire now, highest priority first: page rules whose
* `when` holds, minus those a higher live rule on the same keys beats (a user
* override or a plugin shadowing a default), and minus single-character
* bindings while the WCAG 2.1.4 switch has them off (K129). What "active here"
* means for the cheatsheet and the held-modifier panel (K108, K114).
*/
function liveRules(keyboard) {
	const claimed = /* @__PURE__ */ new Set();
	const out = [];
	const characterKeys = keyboard.characterKeys();
	for (const rule of keyboard.keymap.effective()) {
		if (!characterKeys && isCharacterBinding(rule.binding)) continue;
		if (rule.rule.overlay !== void 0 || !evaluateWhen(rule.rule.when, keyboard.context) || claimed.has(rule.canonical)) continue;
		claimed.add(rule.canonical);
		out.push(rule);
	}
	return out;
}
/** Every command with at least one key, with whether it is active now (K108); keys in display order, live ones first. */
function cheatsheetEntries(keyboard) {
	const live = new Set(liveRules(keyboard).map((rule) => rule.uid));
	const liveKeys = /* @__PURE__ */ new Map();
	for (const rule of keyboard.keymap.effective()) {
		if (!live.has(rule.uid)) continue;
		const keys = liveKeys.get(rule.command) ?? /* @__PURE__ */ new Set();
		keys.add(rule.keyText);
		liveKeys.set(rule.command, keys);
	}
	return keyboard.commands.list().flatMap((entry) => {
		const keys = commandKeys(keyboard, entry.id);
		if (keys.length === 0) return [];
		const active = liveKeys.get(entry.id);
		return [{
			id: entry.id,
			title: messageText(entry.spec.title),
			category: entry.spec.category === void 0 ? NO_CATEGORY : messageText(entry.spec.category),
			keys: active ? keys.filter((key) => active.has(key)) : keys,
			active: active !== void 0 && keyboard.isVisible(entry.id) && keyboard.isEnabled(entry.id)
		}];
	});
}
/** Filters (active only unless `all`, fuzzy `query` over title, category, id and keys) and groups by category in first-seen order. */
function groupCheatsheet(entries, query, all) {
	const groups = /* @__PURE__ */ new Map();
	for (const entry of entries) {
		if (!all && !entry.active) continue;
		if (query.trim() !== "" && !fuzzyMatch(query, `${entry.title} ${entry.category} ${entry.id} ${entry.keys.join(" ")}`)) continue;
		const list = groups.get(entry.category) ?? [];
		list.push(entry);
		groups.set(entry.category, list);
	}
	return [...groups].map(([category, list]) => ({
		category,
		entries: list
	}));
}
/** The cheatsheet content inline: search, "show all", grouped columns. */
function CheatsheetPanel({ entries, className, autoFocus }) {
	const live = useKeyboardValue(cheatsheetEntries);
	const list = entries ?? live;
	const [query, setQuery] = useState("");
	const [all, setAll] = useState(false);
	const groups = useMemo(() => groupCheatsheet(list, query, all), [
		list,
		query,
		all
	]);
	const hidden = list.filter((entry) => !entry.active).length;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-2 text-[13px]", className),
		"data-kb-cheatsheet": "",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1.5",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "relative flex-1",
						children: [/* @__PURE__ */ jsx("span", {
							className: "pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-muted-foreground",
							children: ICONS.search
						}), /* @__PURE__ */ jsx("input", {
							type: "search",
							autoFocus,
							value: query,
							onChange: (event) => setQuery(event.target.value),
							placeholder: "Filter shortcuts…",
							"aria-label": "Filter shortcuts",
							className: "h-7 w-full rounded-md border bg-background pr-2 pl-7 text-[12px] focus-visible:outline-2 focus-visible:outline-ring"
						})]
					}),
					/* @__PURE__ */ jsxs("label", {
						className: "inline-flex h-7 items-center gap-1.5 text-[12px] text-muted-foreground",
						children: [
							/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: all,
								onChange: (event) => setAll(event.target.checked),
								className: "size-3.5"
							}),
							"Show all",
							hidden > 0 ? ` (+${hidden} not active here)` : ""
						]
					}),
					/* @__PURE__ */ jsx(CharacterKeysSwitch, { compact: true })
				]
			}),
			groups.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "py-6 text-center text-muted-foreground",
				children: "No shortcuts match."
			}) : null,
			/* @__PURE__ */ jsx("div", {
				className: "columns-1 gap-6 sm:columns-2 lg:columns-3",
				children: groups.map((group) => /* @__PURE__ */ jsxs("section", {
					className: "mb-3 break-inside-avoid",
					"aria-label": group.category,
					children: [/* @__PURE__ */ jsx("h3", {
						className: "mb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase",
						children: group.category
					}), /* @__PURE__ */ jsx("ul", {
						className: "flex flex-col",
						children: group.entries.map((entry) => /* @__PURE__ */ jsxs("li", {
							"data-command": entry.id,
							className: cn("flex h-7 items-center justify-between gap-3 border-b border-border/50 last:border-b-0", !entry.active && "opacity-45"),
							children: [/* @__PURE__ */ jsx(TruncatedText, {
								measure: "rest",
								children: entry.title
							}), /* @__PURE__ */ jsx("span", {
								className: "flex shrink-0 items-center gap-1.5",
								children: entry.keys.slice(0, 2).map((key) => /* @__PURE__ */ jsx(ProviderKbd, { binding: key }, key))
							})]
						}, entry.id))
					})]
				}, group.category))
			})
		]
	});
}
/** The layer id the cheatsheet pushes while open (rules with `overlay: CHEATSHEET_LAYER` work inside it). */
const CHEATSHEET_LAYER = "keyboard.cheatsheet";
/** The "?" overlay: a modal dialog with the panel, the active set captured at open (K107). */
function Cheatsheet({ open, onOpenChange, title = "Keyboard shortcuts" }) {
	const keyboard = useKeyboard();
	const { stack } = useKeyboardContext();
	const captured = useMemo(() => open ? cheatsheetEntries(keyboard) : [], [open, keyboard]);
	useEffect(() => {
		if (!open) return void 0;
		return stack.push(CHEATSHEET_LAYER);
	}, [open, stack]);
	return /* @__PURE__ */ jsx(Dialog.Root, {
		open,
		onOpenChange: (next) => onOpenChange(next),
		children: /* @__PURE__ */ jsxs(Dialog.Portal, { children: [/* @__PURE__ */ jsx(Dialog.Backdrop, { className: "fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" }), /* @__PURE__ */ jsxs(Dialog.Popup, {
			"data-kb-cheatsheet-dialog": "",
			className: "fixed top-[10vh] left-1/2 z-50 flex max-h-[80vh] w-[min(56rem,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-2 overflow-hidden rounded-lg border bg-popover p-3 text-popover-foreground shadow-xl outline-none transition-[opacity,transform] data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ jsx(Dialog.Title, {
						className: "text-[14px] font-semibold",
						children: title
					}),
					/* @__PURE__ */ jsx(Dialog.Description, {
						className: "text-[12px] text-muted-foreground",
						children: "Active on this screen · Esc to close"
					}),
					/* @__PURE__ */ jsx(Dialog.Close, {
						className: "ml-auto inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground",
						"aria-label": "Close",
						children: ICONS.close
					})
				]
			}), /* @__PURE__ */ jsx("div", {
				className: "min-h-0 overflow-y-auto pr-1",
				children: /* @__PURE__ */ jsx(CheatsheetPanel, {
					entries: captured,
					autoFocus: true
				})
			})]
		})] })
	});
}
//#endregion
export { CHEATSHEET_LAYER, Cheatsheet, CheatsheetPanel, cheatsheetEntries, groupCheatsheet, liveRules };
