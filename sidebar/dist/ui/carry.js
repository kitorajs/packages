"use client";
import { SIDEBAR_THEME_TOKENS } from "./styles.js";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { DropdownMenu, DropdownMenuContent } from "@kitora/ui/dropdown-menu";
//#region src/ui/carry.tsx
/** The tokens whose defaults read the design tokens, so they resolve where the sidebar sits (styles.ts). */
const SOURCED_TOKENS = /* @__PURE__ */ new Set([
	"--sb-bg",
	"--sb-fg",
	"--sb-border",
	"--sb-accent",
	"--sb-content-bg"
]);
/** Reads `anchor`'s computed `--sb-*` tokens and dark ancestor (see the file header). */
function readTheme(anchor) {
	const computed = getComputedStyle(anchor);
	const style = {};
	for (const token of SIDEBAR_THEME_TOKENS) {
		const value = computed.getPropertyValue(SOURCED_TOKENS.has(token) ? token.replace("--sb-", "--sbc-") : token).trim();
		if (value !== "") style[token] = value;
	}
	const root = anchor.ownerDocument.documentElement;
	return {
		style,
		dark: anchor.closest(".dark") !== null && !root.classList.contains("dark")
	};
}
/** A hidden anchor to leave where the sidebar sits, and the theme read from it each time a popup opens. */
function useCarriedTheme() {
	const anchor = useRef(null);
	const [theme, setTheme] = useState(null);
	return {
		anchor,
		theme,
		onOpenChange: useCallback((open) => {
			if (open && anchor.current) setTheme(readTheme(anchor.current));
		}, [])
	};
}
/** The props a portaled popup takes to look like the sidebar it came from: the marker, the carried tokens and the dark class. */
function carriedProps(theme, className, style) {
	return {
		"data-sidebar-menu": "",
		className: cn(className, theme?.dark && "dark"),
		style: {
			...theme?.style,
			...style
		}
	};
}
const CarriedThemeContext = /* @__PURE__ */ createContext(null);
/** A dropdown menu opened from the sidebar: `@kitora/ui`'s `DropdownMenu` with the sidebar's theme carried to its content. */
function SidebarMenu({ children }) {
	const { anchor, theme, onOpenChange } = useCarriedTheme();
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
		ref: anchor,
		hidden: true,
		"data-sidebar-anchor": ""
	}), /* @__PURE__ */ jsx(DropdownMenu, {
		onOpenChange,
		children: /* @__PURE__ */ jsx(CarriedThemeContext.Provider, {
			value: theme,
			children
		})
	})] });
}
/** The content of a {@link SidebarMenu}: marked, so the sidebar's tokens resolve in it, and carrying the host's. */
function SidebarMenuContent({ className, style, ...props }) {
	const theme = useContext(CarriedThemeContext);
	return /* @__PURE__ */ jsx(DropdownMenuContent, {
		...props,
		...carriedProps(theme, className, style)
	});
}
//#endregion
export { SidebarMenu, SidebarMenuContent, carriedProps, readTheme, useCarriedTheme };
