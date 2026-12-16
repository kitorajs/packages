"use client";
import { TERMINAL_CSS_VARS } from "../core/ansi.js";
import { terminalLineText } from "../core/terminal.js";
import { TerminalView, useTerminal, useTerminalContext } from "../react/terminal.js";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ArrowDown, Copy, Eraser } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/terminal.tsx
/** A dark theme close to VS Code's integrated terminal. */
const TERMINAL_THEME_DARK = {
	name: "dark",
	foreground: "#d4d4d4",
	background: "#16171b",
	cursor: "#e5e5e5",
	selection: "rgba(120, 160, 255, 0.35)",
	ansi: [
		"#2b2d33",
		"#f2777a",
		"#8fd18a",
		"#e6c76a",
		"#6ea8fe",
		"#cc99cc",
		"#66cccc",
		"#d4d4d4",
		"#8a8f99",
		"#ff8f8f",
		"#a8e6a3",
		"#ffd97a",
		"#8fbcff",
		"#e0b0ff",
		"#80e6e6",
		"#ffffff"
	],
	chrome: "#1d1f24",
	border: "#2b2e35",
	muted: "#8b909a"
};
/** A light theme with colours dark enough to read on white. */
const TERMINAL_THEME_LIGHT = {
	name: "light",
	foreground: "#24292f",
	background: "#ffffff",
	cursor: "#24292f",
	selection: "rgba(84, 132, 255, 0.25)",
	ansi: [
		"#24292f",
		"#cf222e",
		"#116329",
		"#7d4e00",
		"#0550ae",
		"#8250df",
		"#1b7c83",
		"#6e7781",
		"#57606a",
		"#a40e26",
		"#1a7f37",
		"#955f00",
		"#218bff",
		"#a475f9",
		"#3192aa",
		"#8c959f"
	],
	chrome: "#f6f8fa",
	border: "#d0d7de",
	muted: "#57606a"
};
/** Built-in themes by name. */
const TERMINAL_THEMES = {
	dark: TERMINAL_THEME_DARK,
	light: TERMINAL_THEME_LIGHT
};
/** The CSS custom properties a theme sets (used by the headless spans and by the preset's classes). */
function terminalThemeVars(theme) {
	const vars = {
		[TERMINAL_CSS_VARS.foreground]: theme.foreground,
		[TERMINAL_CSS_VARS.background]: theme.background,
		[TERMINAL_CSS_VARS.cursor]: theme.cursor,
		[TERMINAL_CSS_VARS.selection]: theme.selection,
		"--terminal-chrome": theme.chrome,
		"--terminal-border": theme.border,
		"--terminal-muted": theme.muted
	};
	theme.ansi.forEach((c, i) => {
		vars[TERMINAL_CSS_VARS.ansi(i)] = c;
	});
	return vars;
}
const declarations = (vars) => Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(";");
/** Scoped CSS for a theme (or a light/dark pair keyed off `.dark`) on `[data-terminal-theme="id"]`. */
function terminalThemeCss(id, theme) {
	const sel = `[data-terminal-theme="${id.replace(/["\\]/g, "")}"]`;
	if ("light" in theme) return `${sel}{${declarations(terminalThemeVars(theme.light))}}:where(.dark) ${sel}{${declarations(terminalThemeVars(theme.dark))}}`;
	return `${sel}{${declarations(terminalThemeVars(theme))}}`;
}
const ICON_BUTTON = "inline-flex h-6 items-center gap-1 rounded px-1.5 text-[11px] text-[var(--terminal-muted)] transition-colors hover:bg-[var(--terminal-border)] hover:text-[var(--terminal-fg)] focus-visible:outline-2 focus-visible:outline-[var(--terminal-cursor)]";
/** Copy and Clear for the title bar; reads the terminal from context, so it works in a rebuilt layout too. */
function TerminalActions({ className }) {
	const { terminal } = useTerminalContext();
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center gap-0.5", className),
		children: [/* @__PURE__ */ jsx(IconName, {
			label: "Copy all output",
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				className: ICON_BUTTON,
				"aria-label": "Copy all output",
				onClick: () => terminal.copy(terminal.buffer.lines.map(terminalLineText).join("\n")),
				children: /* @__PURE__ */ jsx(Copy, {
					className: "size-3",
					"aria-hidden": "true"
				})
			})
		}), /* @__PURE__ */ jsx(IconName, {
			label: "Clear (Ctrl+L)",
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				className: ICON_BUTTON,
				"aria-label": "Clear (Ctrl+L)",
				onClick: () => terminal.clear(),
				children: /* @__PURE__ */ jsx(Eraser, {
					className: "size-3",
					"aria-hidden": "true"
				})
			})
		})]
	});
}
/** "Jump to latest" pill, shown only while the user has scrolled up. */
function TerminalJumpToLatest({ className }) {
	const { following, scrollToBottom } = useTerminalContext();
	if (following) return null;
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		onClick: scrollToBottom,
		className: cn("absolute right-3 bottom-2 z-10 inline-flex h-6 items-center gap-1 rounded-full border border-[var(--terminal-border)] bg-[var(--terminal-chrome)] px-2 font-sans text-[11px] text-[var(--terminal-fg)] shadow-sm hover:brightness-110", className),
		children: [/* @__PURE__ */ jsx(ArrowDown, {
			className: "size-3",
			"aria-hidden": "true"
		}), " Latest"]
	});
}
/** Tailwind for the cursor (block when focused and on, hollow when unfocused) and selection, set on the root. */
const TERMINAL_CURSOR_CLASSES = "[&_[data-terminal-cursor]]:rounded-[1px] [&_[data-terminal-cursor][data-focused][data-on]]:bg-[var(--terminal-cursor)] [&_[data-terminal-cursor][data-focused][data-on]]:text-[var(--terminal-bg)] [&_[data-terminal-cursor]:not([data-focused])]:outline [&_[data-terminal-cursor]:not([data-focused])]:outline-1 [&_[data-terminal-cursor]:not([data-focused])]:-outline-offset-1 [&_[data-terminal-cursor]:not([data-focused])]:outline-[var(--terminal-muted)] [&_*::selection]:bg-[var(--terminal-selection)]";
/** A theme by built-in name, or as given. */
function resolveTerminalTheme(theme) {
	return typeof theme === "string" ? TERMINAL_THEMES[theme] : theme;
}
/**
* Scopes a theme to the element carrying `data-terminal-theme={id}` (put the same `id` on your
* `TerminalView.Root`). Renders a `<style>` tag, so it works without a stylesheet or a provider.
*/
function TerminalThemeStyle({ id, theme = "dark" }) {
	return /* @__PURE__ */ jsx("style", { children: terminalThemeCss(id, resolveTerminalTheme(theme)) });
}
/** The root classes of the preset: theme colours, mono text, and the cursor and selection rules. */
const TERMINAL_ROOT_CLASSES = /* @__PURE__ */ cn("relative flex h-full min-h-0 flex-col overflow-hidden bg-[var(--terminal-bg)] font-mono text-[12.5px] text-[var(--terminal-fg)] outline-none", TERMINAL_CURSOR_CLASSES);
/** The window bar: dots, a title and the actions. Reads the terminal from context, so it belongs inside `TerminalView.Root`. */
function TerminalHeader({ title, actions, dots, hideDefaultActions = false, className, classNames }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-terminal-header": "",
		className: cn("flex h-8 shrink-0 items-center gap-2 border-b border-[var(--terminal-border)] bg-[var(--terminal-chrome)] px-3 font-sans", className),
		children: [
			dots === void 0 ? /* @__PURE__ */ jsxs("span", {
				className: "flex gap-1.5",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ jsx("span", { className: "size-2.5 rounded-full bg-[#ff5f57]" }),
					/* @__PURE__ */ jsx("span", { className: "size-2.5 rounded-full bg-[#febc2e]" }),
					/* @__PURE__ */ jsx("span", { className: "size-2.5 rounded-full bg-[#28c840]" })
				]
			}) : dots,
			/* @__PURE__ */ jsx(TruncatedText, {
				className: cn("flex-1 text-center text-[11.5px] font-medium text-[var(--terminal-muted)]", classNames?.title),
				children: title ?? "Terminal"
			}),
			actions,
			hideDefaultActions ? null : /* @__PURE__ */ jsx(TerminalActions, { className: classNames?.actions })
		]
	});
}
/** The styled terminal: `TerminalView.Root` + `TerminalThemeStyle` + `TerminalHeader` + `TerminalView.Viewport` + `TerminalJumpToLatest` + `TerminalView.Input`. */
function Terminal({ terminal: given, theme = "dark", title, header = true, actions, rowHeight, cursorBlink, autoFocus, following, defaultFollowing, onFollowingChange, className, classNames, style, "aria-label": ariaLabel, ...options }) {
	const own = useTerminal(given ? {} : options);
	const terminal = given ?? own;
	const id = useId();
	return /* @__PURE__ */ jsxs(TerminalView.Root, {
		terminal,
		rowHeight,
		cursorBlink,
		following,
		defaultFollowing,
		onFollowingChange,
		"data-terminal-theme": id,
		"aria-label": ariaLabel ?? (typeof title === "string" ? title : "Terminal"),
		className: cn(TERMINAL_ROOT_CLASSES, className, classNames?.root),
		style,
		children: [
			/* @__PURE__ */ jsx(TerminalThemeStyle, {
				id,
				theme
			}),
			header ? /* @__PURE__ */ jsx(TerminalHeader, {
				title,
				actions,
				className: classNames?.header,
				classNames: { title: classNames?.title }
			}) : null,
			/* @__PURE__ */ jsx(TerminalView.Viewport, {
				className: cn("min-h-0 flex-1 overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--terminal-cursor)]", classNames?.viewport),
				contentClassName: cn("px-3 py-2", classNames?.content),
				children: (line, info) => /* @__PURE__ */ jsx(TerminalView.Line, {
					line,
					isLast: info.isLast,
					className: classNames?.line
				})
			}),
			/* @__PURE__ */ jsx(TerminalJumpToLatest, { className: classNames?.jump }),
			/* @__PURE__ */ jsx(TerminalView.Input, { autoFocus })
		]
	});
}
//#endregion
export { TERMINAL_CURSOR_CLASSES, TERMINAL_ROOT_CLASSES, TERMINAL_THEMES, TERMINAL_THEME_DARK, TERMINAL_THEME_LIGHT, Terminal, TerminalActions, TerminalHeader, TerminalJumpToLatest, TerminalThemeStyle, resolveTerminalTheme, terminalThemeCss, terminalThemeVars };
