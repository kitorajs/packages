import { createElement } from "react";
//#region src/ui/styles.ts
/** Dedupe key of the `<style>` element (React hoists and dedupes by `href`). */
const SHELL_STYLE_HREF = "kitora-shell";
/** Width transition of the inspector opening and closing, ms. */
const SHELL_TRANSITION_MS = 160;
/** Delay after mount before the width transition switches on: long enough for the split's first measurement to land. */
const SHELL_ANIMATE_AFTER_MS = 300;
/** The shell's stylesheet text: the inspector split's pane transition and sash styles, which Tailwind classes on the parts cannot reach. */
const SHELL_CSS = `
.shell-split-animate > [data-dock-pane] { transition: flex-basis 160ms cubic-bezier(0.2, 0.8, 0.2, 1); }
:root[data-dock-resizing] .shell-split-animate > [data-dock-pane] { transition: none; }
@media (prefers-reduced-motion: reduce) { .shell-split-animate > [data-dock-pane] { transition: none; } }
.shell-split > [data-dock-sash] { background: var(--border); position: relative; z-index: 5; outline: none; }
.shell-split > [data-dock-sash]::before { content: ""; position: absolute; inset: 0 -4px; cursor: col-resize; transition: background-color 120ms ease; }
.shell-split > [data-dock-sash]:hover::before { background: color-mix(in oklab, var(--ring) 60%, transparent); inset: 0 -1px; transition-delay: 300ms; }
.shell-split > [data-dock-sash][data-active]::before, .shell-split > [data-dock-sash]:focus-visible::before { background: var(--ring); inset: 0 -1px; transition-delay: 0ms; }
.shell-split:has(> [data-dock-pane]:last-child[data-collapsed]) > [data-dock-sash] { display: none; }
`;
/** Mount once (AppShell does); React dedupes it by `href`. */
function ShellStyles() {
	return createElement("style", {
		href: SHELL_STYLE_HREF,
		precedence: "default"
	}, SHELL_CSS);
}
//#endregion
export { SHELL_ANIMATE_AFTER_MS, SHELL_CSS, SHELL_STYLE_HREF, SHELL_TRANSITION_MS, ShellStyles };
