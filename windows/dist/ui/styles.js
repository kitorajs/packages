import { layerZIndex } from "@kitora/overlay";
//#region src/ui/styles.ts
/** The `href` React deduplicates the stylesheet by. */
const WINDOWS_UI_STYLE_HREF = "kitora-windows-ui";
const FONT = `ui-sans-serif, system-ui, -apple-system, "Segoe UI Variable Text", "Segoe UI", "Geist Variable", sans-serif`;
const DARK = (sel) => `:where(.dark, [data-theme="dark"]) ${sel}`;
/** Tokens per preset; the neutral preset reads the Kitora (shadcn) tokens with fallbacks. */
const TOKENS = `
[data-chrome] {
  --wk-font: ${FONT};
  --wk-accent: #2563eb;
  --wk-radius: 8px;
  --wk-frame-bg: #fff;
  --wk-frame-fg: #1f2328;
  --wk-frame-border: rgb(0 0 0 / 0.14);
  --wk-shadow: 0 2px 6px rgb(0 0 0 / 0.08), 0 8px 24px rgb(0 0 0 / 0.10);
  --wk-shadow-active: 0 4px 10px rgb(0 0 0 / 0.10), 0 18px 48px rgb(0 0 0 / 0.22);
  --wk-title-bg: #f5f5f5;
  --wk-title-fg: #1f2328;
  --wk-title-fg-inactive: #5f646a;
  --wk-title-height: 30px;
  --wk-control-hover: rgb(0 0 0 / 0.07);
}
[data-chrome="neutral"] {
  --wk-radius: calc(var(--radius, 0.5rem) + 2px);
  --wk-frame-bg: var(--background, #fff);
  --wk-frame-fg: var(--foreground, #18181b);
  --wk-frame-border: var(--border, #e4e4e7);
  --wk-title-bg: color-mix(in srgb, var(--muted, #f4f4f5) 70%, var(--background, #fff));
  --wk-title-fg: var(--foreground, #18181b);
  --wk-title-fg-inactive: var(--muted-foreground, #71717a);
  --wk-title-height: 30px;
  --wk-accent: var(--primary, #10b981);
  --wk-control-hover: color-mix(in srgb, var(--foreground, #000) 9%, transparent);
}
[data-chrome="mac"] {
  --wk-font: -apple-system, BlinkMacSystemFont, "SF Pro Text", ${FONT};
  --wk-radius: 11px;
  --wk-frame-bg: rgb(255 255 255 / 0.92);
  --wk-frame-border: rgb(0 0 0 / 0.22);
  --wk-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.12), 0 6px 18px rgb(0 0 0 / 0.14);
  --wk-shadow-active: 0 0 0 0.5px rgb(0 0 0 / 0.18), 0 12px 30px rgb(0 0 0 / 0.22), 0 30px 70px rgb(0 0 0 / 0.30);
  --wk-title-bg: rgb(236 236 238 / 0.78);
  --wk-title-fg: #3b3b3d;
  --wk-title-fg-inactive: #6a6a70;
  --wk-title-height: 30px;
  --wk-accent: #007aff;
}
[data-chrome="windows"] {
  --wk-font: "Segoe UI Variable Text", "Segoe UI", ${FONT};
  --wk-radius: 8px;
  --wk-frame-bg: #fbfbfb;
  --wk-frame-border: rgb(0 0 0 / 0.16);
  --wk-shadow: 0 2px 8px rgb(0 0 0 / 0.12);
  --wk-shadow-active: 0 8px 16px rgb(0 0 0 / 0.14), 0 32px 64px rgb(0 0 0 / 0.28);
  --wk-title-bg: #f0f3f9;
  --wk-title-fg: #1b1b1b;
  --wk-title-fg-inactive: #636363;
  --wk-title-height: 32px;
  --wk-accent: #0067c0;
  --wk-control-hover: rgb(0 0 0 / 0.06);
}
${DARK("[data-chrome]")} {
  --wk-frame-bg: #1f2023;
  --wk-frame-fg: #e6e6e6;
  --wk-frame-border: rgb(255 255 255 / 0.12);
  --wk-shadow: 0 2px 8px rgb(0 0 0 / 0.4);
  --wk-shadow-active: 0 8px 20px rgb(0 0 0 / 0.45), 0 24px 60px rgb(0 0 0 / 0.55);
  --wk-title-bg: #2a2b2f;
  --wk-title-fg: #ececec;
  --wk-title-fg-inactive: #9d9ea4;
  --wk-control-hover: rgb(255 255 255 / 0.09);
}
${DARK("[data-chrome=\"neutral\"]")} {
  --wk-frame-bg: var(--background, #0b0b0c);
  --wk-frame-fg: var(--foreground, #fafafa);
  --wk-frame-border: var(--border, #27272a);
  --wk-title-bg: color-mix(in srgb, var(--muted, #27272a) 70%, var(--background, #0b0b0c));
  --wk-title-fg: var(--foreground, #fafafa);
  --wk-title-fg-inactive: var(--muted-foreground, #a1a1aa);
}
${DARK("[data-chrome=\"mac\"]")} {
  --wk-frame-bg: rgb(30 30 32 / 0.9);
  --wk-frame-border: rgb(0 0 0 / 0.6);
  --wk-shadow: 0 0 0 0.5px rgb(255 255 255 / 0.12) inset, 0 6px 18px rgb(0 0 0 / 0.4);
  --wk-shadow-active: 0 0 0 0.5px rgb(255 255 255 / 0.16) inset, 0 12px 30px rgb(0 0 0 / 0.45), 0 30px 70px rgb(0 0 0 / 0.55);
  --wk-title-bg: rgb(44 44 47 / 0.8);
  --wk-title-fg: #e3e3e5;
  --wk-title-fg-inactive: #98989e;
}
${DARK("[data-chrome=\"windows\"]")} {
  --wk-frame-bg: #202020;
  --wk-frame-border: rgb(255 255 255 / 0.1);
  --wk-title-bg: #1c2129;
  --wk-title-fg: #fff;
  --wk-title-fg-inactive: #a0a0a0;
  --wk-accent: #4cc2ff;
}
[data-chrome="material"], [data-chrome="gnome"], [data-chrome="retro"], [data-chrome="terminal"] {
  --wk-font: var(--font-sans, ${FONT});
  --wk-frame-bg: var(--background, #fff);
  --wk-frame-fg: var(--foreground, #18181b);
  --wk-frame-border: var(--border, #e4e4e7);
  --wk-title-fg: var(--foreground, #18181b);
  --wk-title-fg-inactive: var(--muted-foreground, #71717a);
  --wk-accent: var(--primary, #10b981);
  --wk-control-hover: color-mix(in srgb, var(--foreground, #000) 8%, transparent);
}
[data-chrome="material"] {
  --wk-radius: 16px;
  --wk-shadow: 0 1px 2px rgb(0 0 0 / 0.3), 0 2px 6px 2px rgb(0 0 0 / 0.15);
  --wk-shadow-active: 0 2px 3px rgb(0 0 0 / 0.3), 0 6px 10px 4px rgb(0 0 0 / 0.15);
  --wk-title-bg: color-mix(in srgb, var(--primary, #6750a4) 6%, var(--background, #fff));
  --wk-title-height: 40px;
}
[data-chrome="gnome"] {
  --wk-radius: 12px;
  --wk-shadow: 0 0 0 1px rgb(0 0 0 / 0.06), 0 2px 8px rgb(0 0 0 / 0.12);
  --wk-shadow-active: 0 0 0 1px rgb(0 0 0 / 0.08), 0 4px 18px rgb(0 0 0 / 0.22);
  --wk-title-bg: color-mix(in srgb, var(--muted, #ebebeb) 80%, var(--background, #fff));
  --wk-title-height: 46px;
}
[data-chrome="retro"] {
  --wk-radius: 0px;
  --wk-frame-bg: var(--card, #c0c0c0);
  --wk-shadow: inset 1px 1px 0 0 rgb(255 255 255 / 0.7), inset -1px -1px 0 0 rgb(0 0 0 / 0.55), inset 2px 2px 0 0 rgb(255 255 255 / 0.25), inset -2px -2px 0 0 rgb(0 0 0 / 0.25);
  --wk-shadow-active: var(--wk-shadow), 2px 2px 0 0 rgb(0 0 0 / 0.5);
  --wk-title-bg: linear-gradient(90deg, #000080, #1084d0);
  --wk-title-bg-inactive: linear-gradient(90deg, #555555, #707070);
  --wk-title-height: 24px;
}
[data-chrome="terminal"] {
  --wk-font: var(--font-mono, ui-monospace, monospace);
  --wk-radius: 0px;
  --wk-frame-border: var(--foreground, #18181b);
  --wk-shadow: none;
  --wk-shadow-active: none;
  --wk-title-bg: var(--muted, #f4f4f5);
  --wk-title-height: 25px; /* one 24 px row of buttons under the 1 px frame line (WCAG 2.5.8 target size) */
}
${DARK("[data-chrome=\"material\"]")}, ${DARK("[data-chrome=\"gnome\"]")}, ${DARK("[data-chrome=\"retro\"]")}, ${DARK("[data-chrome=\"terminal\"]")} {
  --wk-frame-bg: var(--background, #0b0b0c);
  --wk-frame-fg: var(--foreground, #fafafa);
  --wk-frame-border: var(--border, #27272a);
  --wk-title-fg: var(--foreground, #fafafa);
  --wk-title-fg-inactive: var(--muted-foreground, #a1a1aa);
}
${DARK("[data-chrome=\"material\"]")} { --wk-title-bg: color-mix(in srgb, var(--primary, #d0bcff) 8%, var(--background, #141218)); }
${DARK("[data-chrome=\"gnome\"]")} { --wk-title-bg: color-mix(in srgb, var(--muted, #303030) 80%, var(--background, #1e1e1e)); }
${DARK("[data-chrome=\"retro\"]")} { --wk-frame-bg: var(--card, #4d4d4d); }
${DARK("[data-chrome=\"terminal\"]")} { --wk-frame-border: var(--foreground, #fafafa); --wk-title-bg: var(--muted, #27272a); }
`;
/** The frame and title bar shared by every preset (W61: active vs inactive). */
const FRAME = `
[data-windows-desktop] { font-family: ${FONT}; isolation: isolate; }
[data-window-id][data-chrome] {
  display: flex; flex-direction: column; overflow: hidden;
  font-family: var(--wk-font); font-size: 12px; color: var(--wk-frame-fg);
  /* No var() inside a shorthand: a shorthand holding var() is re-substituted and re-parsed for each of its longhands on every
     restyle, and a raise restyles every window it renumbers (W119). The literal shorthands still reset every longhand
     (background-image, border-image…) as before; only the colours read the tokens. Same computed values. */
  background: none; background-color: var(--wk-frame-bg);
  border: 1px solid;
  border-top-color: var(--wk-frame-border); border-right-color: var(--wk-frame-border); border-bottom-color: var(--wk-frame-border); border-left-color: var(--wk-frame-border);
  border-radius: var(--wk-radius);
  box-shadow: var(--wk-shadow);
  transition: box-shadow 160ms ease, opacity 160ms ease, scale 160ms ease;
}
@starting-style { [data-window-id][data-chrome] { opacity: 0; scale: 0.97; } }
[data-window-id][data-chrome][data-window-focused] { box-shadow: var(--wk-shadow-active); }
[data-window-id][data-chrome][data-window-state="maximized"], [data-window-id][data-chrome][data-window-state="fullscreen"] { border-radius: 0; }
[data-window-id][data-chrome]:focus-visible { outline: 2px solid var(--wk-accent); outline-offset: 2px; }
[data-window-id][data-window-gesture] { transition: none; }
.dkw-titlebar {
  display: flex; align-items: center; flex: none; gap: 6px; height: var(--wk-title-height); padding-inline: 8px;
  background: var(--wk-title-bg); color: var(--wk-title-fg-inactive); border-bottom: 1px solid color-mix(in srgb, var(--wk-frame-border) 70%, transparent);
  cursor: default;
}
[data-window-focused] > .dkw-titlebar { color: var(--wk-title-fg); }
.dkw-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; font-size: 12px; }
.dkw-icon { display: grid; place-items: center; width: 16px; height: 16px; flex: none; }
.dkw-icon > svg { width: 14px; height: 14px; }
.dkw-body { flex: 1; min-height: 0; overflow: auto; position: relative; }
.dkw-controls { display: flex; align-items: center; flex: none; }
.dkw-btn {
  display: grid; place-items: center; border: 0; background: transparent; color: inherit; padding: 0; margin: 0; cursor: default; font: inherit;
}
.dkw-btn:focus-visible { outline: 2px solid var(--wk-accent); outline-offset: -2px; }
.dkw-btn:disabled { opacity: 0.4; }
[data-chrome="neutral"] .dkw-btn[aria-pressed="true"] { color: var(--wk-accent); background: var(--wk-control-hover); }
.dkw-btn svg { width: 10px; height: 10px; pointer-events: none; }

/* The window toolbar (WindowToolbar): in a bar between the title bar and the body, or inside the title bar when the chrome's
   toolbar is "in-title". A slot shows only while a toolbar with content sits in it, so a window without one (or with an
   empty one) is unchanged. */
.dkw-toolbar { display: flex; flex: 1; align-items: center; gap: 6px; min-width: 0; }
.dkw-toolbar-slot { display: flex; align-items: center; min-width: 0; }
.dkw-toolbar-slot:not(:has(> .dkw-toolbar:not(:empty))) { display: none; }
.dkw-toolbar-slot[data-placement="below-title"] { flex: none; padding: 4px 8px; background: var(--wk-title-bg); border-bottom: 1px solid color-mix(in srgb, var(--wk-frame-border) 70%, transparent); }
.dkw-toolbar-slot[data-placement="in-title"] { flex: 1; align-self: stretch; }
.dkw-titlebar:has(> .dkw-toolbar-slot > .dkw-toolbar:not(:empty)) { height: var(--wk-toolbar-title-height, 40px); gap: 8px; }
.dkw-titlebar:has(> .dkw-toolbar-slot > .dkw-toolbar:not(:empty)) > .dkw-title { flex: 0 1 auto; }

/* neutral */
[data-chrome="neutral"] .dkw-titlebar { padding-inline: 8px 4px; }
/* 24 px: the smallest tap target WCAG 2.5.8 allows for buttons this close together */
[data-chrome="neutral"] .dkw-btn { width: 24px; height: 24px; border-radius: 5px; color: var(--wk-title-fg-inactive); }
[data-chrome="neutral"] .dkw-btn:hover { background: var(--wk-control-hover); color: var(--wk-title-fg); }
[data-chrome="neutral"] .dkw-btn[data-window-action="close"]:hover { background: color-mix(in srgb, #ef4444 85%, transparent); color: #fff; }

/* macOS: traffic lights, centred title, translucent title bar */
[data-chrome="mac"] .dkw-titlebar {
  position: relative; justify-content: center; padding-inline: 12px; border-bottom-color: color-mix(in srgb, var(--wk-frame-border) 60%, transparent);
  backdrop-filter: blur(20px) saturate(180%); -webkit-backdrop-filter: blur(20px) saturate(180%);
}
[data-chrome="mac"] { backdrop-filter: blur(24px) saturate(160%); -webkit-backdrop-filter: blur(24px) saturate(160%); }
[data-chrome="mac"] .dkw-title { flex: 0 1 auto; text-align: center; font-weight: 600; font-size: 13px; padding-inline: 72px; }
[data-chrome="mac"] .dkw-controls { position: absolute; inset-inline-start: 12px; top: 0; bottom: 0; gap: 8px; }
[data-chrome="mac"] .dkw-btn {
  width: 12px; height: 12px; border-radius: 50%; color: transparent;
  background: #d1d1d4; box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.15);
}
${DARK("[data-chrome=\"mac\"] .dkw-btn")} { background: #4a4a4e; }
[data-chrome="mac"] .dkw-btn svg { width: 8px; height: 8px; }
[data-chrome="mac"][data-window-focused] .dkw-btn[data-window-action="close"], [data-chrome="mac"] .dkw-controls:hover .dkw-btn[data-window-action="close"] { background: #ff5f57; box-shadow: inset 0 0 0 0.5px #e2463f; }
[data-chrome="mac"][data-window-focused] .dkw-btn[data-window-action="minimize"], [data-chrome="mac"] .dkw-controls:hover .dkw-btn[data-window-action="minimize"] { background: #febc2e; box-shadow: inset 0 0 0 0.5px #e1a116; }
[data-chrome="mac"][data-window-focused] .dkw-btn[data-window-action="maximize"], [data-chrome="mac"] .dkw-controls:hover .dkw-btn[data-window-action="maximize"] { background: #28c840; box-shadow: inset 0 0 0 0.5px #14ae2c; }
[data-chrome="mac"] .dkw-controls:hover .dkw-btn, [data-chrome="mac"] .dkw-btn:focus-visible { color: rgb(0 0 0 / 0.6); }
[data-chrome="mac"] .dkw-btn:active { filter: brightness(0.85); }
/* macOS unified toolbar: a taller title bar, the title after the traffic lights instead of centred, the toolbar at the end. */
[data-chrome="mac"] .dkw-titlebar:has(> .dkw-toolbar-slot > .dkw-toolbar:not(:empty)) { --wk-toolbar-title-height: 46px; justify-content: flex-start; padding-inline: 84px 10px; }
[data-chrome="mac"] .dkw-titlebar:has(> .dkw-toolbar-slot > .dkw-toolbar:not(:empty)) > .dkw-title { padding-inline: 0; text-align: start; }

/* Windows 11: icon and title left, 46 px caption buttons right, red close */
[data-chrome="windows"] .dkw-titlebar { padding-inline: 12px 0; gap: 8px; border-bottom: 0; }
[data-chrome="windows"] .dkw-title { font-weight: 400; font-size: 12px; }
[data-chrome="windows"] .dkw-controls { align-self: stretch; }
[data-chrome="windows"] .dkw-btn { width: 46px; height: 100%; color: var(--wk-title-fg-inactive); transition: background 80ms linear; }
[data-chrome="windows"][data-window-focused] .dkw-btn { color: var(--wk-title-fg); }
[data-chrome="windows"] .dkw-btn:hover { background: var(--wk-control-hover); }
[data-chrome="windows"] .dkw-btn[data-window-action="close"]:hover { background: #c42b1c; color: #fff; }
[data-chrome="windows"] .dkw-btn.dkw-icon { width: 18px; height: 18px; border-radius: 4px; padding: 1px; }
[data-chrome="windows"] .dkw-btn.dkw-icon:hover { background: var(--wk-control-hover); }
[data-chrome="windows"] .dkw-btn[data-window-action="close"]:active { background: #c84031; color: #fff; }
[data-chrome="windows"] .dkw-toolbar-slot[data-placement="below-title"] { background: var(--wk-frame-bg); border-bottom: 0; padding-block: 6px; }
[data-chrome="windows"] .dkw-body { border-top: 1px solid color-mix(in srgb, var(--wk-frame-border) 60%, transparent); background: var(--wk-frame-bg); }
/* Material 3: a top app bar with the title at the start, round 32 px icon buttons, no rule under it */
[data-chrome="material"] .dkw-titlebar { padding-inline: 16px 6px; gap: 8px; border-bottom: 0; }
[data-chrome="material"] .dkw-title { font-weight: 500; font-size: 14px; }
[data-chrome="material"] .dkw-controls { gap: 2px; }
[data-chrome="material"] .dkw-btn { width: 32px; height: 32px; border-radius: 50%; color: var(--wk-title-fg-inactive); }
[data-chrome="material"] .dkw-btn:hover { background: var(--wk-control-hover); color: var(--wk-title-fg); }

/* GNOME (libadwaita): a 46 px header bar, the title bold and centred, the toolbar at the start, one round close button */
[data-chrome="gnome"] .dkw-titlebar { position: relative; justify-content: center; padding-inline: 8px; }
[data-chrome="gnome"] .dkw-title { flex: 0 1 auto; text-align: center; font-weight: 700; font-size: 13px; padding-inline: 48px; }
[data-chrome="gnome"] .dkw-controls { position: absolute; inset-inline-end: 10px; top: 0; bottom: 0; gap: 6px; }
[data-chrome="gnome"] .dkw-btn { width: 24px; height: 24px; border-radius: 50%; color: var(--wk-title-fg); background: color-mix(in srgb, var(--foreground, #000) 10%, transparent); }
[data-chrome="gnome"] .dkw-btn:hover { background: color-mix(in srgb, var(--foreground, #000) 16%, transparent); }
[data-chrome="gnome"] .dkw-btn svg { width: 8px; height: 8px; }
[data-chrome="gnome"] .dkw-toolbar-slot[data-placement="in-title"] { position: absolute; inset-inline-start: 8px; top: 0; bottom: 0; }
[data-chrome="gnome"] .dkw-titlebar:has(> .dkw-toolbar-slot > .dkw-toolbar:not(:empty)) { --wk-toolbar-title-height: 46px; }

/* Retro (Windows 95): a navy band (grey when inactive), the title white and bold, bevelled grey caption buttons */
[data-chrome="retro"] { padding: 3px; border-color: transparent; }
[data-chrome="retro"] .dkw-titlebar { padding-inline: 4px 3px; gap: 4px; background: var(--wk-title-bg-inactive); color: #fff; border-bottom: 0; }
[data-chrome="retro"][data-window-focused] > .dkw-titlebar { background: var(--wk-title-bg); color: #fff; }
[data-chrome="retro"] .dkw-title { font-weight: 700; font-size: 12px; }
[data-chrome="retro"] .dkw-controls { gap: 2px; }
[data-chrome="retro"] .dkw-btn {
  width: 18px; height: 16px; border-radius: 0; color: #000; background: #c0c0c0;
  box-shadow: inset 1px 1px 0 0 #fff, inset -1px -1px 0 0 #000, inset 2px 2px 0 0 #dfdfdf, inset -2px -2px 0 0 #808080;
}
[data-chrome="retro"] .dkw-btn:active { box-shadow: inset 1px 1px 0 0 #000, inset -1px -1px 0 0 #fff, inset 2px 2px 0 0 #808080; }
[data-chrome="retro"] .dkw-btn svg { width: 8px; height: 8px; }
[data-chrome="retro"] .dkw-btn[data-window-action="close"] { margin-inline-start: 2px; }
[data-chrome="retro"] .dkw-body { background: var(--wk-frame-bg); }
[data-chrome="retro"] .dkw-toolbar-slot[data-placement="below-title"] { background: var(--wk-frame-bg); border-bottom: 1px solid var(--wk-frame-border); }

/* Terminal: one line in the muted fill, monospace, square text buttons, a hard 1 px frame */
[data-chrome="terminal"] .dkw-titlebar { padding-inline: 6px 0; gap: 6px; border-bottom: 1px solid var(--wk-frame-border); }
[data-chrome="terminal"] .dkw-title { font-weight: 400; font-size: 12px; }
[data-chrome="terminal"] .dkw-controls { align-self: stretch; }
[data-chrome="terminal"] .dkw-btn { width: 26px; height: 100%; border-radius: 0; border-inline-start: 1px solid var(--wk-frame-border); color: var(--wk-title-fg); }
[data-chrome="terminal"] .dkw-btn:hover { background: var(--wk-title-fg); color: var(--wk-frame-bg); }
`;
/** The styled snap preview (W37): frosted, rounded, inset from the zone like the OSes draw it. */
const SNAP = `
[data-windows-desktop] [data-window-snap-preview] {
  outline: none; border-radius: 12px;
  background: color-mix(in srgb, var(--wk-snap, #3b82f6) 18%, rgb(255 255 255 / 0.35));
  border: 1px solid color-mix(in srgb, var(--wk-snap, #3b82f6) 55%, transparent);
  box-shadow: 0 0 0 6px color-mix(in srgb, var(--wk-snap, #3b82f6) 10%, transparent) inset, 0 10px 30px rgb(0 0 0 / 0.18);
  backdrop-filter: blur(14px) saturate(140%); -webkit-backdrop-filter: blur(14px) saturate(140%);
  clip-path: inset(6px round 12px);
  transition: left 140ms ease, top 140ms ease, width 140ms ease, height 140ms ease;
}
${DARK("[data-windows-desktop] [data-window-snap-preview]")} { background: color-mix(in srgb, var(--wk-snap, #60a5fa) 22%, rgb(20 20 24 / 0.45)); }
`;
/** Snap layouts flyout (W36), menus (W72, W112), taskbar (W65, W80, W101), dock (W66). Popups portal to body, so they carry their own tokens. */
const PARTS = `
.dkw-pop {
  --wk-pop-bg: rgb(250 250 252 / 0.92); --wk-pop-fg: #1f2328; --wk-pop-border: rgb(0 0 0 / 0.12); --wk-pop-hover: rgb(0 0 0 / 0.06); --wk-accent: #2563eb;
  font-family: ${FONT}; font-size: 12px; color: var(--wk-pop-fg);
  background: var(--wk-pop-bg); border: 1px solid var(--wk-pop-border); border-radius: 10px;
  box-shadow: 0 12px 40px rgb(0 0 0 / 0.22), 0 2px 6px rgb(0 0 0 / 0.08);
  backdrop-filter: blur(24px) saturate(160%); -webkit-backdrop-filter: blur(24px) saturate(160%);
  z-index: ${layerZIndex("overlay")};
}
${DARK(".dkw-pop")}, .dark.dkw-pop { --wk-pop-bg: rgb(40 40 44 / 0.92); --wk-pop-fg: #ececec; --wk-pop-border: rgb(255 255 255 / 0.12); --wk-pop-hover: rgb(255 255 255 / 0.08); --wk-accent: #60a5fa; }
.dkw-positioner { z-index: ${layerZIndex("overlay")}; outline: none; }
.dkw-menu { min-width: 200px; padding: 4px; outline: none; }
.dkw-menu-item {
  display: flex; align-items: center; gap: 8px; height: 26px; padding-inline: 8px; border-radius: 6px; cursor: default; outline: none; user-select: none;
}
.dkw-menu-item[data-highlighted] { background: var(--wk-accent); color: #fff; }
.dkw-menu-item[data-disabled] { opacity: 0.45; }
.dkw-menu-item .dkw-kbd { margin-inline-start: auto; opacity: 0.6; font-size: 11px; }
.dkw-menu-check { width: 14px; display: grid; place-items: center; }
.dkw-menu-sep { height: 1px; margin: 4px 6px; background: var(--wk-pop-border); }
.dkw-menu-label { padding: 4px 8px 2px; font-size: 11px; opacity: 0.6; }

.dkw-flyout { padding: 10px; display: grid; grid-template-columns: repeat(3, auto); gap: 10px; }
.dkw-flyout[data-variant="mac"] { grid-template-columns: repeat(4, auto); }
.dkw-layout { position: relative; width: 74px; height: 46px; padding: 0; border: 0; background: transparent; }
.dkw-zone {
  position: absolute; padding: 0; border: 1px solid color-mix(in srgb, var(--wk-pop-fg) 30%, transparent); border-radius: 4px;
  background: color-mix(in srgb, var(--wk-pop-fg) 8%, transparent); cursor: default;
}
.dkw-zone:hover, .dkw-zone:focus-visible { background: var(--wk-accent); border-color: var(--wk-accent); outline: none; }
.dkw-flyout-title { grid-column: 1 / -1; font-size: 11px; font-weight: 600; opacity: 0.7; }

.dkw-taskbar {
  display: flex; align-items: center; gap: 4px; height: 48px; padding-inline: 10px; flex: none;
  font-family: ${FONT}; font-size: 12px; color: #1b1b1b;
  background: rgb(238 241 247 / 0.85); border-top: 1px solid rgb(0 0 0 / 0.08);
  backdrop-filter: blur(30px) saturate(150%); -webkit-backdrop-filter: blur(30px) saturate(150%);
}
${DARK(".dkw-taskbar")} { background: rgb(28 30 36 / 0.86); color: #f3f3f3; border-top-color: rgb(255 255 255 / 0.08); }
.dkw-taskbar-apps { display: flex; align-items: center; gap: 4px; flex: 1; justify-content: center; min-width: 0; }
.dkw-task {
  position: relative; display: flex; align-items: center; gap: 8px; height: 40px; min-width: 40px; padding-inline: 8px; border: 0; border-radius: 6px;
  background: transparent; color: inherit; font: inherit; cursor: default;
}
.dkw-task:hover { background: rgb(0 0 0 / 0.05); }
${DARK(".dkw-task:hover")} { background: rgb(255 255 255 / 0.07); }
.dkw-task[aria-pressed="true"] { background: rgb(255 255 255 / 0.75); box-shadow: 0 0 0 1px rgb(0 0 0 / 0.05); }
${DARK(".dkw-task[aria-pressed=\"true\"]")} { background: rgb(255 255 255 / 0.1); box-shadow: none; }
.dkw-task:focus-visible { outline: 2px solid #0067c0; outline-offset: -2px; }
.dkw-task-icon { display: grid; place-items: center; width: 24px; height: 24px; }
.dkw-task-label { max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dkw-taskbar[data-labels="false"] .dkw-task-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.dkw-task::after {
  content: ""; position: absolute; bottom: 2px; left: 50%; translate: -50% 0; width: 6px; height: 3px; border-radius: 2px; background: #8a8a8a; transition: width 160ms ease, background 160ms ease;
}
.dkw-task[aria-pressed="true"]::after { width: 16px; background: #0067c0; }
${DARK(".dkw-task[aria-pressed=\"true\"]::after")} { background: #4cc2ff; }
.dkw-task[data-attention] { animation: dkw-attention 1s ease-in-out infinite alternate; }
@keyframes dkw-attention { from { background: rgb(255 170 60 / 0.25); } to { background: rgb(255 140 0 / 0.75); } }
.dkw-tray { display: flex; align-items: center; gap: 10px; font-size: 11px; line-height: 1.25; text-align: end; font-variant-numeric: tabular-nums; }
.dkw-peek { width: 6px; height: 40px; border-inline-start: 1px solid rgb(127 127 127 / 0.35); margin-inline-start: 4px; padding: 0; border-block: 0; border-inline-end: 0; background: transparent; }
.dkw-peek:hover, .dkw-peek:focus-visible { background: rgb(127 127 127 / 0.2); outline: none; }

.dkw-dock {
  position: absolute; bottom: 8px; left: 50%; translate: -50% 0;
  display: flex; align-items: flex-end; gap: 6px; padding: 6px 8px; height: 64px;
  background: rgb(255 255 255 / 0.32); border: 1px solid rgb(255 255 255 / 0.45); border-radius: 18px;
  box-shadow: 0 10px 40px rgb(0 0 0 / 0.25), inset 0 0 0 0.5px rgb(0 0 0 / 0.08);
  backdrop-filter: blur(30px) saturate(180%); -webkit-backdrop-filter: blur(30px) saturate(180%);
  font-family: ${FONT};
}
${DARK(".dkw-dock")} { background: rgb(40 40 44 / 0.42); border-color: rgb(255 255 255 / 0.16); }
.dkw-dock-item {
  --dkw-mag: 1;
  position: relative; display: grid; place-items: center; width: 50px; height: 50px; padding: 0; border: 0; background: transparent; cursor: default;
  scale: var(--dkw-mag); transform-origin: 50% 100%; transition: scale 90ms ease-out, margin 90ms ease-out;
  margin-inline: calc((var(--dkw-mag) - 1) * 14px);
}
.dkw-dock-item:focus-visible { outline: 2px solid #fff; outline-offset: 2px; border-radius: 12px; }
.dkw-dock-item > .dkw-dock-icon { width: 100%; height: 100%; display: grid; place-items: center; }
.dkw-dock-item[data-running]::after { content: ""; position: absolute; bottom: -5px; width: 4px; height: 4px; border-radius: 50%; background: rgb(0 0 0 / 0.7); }
${DARK(".dkw-dock-item[data-running]::after")} { background: rgb(255 255 255 / 0.85); }
.dkw-dock-label {
  position: absolute; bottom: calc(100% + 10px); left: 50%; translate: -50% 0; padding: 3px 9px; border-radius: 6px; white-space: nowrap;
  font-size: 12px; color: #1f2328; background: rgb(240 240 242 / 0.92); box-shadow: 0 2px 10px rgb(0 0 0 / 0.2); pointer-events: none; opacity: 0; transition: opacity 120ms;
}
${DARK(".dkw-dock-label")} { color: #ececec; background: rgb(50 50 54 / 0.92); }
.dkw-dock-item:hover .dkw-dock-label, .dkw-dock-item:focus-visible .dkw-dock-label { opacity: 1; }
.dkw-dock-sep { align-self: stretch; width: 1px; margin-inline: 4px; background: rgb(0 0 0 / 0.18); }
${DARK(".dkw-dock-sep")} { background: rgb(255 255 255 / 0.2); }
.dkw-dock-thumb {
  width: 44px; height: 34px; border-radius: 5px; background: #fff; box-shadow: 0 1px 4px rgb(0 0 0 / 0.3); overflow: hidden; display: flex; flex-direction: column;
}
.dkw-dock-thumb > span:first-child { height: 7px; background: #e7e7ea; }
.dkw-dock-thumb > span:last-child { flex: 1; display: grid; place-items: center; }
${DARK(".dkw-dock-thumb")} { background: #2a2a2e; }
${DARK(".dkw-dock-thumb > span:first-child")} { background: #3a3a3e; }
.dkw-ghost { position: fixed; z-index: ${layerZIndex("overlay")}; pointer-events: none; margin: 0; transform-origin: 0 0; }
`;
/** W99 reduced motion and W100 forced colours. */
const ACCESS = `
@media (prefers-reduced-motion: reduce) {
  [data-window-id][data-chrome], [data-windows-desktop] [data-window-snap-preview], .dkw-dock-item, .dkw-task, .dkw-task::after { transition: none; }
  .dkw-task[data-attention] { animation: none; outline: 2px solid #ff8c00; outline-offset: -2px; }
}
@media (prefers-reduced-motion: reduce) { @starting-style { [data-window-id][data-chrome] { opacity: 1; scale: 1; } } }
@media (forced-colors: active) {
  [data-window-id][data-chrome] { border: 1px solid CanvasText; }
  [data-window-id][data-chrome][data-window-focused] { border: 2px solid Highlight; }
  [data-window-id][data-chrome]:focus-visible, .dkw-btn:focus-visible, .dkw-task:focus-visible, .dkw-dock-item:focus-visible { outline: 2px solid Highlight; }
  [data-windows-desktop] [data-window-snap-preview] { forced-color-adjust: none; background: transparent; border: 3px solid Highlight; clip-path: none; }
  [data-chrome="mac"] .dkw-btn { forced-color-adjust: none; background: ButtonText; }
  .dkw-task[aria-pressed="true"] { outline: 2px solid Highlight; }
  .dkw-zone:hover, .dkw-zone:focus-visible { forced-color-adjust: none; background: Highlight; }
}
`;
/** A window that wears its desktop's chrome and sits directly in that desktop: it inherits the tokens the desktop declares. */
const SAME_AS_DESKTOP = [
	"neutral",
	"mac",
	"windows",
	"material",
	"gnome",
	"retro",
	"terminal",
	"headless",
	"frameless"
].map((name) => `[data-windows-chrome="${name}"] > [data-chrome="${name}"]`).join(", ");
const DARK_ANCESTOR = ":where(.dark, [data-theme=\"dark\"]) ";
/** A selector list split at its top-level commas (not the ones inside `:where(…)`). */
function splitSelectors(list) {
	const parts = [];
	let depth = 0;
	let start = 0;
	for (let i = 0; i < list.length; i++) {
		const c = list[i];
		if (c === "(") depth++;
		else if (c === ")") depth--;
		else if (c === "," && depth === 0) {
			parts.push(list.slice(start, i).trim());
			start = i + 1;
		}
	}
	parts.push(list.slice(start).trim());
	return parts;
}
/**
* The token rules, declared twice (W119). Once on the desktop for its own chrome (\`data-windows-chrome\`), so the windows
* that wear it inherit the tokens. And once on the windows, skipped (\`SAME_AS_DESKTOP\`) for exactly those windows: a
* window whose chrome differs from its desktop's, one outside a desktop, or one with a custom chrome declares its own as
* before. An element that declares custom properties pays for every inherited one each time it is restyled, and a raise
* restyles every window it renumbers; the desktop is restyled rarely. Same computed values: the desktop is the window's
* parent, so the window inherits what it would have declared (the dark rules also match a dark desktop itself), and the
* window guard sits in \`:where()\`, so every selector keeps its specificity and a host's \`[data-chrome="…"]\` override wins as
* before.
*/
function scopeTokens(css) {
	return css.replace(/([^{}]+)\{([^{}]*)\}/g, (_rule, list, body) => {
		const selectors = splitSelectors(list.trim());
		const desktop = selectors.flatMap((selector) => {
			const own = selector.replaceAll("[data-chrome", "[data-windows-chrome");
			return own.startsWith(DARK_ANCESTOR) ? [own, `${own.slice(35)}:where(.dark, [data-theme="dark"])`] : [own];
		});
		const windows = selectors.map((selector) => `${selector}:where(:not(${SAME_AS_DESKTOP}))`);
		return `\n${desktop.join(", ")} {${body}}\n${windows.join(", ")} {${body}}`;
	});
}
/** The whole stylesheet. */
const WINDOWS_UI_CSS = [
	scopeTokens(TOKENS),
	FRAME,
	SNAP,
	PARTS,
	ACCESS
].join("\n");
//#endregion
export { WINDOWS_UI_CSS, WINDOWS_UI_STYLE_HREF };
