import { TerminalController, TerminalRootProps, UseTerminalOptions } from "../react/terminal.js";
import "../react/index.js";
import { CSSProperties, ReactNode } from "react";
//#region src/ui/terminal.d.ts
/** A terminal colour scheme. `ansi` holds the 16 base colours: 0-7 normal, 8-15 bright. */
export interface TerminalTheme {
  readonly name: string;
  readonly foreground: string;
  readonly background: string;
  readonly cursor: string;
  readonly selection: string;
  /** Exactly 16 colours (black, red, green, yellow, blue, magenta, cyan, white, then the bright set). */
  readonly ansi: readonly string[];
  /** Title-bar background and borders. */
  readonly chrome: string;
  readonly border: string;
  /** Muted text in the chrome. */
  readonly muted: string;
}
/** A dark theme close to VS Code's integrated terminal. */
export declare const TERMINAL_THEME_DARK: TerminalTheme;
/** A light theme with colours dark enough to read on white. */
export declare const TERMINAL_THEME_LIGHT: TerminalTheme;
/** A theme for each colour scheme; the preset follows the page's `.dark` class. */
export interface TerminalThemePair {
  readonly light: TerminalTheme;
  readonly dark: TerminalTheme;
}
/** Built-in themes by name. */
export declare const TERMINAL_THEMES: {
  readonly dark: TerminalTheme;
  readonly light: TerminalTheme;
};
/** The CSS custom properties a theme sets (used by the headless spans and by the preset's classes). */
export declare function terminalThemeVars(theme: TerminalTheme): Record<string, string>;
/** Scoped CSS for a theme (or a light/dark pair keyed off `.dark`) on `[data-terminal-theme="id"]`. */
export declare function terminalThemeCss(id: string, theme: TerminalTheme | TerminalThemePair): string;
/** Class names per part of the preset. */
export interface TerminalClassNames {
  readonly root?: string;
  readonly header?: string;
  readonly title?: string;
  readonly viewport?: string;
  readonly content?: string;
  readonly line?: string;
  readonly jump?: string;
}
export interface TerminalProps extends UseTerminalOptions, Pick<TerminalRootProps, "following" | "defaultFollowing" | "onFollowingChange"> {
  /** A controller from `useTerminal` (to write to it or read it from outside); otherwise one is made from the options. */
  readonly terminal?: TerminalController;
  /**
   * A theme, a light/dark pair (follows the page), or a built-in name.
   * @default "dark"
   */
  readonly theme?: TerminalTheme | TerminalThemePair | keyof typeof TERMINAL_THEMES;
  /** Title in the window bar. Set `header={false}` to drop the bar. */
  readonly title?: ReactNode;
  /**
   * Whether to show the window bar (dots, title and actions).
   * @default true
   */
  readonly header?: boolean;
  /** Extra controls on the right of the title bar. */
  readonly actions?: ReactNode;
  /** Row height in px. */
  readonly rowHeight?: number;
  /** Whether the cursor blinks (always off under prefers-reduced-motion). */
  readonly cursorBlink?: boolean;
  /** Focus the input on mount. */
  readonly autoFocus?: boolean;
  /** Classes for the root element. */
  readonly className?: string;
  /** Classes for each part of the preset (root, header, title, viewport, lines, jump pill). */
  readonly classNames?: TerminalClassNames;
  /** Inline styles for the root element. */
  readonly style?: CSSProperties;
  /** Accessible name of the terminal. */
  readonly "aria-label"?: string;
}
/** Copy and Clear for the title bar; reads the terminal from context, so it works in a rebuilt layout too. */
export declare function TerminalActions({ className }: {
  /** Classes for the actions group. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** "Jump to latest" pill, shown only while the user has scrolled up. */
export declare function TerminalJumpToLatest({ className }: {
  /** Classes for the pill button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Tailwind for the cursor (block when focused and on, hollow when unfocused) and selection, set on the root. */
export declare const TERMINAL_CURSOR_CLASSES = "[&_[data-terminal-cursor]]:rounded-[1px] [&_[data-terminal-cursor][data-focused][data-on]]:bg-[var(--terminal-cursor)] [&_[data-terminal-cursor][data-focused][data-on]]:text-[var(--terminal-bg)] [&_[data-terminal-cursor]:not([data-focused])]:outline [&_[data-terminal-cursor]:not([data-focused])]:outline-1 [&_[data-terminal-cursor]:not([data-focused])]:-outline-offset-1 [&_[data-terminal-cursor]:not([data-focused])]:outline-[var(--terminal-muted)] [&_*::selection]:bg-[var(--terminal-selection)]";
/** A theme by built-in name, or as given. */
export declare function resolveTerminalTheme(theme: TerminalTheme | TerminalThemePair | keyof typeof TERMINAL_THEMES): TerminalTheme | TerminalThemePair;
/**
 * Scopes a theme to the element carrying `data-terminal-theme={id}` (put the same `id` on your
 * `TerminalView.Root`). Renders a `<style>` tag, so it works without a stylesheet or a provider.
 */
export declare function TerminalThemeStyle({ id, theme }: {
  /** The id the theme is scoped to; the same value goes on the root's `data-terminal-theme`. */
  readonly id: string;
  /**
   * A theme, a light/dark pair (follows the page), or a built-in name.
   * @default "dark"
   */
  readonly theme?: TerminalTheme | TerminalThemePair | keyof typeof TERMINAL_THEMES;
}): import("react/jsx-runtime").JSX.Element;
/** The root classes of the preset: theme colours, mono text, and the cursor and selection rules. */
export declare const TERMINAL_ROOT_CLASSES: string;
export interface TerminalHeaderProps {
  /** Centred title. Default "Terminal". */
  readonly title?: ReactNode;
  /** Controls before the built-in Copy / Clear. */
  readonly actions?: ReactNode;
  /** Replace the three window dots (pass `null` to drop them). */
  readonly dots?: ReactNode;
  /**
   * Whether to drop the built-in Copy / Clear (`TerminalActions`).
   * @default false
   */
  readonly hideDefaultActions?: boolean;
  /** Classes for the bar. */
  readonly className?: string;
  /** Classes for the title and the built-in actions. */
  readonly classNames?: {
    readonly title?: string;
    readonly actions?: string;
  };
}
/** The window bar: dots, a title and the actions. Reads the terminal from context, so it belongs inside `TerminalView.Root`. */
export declare function TerminalHeader({ title, actions, dots, hideDefaultActions, className, classNames }: TerminalHeaderProps): import("react/jsx-runtime").JSX.Element;
/** The styled terminal: `TerminalView.Root` + `TerminalThemeStyle` + `TerminalHeader` + `TerminalView.Viewport` + `TerminalJumpToLatest` + `TerminalView.Input`. */
export declare function Terminal({ terminal: given, theme, title, header, actions, rowHeight, cursorBlink, autoFocus, following, defaultFollowing, onFollowingChange, className, classNames, style, "aria-label": ariaLabel, ...options }: TerminalProps): import("react/jsx-runtime").JSX.Element;
//#endregion