//#region src/ui/parts.d.ts
/**
 * The bordered input shell every field uses: @kitora/ui's Input at its `sm` size, in the design language's `input` slot where that keeps
 * Kitora's compact field exactly: the `sm` height, the field's corner capped at `rounded-md` (the compact field's, as the small select
 * caps its own), its bevel laid under the hairline drop, its focus border and a Windows-style focus underline. The card fill and the soft
 * 2px focus halo stay the compact field's own (the slot's fill and 3px ring would change Kitora's look).
 */
export declare const FIELD_SHELL = "inline-flex h-[var(--dk-input-h-sm,calc(var(--spacing)*7))] min-w-0 items-center gap-1 rounded-[min(var(--dk-input-radius,calc(var(--radius)*0.75)),calc(var(--radius)*1))] border border-input bg-card ps-2 pe-1 text-[13px] tabular-nums shadow-[shadow:var(--dk-input-shadow,0_0_#0000),0_1px_1px_0_rgb(0_0_0/0.03)] transition-colors focus-within:border-[color:var(--dk-input-focus-border,var(--ring))] focus-within:inset-shadow-[shadow:var(--dk-input-focus-line,0_0_#0000)] focus-within:ring-2 focus-within:ring-ring/30 aria-invalid:border-destructive data-[disabled]:opacity-50";
/** A segment field drawn inside another field's shell (`fields="one"`: both ends of a range in one box): no border, ring, underline, padding or fill of its own. */
export declare const BARE_SEGMENTS = "h-auto border-0 bg-transparent ps-0 pe-0 shadow-none focus-within:inset-shadow-none focus-within:ring-0";
/**
 * A square icon button inside a field (calendar, clock, clear). Under a coarse
 * pointer an invisible `::after` grows its target to 44×44 (`@kitora/ui`'s
 * button hit area) without changing the field's drawn size.
 */
export declare const FIELD_ICON_BUTTON = "relative inline-flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none pointer-coarse:after:absolute pointer-coarse:after:inset-x-[min(0px,calc((100%-44px)/2))] pointer-coarse:after:inset-y-[min(0px,calc((100%-44px)/2))]";
/** A selected day, period or time: the slot's fill, its token's text colour, a little lighter under the pointer (Kitora's `bg-primary`, `/90` on hover). */
export declare const CALENDAR_SELECTED = "bg-[color:var(--dk-calendar-selected,var(--primary))] font-medium text-[color:var(--dk-calendar-selected-fg,var(--primary-foreground))] hover:bg-[color:color-mix(in_oklab,var(--dk-calendar-selected,var(--primary))_90%,transparent)]";
/** Today (or the current month, quarter or year) when not selected: its colour, weight and ring (Kitora's `font-semibold text-primary`, no ring). */
export declare const CALENDAR_TODAY = "font-[weight:var(--dk-calendar-today-weight,600)] text-[color:var(--dk-calendar-today-fg,var(--primary))] shadow-[shadow:var(--dk-calendar-today-ring,0_0_#0000)]";
/** Today's dot under the number (the `dot` style); Kitora draws none. The day button is `relative`, so the dot sits on its bottom edge. */
export declare const CALENDAR_TODAY_DOT = "after:pointer-events-none after:absolute after:bottom-0.5 after:size-1 after:rounded-full after:bg-current after:[display:var(--dk-calendar-today-dot,none)]";
/** A period cell's, a time option's and the caption button's corner (Kitora's `rounded-md`). */
export declare const CALENDAR_CELL_RADIUS = "rounded-[var(--dk-calendar-cell-radius,calc(var(--radius)*0.75))]";
/** The range tint on a period cell inside a range (Kitora's `bg-primary/10`, `/20` in dark). */
export declare const CALENDAR_TINT = "bg-[color:var(--dk-calendar-tint,color-mix(in_oklab,var(--primary)_10%,transparent))] dark:bg-[color:var(--dk-calendar-tint,color-mix(in_oklab,var(--primary)_20%,transparent))]";
/**
 * A mark: a SlotPicker day with free times, the active preset (list or chip). The slot's mark colour (its selected fill) as text on a 10%
 * share of it, Kitora's `text-primary` on `bg-primary/10`. The dark scheme's 20% share is `CALENDAR_MARK_TINT_DARK`: the preset list
 * takes it, the SlotPicker day keeps 10% in both schemes, as it did before the slot.
 */
export declare const CALENDAR_MARK = "bg-[color:color-mix(in_oklab,var(--dk-calendar-mark,var(--primary))_10%,transparent)] text-[color:var(--dk-calendar-mark,var(--primary))]";
/** The mark's fill in the dark scheme where it deepens (Kitora's `dark:bg-primary/20`). */
export declare const CALENDAR_MARK_TINT_DARK = "dark:bg-[color:color-mix(in_oklab,var(--dk-calendar-mark,var(--primary))_20%,transparent)]";
/** The mark's fill under the pointer (Kitora's `hover:bg-primary/20`). */
export declare const CALENDAR_MARK_HOVER = "hover:bg-[color:color-mix(in_oklab,var(--dk-calendar-mark,var(--primary))_20%,transparent)]";
/** A chip's edge in the mark colour (Kitora's `border-primary/40`). */
export declare const CALENDAR_MARK_EDGE = "border-[color:color-mix(in_oklab,var(--dk-calendar-mark,var(--primary))_40%,transparent)]";
/** The caption's place in the header row: between the arrows (Kitora), or first with both arrows pushed to the end (`header: "start"`). */
export declare const CALENDAR_CAPTION_PLACE = "order-[var(--dk-calendar-caption-order,0)] me-[var(--dk-calendar-caption-push,0px)]";
//#endregion