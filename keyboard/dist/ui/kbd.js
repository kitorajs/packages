"use client";
import { messageText } from "../core/commands.js";
import { useHydrated, useKeyboard } from "../react/provider.js";
import { useCommandKeys, useKeyboardValue, useRunCommand } from "../react/hooks.js";
import { ariaKeyShortcuts, bindingLabels, bindingText, spokenBinding } from "./glyphs.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/kbd.tsx
/** The platform to draw keys for: the engine's after hydration, the server's before, so hydration text matches. */
function useDisplayPlatform() {
	const keyboard = useKeyboard();
	return useHydrated() ? keyboard.platform : "win";
}
/**
* The surface a key cap sits on: `default` for page, card and popover
* backgrounds; `inverted` for dark-on-light-inverted surfaces such as a
* tooltip (`bg-foreground`), where the caps take the background colour as ink.
*/
const KBD_TONES = ["default", "inverted"];
/** A key cap; its corner and edge are the design-language `chip` slot's (`--dk-chip-key-*`), its own hairline bottom edge in the tone's colour by default. */
const KEY_CLASS = "inline-flex min-w-[1.25rem] items-center justify-center rounded-[var(--dk-chip-key-radius,4px)] border px-1 font-sans font-medium shadow-[shadow:var(--dk-chip-key-shadow,inset_0_-1px_0_var(--tw-shadow-color,currentcolor))] tabular-nums";
/** Cap colours per tone; `data-tone` on the `<kbd>` carries the same value for host styling. */
const TONE_CLASS = {
	default: "border-border bg-muted/60 text-muted-foreground shadow-border/80",
	inverted: "border-background/25 bg-background/15 text-background shadow-background/20"
};
/** Draws `binding` as key caps: one group per chord, `⌘K` on macOS, `Ctrl` `K` elsewhere. Needs no provider when `platform` is given. */
function Kbd({ binding, platform, size = "sm", tone = "default", className }) {
	return /* @__PURE__ */ jsx(KbdView, {
		binding,
		platform: platform ?? "win",
		size,
		tone,
		className
	});
}
/** `Kbd` with the provider's display platform. */
function ProviderKbd({ binding, size = "sm", tone = "default", className }) {
	const platform = useDisplayPlatform();
	return /* @__PURE__ */ jsx(KbdView, {
		binding,
		platform,
		size,
		tone,
		className
	});
}
function KbdView({ binding, platform, size, tone, className }) {
	const chords = bindingLabels(binding, platform);
	const height = size === "sm" ? "h-[18px] text-[11px]" : "h-5 text-[12px]";
	if (!chords) return /* @__PURE__ */ jsx("span", {
		className: cn("font-mono text-[11px] text-destructive", className),
		children: binding
	});
	const cap = cn(KEY_CLASS, TONE_CLASS[tone], height);
	return /* @__PURE__ */ jsxs("kbd", {
		className: cn("inline-flex items-center gap-1 align-middle font-sans", className),
		"data-tone": tone,
		children: [/* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: spokenBinding(binding, platform)
		}), chords.map((labels, index) => /* @__PURE__ */ jsx("span", {
			className: "inline-flex items-center gap-0.5",
			"aria-hidden": true,
			children: platform === "mac" ? /* @__PURE__ */ jsx("span", {
				className: cap,
				children: labels.join("")
			}) : labels.map((label, at) => /* @__PURE__ */ jsx("span", {
				className: cap,
				children: label
			}, at))
		}, index))]
	});
}
/** A command's current key from the registry (K54): rebinding it in the editor updates every hint. */
function KeyHint({ command, size, tone, className, fallback = null }) {
	const [first] = useCommandKeys(command);
	if (first === void 0) return /* @__PURE__ */ jsx(Fragment, { children: fallback });
	return /* @__PURE__ */ jsx(ProviderKbd, {
		binding: first,
		size,
		tone,
		className
	});
}
/** The reason shown for a disabled command that gives none. */
const NOT_AVAILABLE = "Not available here";
/** A button that runs `command` (K54, K112, K113, K123). The label defaults to the command's title. */
function CommandButton({ command, showKey = true, args, className, children, title, ...rest }) {
	const platform = useDisplayPlatform();
	const keys = useCommandKeys(command);
	const run = useRunCommand();
	const { label, reason } = useKeyboardValue((keyboard) => {
		const entry = keyboard.commands.get(command);
		return {
			label: entry ? messageText(entry.spec.title) : command,
			reason: keyboard.isEnabled(command) ? "" : messageText(entry?.spec.disabledReason ?? NOT_AVAILABLE)
		};
	});
	const first = keys[0];
	const tip = [
		title ?? label,
		first === void 0 ? "" : `(${bindingText(first, platform)})`,
		reason ? `— ${reason}` : ""
	].filter(Boolean).join(" ");
	return /* @__PURE__ */ jsx(IconName, {
		label: tip,
		children: /* @__PURE__ */ jsxs("button", {
			type: "button",
			...rest,
			"aria-keyshortcuts": ariaKeyShortcuts(keys, platform),
			"aria-disabled": reason ? true : void 0,
			"data-kb-command": command,
			className: cn("inline-flex h-7 items-center gap-1.5 rounded-md border bg-background px-2 text-[12px] font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-50", className),
			onClick: () => {
				if (!reason) run(command, "click", args);
			},
			children: [children ?? label, showKey && first !== void 0 ? /* @__PURE__ */ jsx(ProviderKbd, { binding: first }) : null]
		})
	});
}
//#endregion
export { CommandButton, KBD_TONES, Kbd, KeyHint, ProviderKbd, useDisplayPlatform };
