import { cn } from "@kitora/ui/utils";
//#region src/ui/styles.ts
/** Row and control height in px (h-7); the virtual window counts in it. */
const ROW_HEIGHT = 28;
/**
* A popup surface (listbox, menu, tree popup; also the inline Listbox). It reads the design-language `menu` slot's radius,
* fill and blur as `var(--dk-menu-…, <Kitora value>)`; the kit keeps its own `shadow-lg` and 5px rows. Rows highlight with the
* slot's colours, and their parts follow (see `rowClass`).
*/
const surfaceClass = "overflow-auto overscroll-contain rounded-[var(--dk-menu-radius,calc(var(--radius)*1.25))] border border-border bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] p-1 text-[13px] text-popover-foreground shadow-lg outline-none";
/**
* One option / menu item row. It highlights on `:focus` (roving) and `data-highlighted` (the Select and Combobox options add
* the fill); while highlighted or open it sets `--row-muted` and `--row-mark`, the colours its parts read through `mutedClass`
* and `markClass` (kitora: the parts' own colours; a language with a brand-colour highlight: its foreground).
*/
const rowClass = "relative flex h-7 cursor-default select-none items-center gap-2 rounded-[5px] px-2 text-[13px] outline-none focus:bg-[color:var(--dk-menu-hl-bg,var(--accent))] focus:text-[color:var(--dk-menu-hl-fg,var(--accent-foreground))] focus:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] focus:[--row-mark:var(--dk-menu-hl-mark,var(--primary))] focus:[--row-ink:var(--dk-menu-hl-ink)] focus:[--row-tint:var(--dk-menu-hl-tint)] data-[highlighted]:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-[highlighted]:[--row-mark:var(--dk-menu-hl-mark,var(--primary))] data-[highlighted]:[--row-ink:var(--dk-menu-hl-ink)] data-[highlighted]:[--row-tint:var(--dk-menu-hl-tint)] data-[popup-open]:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-[popup-open]:[--row-mark:var(--dk-menu-hl-mark,var(--primary))] data-[popup-open]:[--row-ink:var(--dk-menu-hl-ink)] data-[popup-open]:[--row-tint:var(--dk-menu-hl-tint)] aria-disabled:pointer-events-none aria-disabled:opacity-45";
/** A section heading inside a list or menu. */
const groupLabelClass = "flex h-7 items-end px-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase";
/** The closed control of a select, combobox, tree select or cascader. */
const fieldClass = "flex min-h-7 w-full items-center gap-1.5 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-background px-2 text-[13px] shadow-xs outline-none transition-colors hover:border-ring/50 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[invalid]:border-destructive";
/** What a press inside a field box leaves to itself: the input (caret placement), chip remove buttons, the clear / chevron buttons. */
const FIELD_OWN_PRESS = "input, textarea, select, button, a[href], [role=button]";
/**
* The `onMouseDown` of a field box (`fieldClass`, `role="group"`): a press on the box itself or on
* its static parts (chips' text, icons, padding) focuses the input, and `onPress` runs (a picker
* opens its popup). `preventDefault` keeps the press from first blurring an input that already has
* focus, so the popup does not close and reopen. Presses on the input or a button inside are left
* alone. Keyboard users reach the input with Tab, which is all the box adds for a pointer.
*/
function pressFocusesInput(input, onPress) {
	return (event) => {
		if (event.button !== 0) return;
		const own = event.target instanceof Element ? event.target.closest(FIELD_OWN_PRESS) : null;
		if (own && own !== event.currentTarget && event.currentTarget.contains(own)) return;
		event.preventDefault();
		input?.focus();
		onPress?.();
	};
}
/** A removable chip in a multi-select or tags input; its corner is the design-language `chip` slot's (`var(--dk-chip-radius, <its own>)`). */
const chipClass = "inline-flex h-5 max-w-[12rem] items-center gap-1 rounded-[var(--dk-chip-radius,0.25rem)] bg-muted ps-1.5 pe-0.5 text-[12px] text-foreground";
/** A check mark: primary, or what a highlighted row asks for (`--row-mark`). A caller's `text-*` replaces it. */
const markClass = "text-[color:var(--row-mark,var(--primary))]";
/** Secondary text: muted, or what a highlighted row asks for (`--row-muted`). A caller's `text-*` replaces it. */
const mutedClass = "text-[color:var(--row-muted,var(--muted-foreground))]";
//#endregion
export { ROW_HEIGHT, chipClass, cn, fieldClass, groupLabelClass, markClass, mutedClass, pressFocusesInput, rowClass, surfaceClass };
