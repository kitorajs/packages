import { draggableById } from "./env.js";
import { clonePreview } from "./preview.js";
//#region src/dom/stacked-preview.ts
/** How many items the stack draws; the badge still counts all of them. */
const STACK_PREVIEW_MAX = 3;
/** Offset between two cards of the stack, px. */
const STACK_PREVIEW_STEP_PX = 4;
/** Opacity lost per card down the stack, so the depth reads at a glance. */
const STACK_FADE_PER_CARD = .2;
/** Marks the count badge, for styling and tests. */
const STACK_BADGE_ATTR = "data-dnd-count";
/** The badge: a pill on the top-right corner, coloured from `--dnd-badge-bg` / `--dnd-badge-fg` (default the theme's primary). */
function badgeFor(doc, count, above) {
	const badge = doc.createElement("span");
	badge.setAttribute(STACK_BADGE_ATTR, String(count));
	badge.textContent = String(count);
	const s = badge.style;
	s.position = "absolute";
	s.top = "-8px";
	s.right = "-8px";
	s.zIndex = String(above + 1);
	s.minWidth = "18px";
	s.height = "18px";
	s.padding = "0 5px";
	s.borderRadius = "9px";
	s.display = "inline-flex";
	s.alignItems = "center";
	s.justifyContent = "center";
	s.font = "600 11px/1 system-ui, sans-serif";
	s.fontVariantNumeric = "tabular-nums";
	s.background = "var(--dnd-badge-bg, var(--primary, #2563eb))";
	s.color = "var(--dnd-badge-fg, var(--primary-foreground, #fff))";
	s.boxShadow = "0 1px 2px rgb(0 0 0 / 0.25)";
	return badge;
}
/**
* A preview renderer that stacks the batch's items (the pressed one on top)
* and badges the count; pass it as `presentation.renderPreview`.
*/
function stackedPreview(options = {}) {
	const max = Math.max(1, options.max ?? 3);
	const maxWidth = options.maxWidth !== void 0 && options.maxWidth > 0 ? options.maxWidth : void 0;
	return (container, source) => {
		const doc = container.ownerDocument;
		const shown = source.ids.slice(0, max).flatMap((id) => {
			const el = draggableById(doc, id);
			return el ? [el] : [];
		});
		const stack = doc.createElement("div");
		stack.style.position = "relative";
		shown.toReversed().forEach((el, back) => {
			const depth = shown.length - 1 - back;
			const card = clonePreview(el);
			if (card instanceof HTMLElement) {
				card.style.position = depth > 0 ? "absolute" : "relative";
				card.style.zIndex = String(shown.length - depth);
				card.style.opacity = String(1 - depth * STACK_FADE_PER_CARD);
				if (maxWidth !== void 0) {
					card.style.maxWidth = `${maxWidth}px`;
					card.style.overflow = "hidden";
				}
				if (depth > 0) {
					card.style.left = `${depth * 4}px`;
					card.style.top = `${depth * 4}px`;
				}
			}
			stack.append(card);
		});
		if (options.badge !== false && source.ids.length > 1) stack.append(badgeFor(doc, source.ids.length, shown.length));
		container.append(stack);
		return () => stack.remove();
	};
}
//#endregion
export { STACK_BADGE_ATTR, STACK_PREVIEW_MAX, STACK_PREVIEW_STEP_PX, stackedPreview };
