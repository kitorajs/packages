"use client";
import { MOD_BITS, formatBinding, tryParseBinding } from "../core/binding.js";
import { compileWhen, evaluateWhen } from "../core/when.js";
import { messageText } from "../core/commands.js";
import { useKeyboard } from "../react/provider.js";
import { commandKeys, useAttachment, useKeyboardValue } from "../react/hooks.js";
import { ProviderKbd, useDisplayPlatform } from "./kbd.js";
import { liveRules } from "./cheatsheet.js";
import { useEffect, useState, useSyncExternalStore } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/hints.tsx
const noop = () => () => {};
/** True while `modifier` is the only key held (so typing `Mod+K` does not flash the hints). */
function useModifierHeld(modifier = "Mod") {
	const keys = useAttachment()?.keys;
	const read = () => keys ? keys.isPressed(modifier) && keys.pressed().length === 1 : false;
	return useSyncExternalStore(keys ? keys.subscribe : noop, read, () => false);
}
/** A key badge over a control, shown while the modifier is held (K114). Put it inside a `relative` element. */
function ModifierHint({ command, className }) {
	const held = useModifierHeld();
	const keyboard = useKeyboard();
	const key = useKeyboardValue((kb) => modKeysOf(kb).get(command), KEYMAP_KINDS);
	if (!held || key === void 0 || !keyboard.isEnabled(command)) return null;
	return /* @__PURE__ */ jsx("span", {
		"data-kb-hint": command,
		className: cn("pointer-events-none absolute -top-3 left-1/2 z-10 -translate-x-1/2 animate-in fade-in zoom-in-95 duration-100", className),
		children: /* @__PURE__ */ jsx(ProviderKbd, {
			binding: key,
			className: "rounded bg-background shadow-sm"
		})
	});
}
const KEYMAP_KINDS = [
	"keymap",
	"commands",
	"context"
];
/** Commands whose live first chord holds the primary modifier (`Mod`, resolved), mapped to their primary such key. */
function modKeysOf(keyboard) {
	const primary = keyboard.platform === "mac" ? MOD_BITS.Meta : MOD_BITS.Ctrl;
	const live = /* @__PURE__ */ new Map();
	for (const rule of liveRules(keyboard)) {
		const first = rule.binding[0];
		if (!first || (first.modifiers & primary) === 0) continue;
		const keys = live.get(rule.command) ?? /* @__PURE__ */ new Set();
		keys.add(rule.keyText);
		live.set(rule.command, keys);
	}
	const out = /* @__PURE__ */ new Map();
	for (const [command, keys] of live) {
		const key = commandKeys(keyboard, command).find((text) => keys.has(text));
		if (key !== void 0) out.set(command, key);
	}
	return out;
}
/** The panel listing every active shortcut that starts with the held modifier (K114). Renders nothing until it is held. */
function HeldModifierPanel({ className }) {
	const held = useModifierHeld();
	const keyboard = useKeyboard();
	const platform = useDisplayPlatform();
	const entries = useKeyboardValue((kb) => [...modKeysOf(kb)].filter(([id]) => kb.isEnabled(id) && kb.isVisible(id)), KEYMAP_KINDS);
	if (!held || entries.length === 0) return null;
	return /* @__PURE__ */ jsxs("div", {
		role: "status",
		"data-kb-held-panel": "",
		className: cn("pointer-events-none fixed bottom-4 left-1/2 z-50 w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2 rounded-lg border bg-popover/95 p-2 text-[12px] text-popover-foreground shadow-lg backdrop-blur", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "mb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase",
			children: [platform === "mac" ? "⌘" : "Ctrl", " held"]
		}), /* @__PURE__ */ jsx("ul", {
			className: "grid grid-cols-2 gap-x-4 gap-y-0.5 sm:grid-cols-3",
			children: entries.map(([id, key]) => /* @__PURE__ */ jsxs("li", {
				className: "flex h-6 items-center justify-between gap-2",
				children: [/* @__PURE__ */ jsx("span", {
					className: "truncate",
					children: titleOf(keyboard, id)
				}), /* @__PURE__ */ jsx(ProviderKbd, { binding: key })]
			}, id))
		})]
	});
}
function titleOf(keyboard, id) {
	const entry = keyboard.commands.get(id);
	return entry ? messageText(entry.spec.title) : id;
}
const PENDING_KINDS = ["pending"];
function pendingView(keyboard) {
	const pending = keyboard.pending();
	if (!pending) return null;
	const step = pending.pressed.length;
	const seen = /* @__PURE__ */ new Set();
	const next = pending.continuations.flatMap((rule) => {
		const chord = rule.binding[step];
		if (!chord) return [];
		const key = formatBinding([chord]);
		if (seen.has(`${key}:${rule.command}`)) return [];
		seen.add(`${key}:${rule.command}`);
		const parsed = tryParseBinding(rule.keyText);
		return [{
			key: "error" in parsed ? key : formatBinding(parsed.binding.slice(step, step + 1)),
			title: titleOf(keyboard, rule.command),
			full: rule.keyText
		}];
	});
	return {
		pressed: pending.pressed.join(" "),
		deadline: pending.deadline,
		next,
		fallback: pending.fallback ? titleOf(keyboard, pending.fallback.command) : null
	};
}
/** Milliseconds from mount until `deadline` (the countdown bar's duration). */
function useRemaining(deadline) {
	const [start] = useState(() => Date.now());
	return deadline === null ? 0 : Math.max(0, deadline - start);
}
/** "g … waiting" while a sequence is pending (K116). */
function PendingChord({ className }) {
	const view = useKeyboardValue(pendingView, PENDING_KINDS);
	if (!view) return null;
	return /* @__PURE__ */ jsx(PendingChip, {
		view,
		className
	}, view.deadline);
}
function PendingChip({ view, className }) {
	const remaining = useRemaining(view.deadline);
	const [running, setRunning] = useState(false);
	useEffect(() => {
		const frame = requestAnimationFrame(() => setRunning(true));
		return () => cancelAnimationFrame(frame);
	}, []);
	return /* @__PURE__ */ jsxs("div", {
		role: "status",
		"aria-live": "polite",
		"data-kb-pending": view.pressed,
		className: cn("relative inline-flex h-7 items-center gap-2 overflow-hidden rounded-md border bg-popover px-2 text-[12px] shadow-sm", className),
		children: [
			/* @__PURE__ */ jsx(ProviderKbd, { binding: view.pressed }),
			/* @__PURE__ */ jsx("span", {
				className: "text-muted-foreground",
				children: "… waiting for the next key"
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "absolute bottom-0 left-0 h-0.5 bg-primary transition-[width] ease-linear",
				style: {
					width: running ? "0%" : "100%",
					transitionDuration: `${remaining}ms`
				}
			})
		]
	});
}
/** The which-key popup (K117): the keys that complete the pending sequence and what each runs. */
function WhichKey({ className, title }) {
	const view = useKeyboardValue(pendingView, PENDING_KINDS);
	if (!view) return null;
	return /* @__PURE__ */ jsxs("div", {
		role: "dialog",
		"aria-label": "Pending keys",
		"data-kb-which-key": "",
		className: cn("w-72 rounded-lg border bg-popover p-2 text-[12px] text-popover-foreground shadow-lg", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-1 flex items-center gap-2",
				children: [/* @__PURE__ */ jsx(ProviderKbd, { binding: view.pressed }), /* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground",
					children: title ?? "then…"
				})]
			}),
			/* @__PURE__ */ jsx("ul", {
				className: "flex flex-col",
				children: view.next.map((entry) => /* @__PURE__ */ jsxs("li", {
					className: "flex h-6 items-center gap-2",
					children: [/* @__PURE__ */ jsx(ProviderKbd, {
						binding: entry.key,
						className: "min-w-10"
					}), /* @__PURE__ */ jsx("span", {
						className: "truncate",
						children: entry.title
					})]
				}, `${entry.full}:${entry.title}`))
			}),
			view.fallback ? /* @__PURE__ */ jsxs("p", {
				className: "mt-1 border-t pt-1 text-[11px] text-muted-foreground",
				children: ["Wait to run ", view.fallback]
			}) : null
		]
	});
}
/** A context value as text. */
function valueText(value) {
	if (value === void 0) return "undefined";
	if (Array.isArray(value)) return `[${value.join(", ")}]`;
	return JSON.stringify(value);
}
const CONTEXT_KINDS = ["context"];
/** A `when` clause tested against the live context: null for an empty clause, "true" / "false", or the parse error. */
function whenVerdict(when, context) {
	if (when.trim() === "") return null;
	try {
		compileWhen(when);
		return evaluateWhen(when, context) ? "true" : "false";
	} catch (error) {
		return error instanceof Error ? error.message : String(error);
	}
}
/** Every context key and its value now, and a `when` tester (the when-context inspector). */
function ContextInspector({ className, initialWhen = "" }) {
	const snapshot = useKeyboardValue((kb) => kb.context.snapshot(), CONTEXT_KINDS);
	const keyboard = useKeyboard();
	const [when, setWhen] = useState(initialWhen);
	const verdict = whenVerdict(when, keyboard.context);
	const entries = Object.entries(snapshot).toSorted(([a], [b]) => a.localeCompare(b));
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-2 text-[12px]", className),
		"data-kb-context-inspector": "",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1.5",
			children: [/* @__PURE__ */ jsx("input", {
				value: when,
				onChange: (event) => setWhen(event.target.value),
				placeholder: "Test a when clause: listFocus && !inputFocus",
				"aria-label": "When clause to test",
				className: "h-7 flex-1 rounded-md border bg-background px-2 font-mono text-[12px] focus-visible:outline-2 focus-visible:outline-ring"
			}), verdict === null ? null : /* @__PURE__ */ jsx("span", {
				"data-kb-when-verdict": verdict,
				className: cn("inline-flex h-6 items-center rounded border px-1.5 font-mono text-[11px]", verdict === "true" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : verdict === "false" ? "text-muted-foreground" : "border-destructive/40 text-destructive"),
				children: verdict
			})]
		}), /* @__PURE__ */ jsxs("table", {
			className: "w-full",
			children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
				className: "border-b text-left text-[11px] text-muted-foreground",
				children: [/* @__PURE__ */ jsx("th", {
					className: "py-1 pr-2 font-medium",
					children: "Context key"
				}), /* @__PURE__ */ jsx("th", {
					className: "py-1 font-medium",
					children: "Value"
				})]
			}) }), /* @__PURE__ */ jsx("tbody", { children: entries.map(([key, value]) => /* @__PURE__ */ jsxs("tr", {
				className: "border-b border-border/50 last:border-b-0",
				children: [/* @__PURE__ */ jsx("td", {
					className: "py-0.5 pr-2 font-mono",
					children: key
				}), /* @__PURE__ */ jsx("td", {
					className: cn("py-0.5 font-mono tabular-nums", value === true ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"),
					children: valueText(value)
				})]
			}, key)) })]
		})]
	});
}
//#endregion
export { ContextInspector, HeldModifierPanel, ModifierHint, PendingChord, WhichKey, useModifierHeld };
