import { jsx } from "react/jsx-runtime";
//#region src/ui/styles.tsx
const CHART_STYLE_HREF = "kitora-charts";
const CHART_CSS = `
.dkc-root {
  --dkc-1: #2a78d6; --dkc-2: #eb6834; --dkc-3: #1baf7a; --dkc-4: #eda100;
  --dkc-5: #e87ba4; --dkc-6: #008300; --dkc-7: #6250d6; --dkc-8: #e34948;
  --dkc-seq-lo: #eef4fc; --dkc-seq-hi: #104281;
  --dkc-pos: #2a78d6; --dkc-neg: #e34948; --dkc-mid: #e9e8e4;
  --dkc-surface: var(--card, var(--background, #fff));
  --dkc-ink: var(--foreground, #0b0b0b);
  --dkc-muted: var(--muted-foreground, #898781);
  --dkc-grid: color-mix(in oklch, var(--border, #e1e0d9) 80%, transparent);
  --dkc-axis: var(--border-strong, var(--border, #c3c2b7));
  --dkc-cursor: color-mix(in oklch, var(--foreground, #0b0b0b) 5%, transparent);
}
.dark .dkc-root, .dkc-root.dark {
  --dkc-1: #3987e5; --dkc-2: #d95926; --dkc-3: #199e70; --dkc-4: #c98500;
  --dkc-5: #d55181; --dkc-6: #008300; --dkc-7: #9085e9; --dkc-8: #e66767;
  --dkc-seq-lo: #1c2431; --dkc-seq-hi: #86b6ef;
  --dkc-pos: #3987e5; --dkc-neg: #e66767; --dkc-mid: #383835;
  --dkc-cursor: color-mix(in oklch, var(--foreground, #f0efec) 7%, transparent);
}
.dkc-root svg text { font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: no-preference) {
  .dkc-animate .dkc-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: dkc-draw 700ms cubic-bezier(.3,.7,.4,1) forwards; }
  .dkc-animate .dkc-grow-up, .dkc-animate .dkc-grow-down, .dkc-animate .dkc-grow-right, .dkc-animate .dkc-grow-left { transform-box: fill-box; animation: dkc-grow 520ms cubic-bezier(.3,.7,.4,1) both; }
  .dkc-animate .dkc-grow-up { transform-origin: 50% 100%; --dkc-from: scaleY(0); }
  .dkc-animate .dkc-grow-down { transform-origin: 50% 0%; --dkc-from: scaleY(0); }
  .dkc-animate .dkc-grow-right { transform-origin: 0% 50%; --dkc-from: scaleX(0); }
  .dkc-animate .dkc-grow-left { transform-origin: 100% 50%; --dkc-from: scaleX(0); }
  .dkc-animate .dkc-fade { animation: dkc-fade 500ms ease-out both; }
  .dkc-animate .dkc-pop { transform-box: fill-box; transform-origin: 50% 50%; animation: dkc-pop 520ms cubic-bezier(.3,.7,.4,1) both; }
  .dkc-root .dkc-tween { transition: transform 160ms ease-out, opacity 160ms ease-out; }
  .dkc-root .dkc-tooltip { transition: transform 90ms ease-out; }
  .dkc-root .dkc-dash { transition: stroke-dashoffset 300ms ease-out, stroke 300ms ease-out; }
}
@keyframes dkc-draw { to { stroke-dashoffset: 0; } }
@keyframes dkc-grow { from { transform: var(--dkc-from); } to { transform: none; } }
@keyframes dkc-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes dkc-pop { from { opacity: 0; transform: scale(.92) rotate(-8deg); } to { opacity: 1; transform: none; } }
@media (forced-colors: active) {
  .dkc-root svg path, .dkc-root svg rect, .dkc-root svg circle { forced-color-adjust: none; }
}
`;
/**
* Mount once anywhere above your charts (React 19 hoists and de-duplicates it by `href`). Defines the
* `--dkc-*` tokens for light and dark (`.dark` on an ancestor) and the enter animations, which only run
* when the reader has not asked for reduced motion.
*/
function ChartStyles() {
	return /* @__PURE__ */ jsx("style", {
		href: CHART_STYLE_HREF,
		precedence: "default",
		children: CHART_CSS
	});
}
//#endregion
export { ChartStyles };
