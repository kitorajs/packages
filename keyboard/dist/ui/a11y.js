"use client";
import { focusElement } from "../nav/focus.js";
import { useCharacterKeys } from "../react/a11y.js";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/a11y.tsx
/** Explains the switch; also the title of the compact form. */
const CHARACTER_KEYS_HELP = "Shortcuts made of one letter, digit or symbol (j, ?, g i) can fire by accident, from speech input or a stray key. Turn them off here; shortcuts with Ctrl, Alt or ⌘ keep working, and you can add a modifier to any single-key shortcut in the editor.";
/** A labelled checkbox bound to `keyboard.setCharacterKeys` (K129). */
function CharacterKeysSwitch({ className, compact = false }) {
	const [enabled, setEnabled] = useCharacterKeys();
	const id = useId();
	return /* @__PURE__ */ jsx(IconName, {
		label: CHARACTER_KEYS_HELP,
		hint: true,
		children: /* @__PURE__ */ jsxs("label", {
			htmlFor: id,
			className: cn("inline-flex h-7 items-center gap-1.5 text-[12px] text-muted-foreground", className),
			"data-kb-character-switch": enabled ? "on" : "off",
			children: [/* @__PURE__ */ jsx("input", {
				id,
				type: "checkbox",
				checked: enabled,
				onChange: (event) => setEnabled(event.target.checked),
				className: "size-3.5"
			}), compact ? "Single-key shortcuts" : "Single-key shortcuts on"]
		})
	});
}
/** Hidden from sight, still read: Tailwind's sr-only recipe. */
const HIDDEN = "sr-only";
/** The focusable variant: hidden until it (or something inside it) has focus, then laid out normally. */
const REVEAL_ON_FOCUS = "sr-only focus:not-sr-only focus-within:not-sr-only";
/**
* Content for screen readers only: an icon button's text, a table caption, a
* count that is shown as a dot. `focusable` makes it reappear on focus.
*/
function VisuallyHidden({ focusable = false, render, className, children }) {
	const props = {
		className: cn(focusable ? REVEAL_ON_FOCUS : HIDDEN, className),
		"data-visually-hidden": focusable ? "focusable" : "",
		children
	};
	return render ? render(props) : /* @__PURE__ */ jsx("span", { ...props });
}
/** Border and padding only while shown: sr-only zeroes padding, and a plain px-* or border would win and leave a visible-size hidden box. */
const SKIP_LOOK = "rounded-md bg-background text-[13px] font-medium text-foreground shadow-md outline-none focus:border focus:px-3 focus:py-1.5 focus-visible:ring-2 focus-visible:ring-ring";
const SKIP_PLACEMENT = {
	fixed: "focus:fixed focus:top-2 focus:left-2 focus:z-50",
	inline: "focus:relative"
};
/**
* "Skip to main content": hidden until focused (the first Tab on the page),
* then visible. Activating it moves focus INTO the target, giving the target
* `tabindex="-1"` when it is not focusable on its own (a `<main>` or a
* section), so the next Tab continues from there instead of from the top. The
* region-generated block (`mountSkipLinks`, K70) is the framework-free sibling.
*/
function SkipLink({ target, placement = "fixed", onSkip, className, children = "Skip to main content" }) {
	const onClick = (event) => {
		const el = event.currentTarget.ownerDocument.getElementById(target);
		if (!el) {
			onSkip?.(null);
			return;
		}
		event.preventDefault();
		focusElement(el);
		el.scrollIntoView?.({ block: "start" });
		onSkip?.(el);
	};
	return /* @__PURE__ */ jsx("a", {
		href: `#${target}`,
		onClick,
		"data-skip-link": "",
		className: cn(REVEAL_ON_FOCUS, SKIP_LOOK, SKIP_PLACEMENT[placement], className),
		children
	});
}
//#endregion
export { CHARACTER_KEYS_HELP, CharacterKeysSwitch, SkipLink, VisuallyHidden };
