//#region src/ui/styles.ts
/** Dedupe key of the `<style>` element (React hoists and dedupes by `href`). */
const SIDEBAR_STYLE_HREF = "kitora-sidebar";
/** Width transition of collapse and expand, ms (S22). */
const SIDEBAR_TRANSITION_MS = 180;
/** Hover delay before a sash highlights, ms (the dock's DK10 value). */
const SASH_HOVER_DELAY_MS = 300;
/**
* The theme tokens a host may set (S110), in one list: the portaled phone
* sheet copies their computed values from where the sidebar sits, and the
* devtools panel lists them.
*/
const SIDEBAR_THEME_TOKENS = [
	"--sb-bg",
	"--sb-fg",
	"--sb-border",
	"--sb-accent",
	"--sb-mention",
	"--sb-mention-fg",
	"--sb-radius",
	"--sb-content-bg",
	"--sb-muted",
	"--sb-faint",
	"--sb-hover",
	"--sb-active-bg",
	"--sb-active-fg",
	"--sb-rail-bg",
	"--sb-rail-fg"
];
/** Height of the scroll fades at the top and bottom of the scrolling body, px (S77). */
const SCROLL_FADE_PX = 14;
/** Slide-in of the overlay and peek layer, ms. */
const SIDEBAR_OVERLAY_MS = 160;
/** The sidebar stylesheet: token defaults, the split and sash look, shapes, densities and forced colours; the parts mount it in a deduped `<style>`. */
const SIDEBAR_CSS = `
/* Constants on the root, so a theme set on any ancestor (or on the layout itself) wins. */
:root {
  --sb-mention: oklch(0.55 0.22 25);
  --sb-mention-fg: white;
  --sb-row-h: 28px;
  --sb-radius: 6px;
}
/* Resolved tokens, computed where the sidebar renders (the layout, the phone sheet, the rail flyout, its menus, and a
   dragged row's preview in the body): a theme's --sb-* wins, else the design tokens in scope here (not at the root, so a
   nested token scope applies). The portaled ones also carry the host's --sb-* values (carry.tsx). The derived ones
   follow; a theme may still set --sb-muted, --sb-faint, --sb-hover or --sb-active-bg itself. */
[data-sidebar-layout], [data-sidebar-sheet], [data-sidebar-flyout], [data-sidebar-menu], [data-dnd-preview] {
  --sbc-bg: var(--sb-bg, var(--sidebar, oklch(0.985 0 0)));
  --sbc-fg: var(--sb-fg, var(--sidebar-foreground, oklch(0.2 0 0)));
  --sbc-border: var(--sb-border, var(--sidebar-border, oklch(0.92 0 0)));
  --sbc-accent: var(--sb-accent, var(--primary, oklch(0.55 0.2 260)));
  --sbc-content-bg: var(--sb-content-bg, var(--background, white));
  --sbc-muted: var(--sb-muted, color-mix(in oklab, var(--sbc-fg) 68%, transparent));
  --sbc-faint: var(--sb-faint, color-mix(in oklab, var(--sbc-fg) 38%, transparent));
  /* hover is a light step (4.5% of the text colour), well under the current row's tint, so the current page stays the
     strongest row in the nav; at 7% a hovered row weighed as much as the selected one */
  --sbc-hover: var(--sb-hover, color-mix(in oklab, var(--sbc-fg) 4.5%, transparent));
  --sbc-active-bg: var(--sb-active-bg, color-mix(in oklab, var(--sbc-accent) 14%, transparent));
  --sbc-active-fg: var(--sb-active-fg, var(--sbc-fg));
  --sbc-rail-bg: var(--sb-rail-bg, var(--sbc-bg));
  --sbc-rail-fg: var(--sb-rail-fg, var(--sbc-fg));
}
[data-density="comfortable"] { --sb-row-h: 32px; }
[data-density="touch"], [data-sidebar-sheet] { --sb-row-h: 40px; --sb-brand-logo: 24px; }
@media (pointer: coarse) { [data-sidebar-panel] { --sb-row-h: 40px; --sb-brand-logo: 24px; } }

[data-sidebar-layout] { background: var(--sbc-content-bg); color: var(--sbc-fg); }
[data-sidebar-panel], [data-sidebar-rail] { background: var(--sbc-bg); color: var(--sbc-fg); }
[data-sidebar-rail] { background: var(--sbc-rail-bg); color: var(--sbc-rail-fg); }

.sidebar-split > [data-dock-pane] { transition: flex-basis 180ms cubic-bezier(0.2, 0.8, 0.2, 1); }
:root[data-dock-resizing] .sidebar-split > [data-dock-pane] { transition: none; }
@media (prefers-reduced-motion: reduce) { .sidebar-split > [data-dock-pane] { transition: none; } }

.sidebar-split > [data-dock-sash] { background: var(--sbc-border); position: relative; z-index: 5; outline: none; }
.sidebar-split > [data-dock-sash]::before { content: ""; position: absolute; inset: 0 -4px; cursor: col-resize; transition: background-color 120ms ease; }
.sidebar-split > [data-dock-sash]:hover::before { background: color-mix(in oklab, var(--sbc-accent) 55%, transparent); inset: 0 -1px; transition-delay: 300ms; }
.sidebar-split > [data-dock-sash][data-active]::before, .sidebar-split > [data-dock-sash]:focus-visible::before { background: var(--sbc-accent); inset: 0 -1px; transition-delay: 0ms; }
[data-band="phone"] .sidebar-split > [data-dock-sash] { display: none; }
[data-mode="hidden"] .sidebar-split > [data-dock-sash] { background: transparent; }

/* Translucent surface (SidebarLayout surface="translucent", a macOS source list): the layout itself is see-through and its
   own panel (marked by the ui layer, so a nested layout keeps its own look) is a blurred, partly transparent layer over
   whatever sits behind the layout (a window, a wallpaper); the content and a top bar keep an opaque background. */
[data-sidebar-layout][data-surface="translucent"] { background: transparent; }
[data-sidebar-layout][data-surface="translucent"] > [data-sidebar-topbar], [data-sidebar-layout][data-surface="translucent"] [data-sidebar-content] { background: var(--sbc-content-bg); }
[data-sidebar-panel][data-surface="translucent"] {
  background: color-mix(in oklab, var(--sbc-bg) 72%, transparent);
  backdrop-filter: blur(20px) saturate(1.8); -webkit-backdrop-filter: blur(20px) saturate(1.8);
}
@media (prefers-reduced-transparency: reduce) { [data-sidebar-panel][data-surface="translucent"] { background: var(--sbc-bg); backdrop-filter: none; -webkit-backdrop-filter: none; } }

/* Floating (S5): the panel is a card inset from the edges. */
[data-shape="floating"] [data-sidebar-slot] { padding: 8px; background: var(--sbc-content-bg); }
[data-shape="floating"] [data-sidebar-panel] { border: 1px solid var(--sbc-border); border-radius: 12px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.06), 0 8px 24px -12px rgb(0 0 0 / 0.18); overflow: hidden; }
[data-shape="floating"] .sidebar-split > [data-dock-sash] { background: transparent; }

/* Inset (S6): the sidebar sits on the page background and the content is a raised card. */
[data-shape="inset"] { background: var(--sbc-bg); }
[data-shape="inset"] [data-sidebar-content] { margin: 8px; margin-inline-start: 0; border-radius: 12px; background: var(--sbc-content-bg); border: 1px solid var(--sbc-border); box-shadow: 0 1px 2px rgb(0 0 0 / 0.05); overflow: hidden; height: calc(100% - 16px); }
[data-shape="inset"] .sidebar-split > [data-dock-sash] { background: transparent; }

/* Overlay presentation and hover-peek (S7, S8): the open panel floats over the content. */
[data-sidebar-overlay] { background: var(--sbc-bg); color: var(--sbc-fg); border-inline-end: 1px solid var(--sbc-border); box-shadow: 0 10px 38px -10px rgb(0 0 0 / 0.35), 0 10px 20px -15px rgb(0 0 0 / 0.2); animation: sb-slide-in 160ms cubic-bezier(0.2, 0.8, 0.2, 1); }
[data-side="right"] [data-sidebar-overlay] { border-inline-end: 0; border-inline-start: 1px solid var(--sbc-border); animation-name: sb-slide-in-end; }
[data-sidebar-overlay="peek"] { inset-block: 8px !important; border: 1px solid var(--sbc-border); border-radius: 10px; overflow: hidden; }
[data-sidebar-scrim] { background: rgb(0 0 0 / 0.18); animation: sb-fade-in 160ms ease-out; }
@keyframes sb-slide-in { from { transform: translateX(-12px); opacity: 0; } }
@keyframes sb-slide-in-end { from { transform: translateX(12px); opacity: 0; } }
[dir="rtl"] [data-sidebar-overlay] { animation-name: sb-slide-in-end; }
[dir="rtl"] [data-side="right"] [data-sidebar-overlay] { animation-name: sb-slide-in; }
@keyframes sb-fade-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { [data-sidebar-overlay], [data-sidebar-scrim] { animation: none; } }

/* Skip links (S108): out of sight until one takes focus. */
[data-kb-skip-links] { position: absolute; inset-inline-start: 8px; top: 8px; z-index: 40; display: flex; gap: 6px; }
[data-kb-skip-links] a { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
[data-kb-skip-links] a:focus { position: static; width: auto; height: auto; clip: auto; padding: 4px 10px; border-radius: 6px; background: var(--sbc-accent); color: white; font-size: 12.5px; font-weight: 500; outline: 2px solid var(--sbc-fg); outline-offset: 1px; }

[data-nav-drop-line] { background: var(--sbc-accent); }
[data-nav-drop-into] { box-shadow: inset 0 0 0 2px var(--sbc-accent); background: color-mix(in oklab, var(--sbc-accent) 10%, transparent); }
[data-nav-row][data-dnd-pressing] { opacity: 0.9; }
[data-dnd-preview] [data-nav-rowbox] { background: var(--sbc-bg); color: var(--sbc-fg); box-shadow: 0 6px 18px -6px rgb(0 0 0 / 0.3); border: 1px solid var(--sbc-border); }

/* Scroll fades (S77): a fade at an edge only while there is more to scroll past it, driven by the
   scroll position itself (a scroll-driven animation; browsers without it simply draw no fades). */
[data-sidebar-scroll] { scrollbar-width: thin; scrollbar-color: color-mix(in oklab, var(--sbc-fg) 22%, transparent) transparent; }
@property --sb-fade-top { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --sb-fade-bottom { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes sb-scroll-fades { 0% { --sb-fade-top: 0px; --sb-fade-bottom: 14px; } 3%, 97% { --sb-fade-top: 14px; --sb-fade-bottom: 14px; } 100% { --sb-fade-top: 14px; --sb-fade-bottom: 0px; } }
@supports (animation-timeline: scroll()) {
  [data-sidebar-scroll] { mask-image: linear-gradient(to bottom, transparent, #000 var(--sb-fade-top), #000 calc(100% - var(--sb-fade-bottom)), transparent); animation: sb-scroll-fades linear both; animation-timeline: scroll(self); }
}

@media (forced-colors: active) {
  [data-nav-row][aria-current="page"] [data-nav-rowbox] { outline: 2px solid Highlight; }
  [data-nav-drop-line] { background: Highlight; }
  [data-nav-drop-into] { box-shadow: none; outline: 2px solid Highlight; outline-offset: -2px; }
  .sidebar-split > [data-dock-sash] { background: CanvasText; }
}
`;
//#endregion
export { SASH_HOVER_DELAY_MS, SCROLL_FADE_PX, SIDEBAR_CSS, SIDEBAR_OVERLAY_MS, SIDEBAR_STYLE_HREF, SIDEBAR_THEME_TOKENS, SIDEBAR_TRANSITION_MS };
